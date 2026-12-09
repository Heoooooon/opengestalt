import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const engine = path.join(root, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-evaluation-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    write: (file, data) => fs.writeFileSync(path.join(cwd, file), JSON.stringify(data)),
    read: (file) => JSON.parse(fs.readFileSync(path.join(cwd, file), 'utf8')),
    run: (...args) => execFileSync(process.execPath, [engine, ...args], {
      cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000,
    }),
  };
}

const veto = { floor_pass: false, slop_reading: 2, rubric_score: 96 };
const pass = { ...veto, floor_pass: true };

test('unblind merges array and keyed batches and requires one boolean vote per lineup image', (t) => {
  const f = fixture(t);
  f.write('map.json', { items: {
    T01: { id: 'poster', source: 'poster.png', kind: 'candidate', blindFile: 'T01.png' },
    T02: { id: 'reference', source: 'ref.jpg', kind: 'human_anchor', blindFile: 'T02.jpg' },
  } });
  f.write('candidate.json', { evaluations: [{ source: 'T01.png', ...veto }] });
  f.write('anchor.json', { T02: pass });
  const unblind = (...files) => f.run('--unblind', 'map.json', '--batches', ...files, '--out', 'critic.json');
  unblind('candidate.json', 'anchor.json');
  const critic = f.read('critic.json');
  assert.deepEqual(critic.evaluations.map((e) => [e.source, e.floor_pass]), [['poster.png', false]]);
  assert.deepEqual(critic.humanAnchors.map((e) => e.source), ['ref.jpg']);
  assert.throws(() => unblind('candidate.json'), /missing evaluations for T02/);
  assert.throws(() => unblind('candidate.json', 'candidate.json', 'anchor.json'), /duplicate evaluation for T01/);
  f.write('candidate.json', { evaluations: [{ source: 'poster.png', ...veto, floor_pass: 'false' }] });
  assert.throws(() => unblind('candidate.json', 'anchor.json'), /floor_pass for T01 must be a JSON boolean/);
  f.write('candidate.json', { T99: pass });
  assert.throws(() => unblind('candidate.json', 'anchor.json'), /unknown or ambiguous image "T99"/);
  const map = f.read('map.json');
  map.items.T02.source = 'T01.png';
  f.write('map.json', map);
  f.write('candidate.json', { evaluations: [{ source: 'T01.png', ...veto }] });
  unblind('candidate.json', 'anchor.json');
  assert.equal(f.read('critic.json').evaluations[0].source, 'poster.png');
});

test('advantage requires complete votes from every supplied critic and preserves the floor veto', (t) => {
  const f = fixture(t);
  f.write('score.json', { tailEscapeScore: 95, items: [{ id: 'poster', name: 'poster.png', rPixel: 95, rNovelty: 95 }] });
  const advantage = (...critics) => f.run('--advantage', 'score.json', '--renders', '.', '--out', 'eval', ...critics);
  f.write('a.json', { evaluations: [{ source: 'poster.png', ...veto }] });
  advantage('--critic', 'a.json');
  assert.equal(f.read('eval/epoch-report.json').bestReward, 0);
  assert.equal(f.read('eval/epoch-report.json').converged, false);
  f.write('b.json', { evaluations: [] });
  assert.throws(() => advantage('--critics', 'a.json', 'b.json'), /missing evaluations for poster.png/);
  assert.throws(() => advantage('--critics', 'a.json', 'missing.json'), /ENOENT/);
  f.write('b.json', { evaluations: [{ id: 'poster', ...veto, floor_pass: 'false' }] });
  assert.throws(() => advantage('--critic', 'b.json'), /must be a JSON boolean/);
  f.write('b.json', { evaluations: [{ id: 'poster', ...pass }] });
  advantage('--critic', 'b.json');
  assert.equal(f.read('eval/epoch-report.json').converged, true);
  f.write('score.json', { tailEscapeScore: 50, items: [{ id: 'poster', name: 'poster.png', rPixel: 50, rNovelty: 50 }] });
  advantage();
  assert.equal(f.read('eval/epoch-report.json').judgeMode, 'deterministic-human-prep');
});

test('a human rejection vetoes convergence and retracts the provisional winner for that epoch', (t) => {
  const f = fixture(t);
  f.write('rl-config.json', { evalProfile: 'product-ui' });
  f.write('score.json', { tailEscapeScore: 100, items: [
    { id: 'alpha', name: 'alpha.png', rPixel: 100, rNovelty: 100, features: Array(10).fill(0.5) },
  ] });
  f.write('critic.json', { evaluations: [{ id: 'alpha', ...pass }] });
  const evaluate = (...args) => f.run('--advantage', 'score.json', '--critic', 'critic.json', '--out', 'epoch-0/eval',
    '--renders', '.', '--taste', 'taste.json', '--scope', 'rl-config.json', ...args);
  evaluate();
  assert.equal(f.read('epoch-0/eval/epoch-report.json').converged, true);
  assert.equal(f.read('winner-dna.json').bestId, 'alpha');
  f.write('feedback.json', { pruned: ['alpha'] });
  evaluate('--feedback', 'feedback.json');
  const report = f.read('epoch-0/eval/epoch-report.json');
  assert.ok(report.bestReward >= 85);
  assert.equal(report.converged, false);
  assert.equal(fs.existsSync(path.join(f.cwd, 'winner-dna.json')), false);
});

test('re-rendered epochs score, blind and squint only the primary images in the current manifest', (t) => {
  const f = fixture(t);
  const variants = path.join(f.cwd, 'variants');
  fs.mkdirSync(variants);
  for (const name of ['current.png', 'removed.png']) {
    fs.copyFileSync(path.join(root, 'docs/assets/hero-banner.png'), path.join(variants, name));
  }
  const render = () => f.run('--render', 'variants', '--out', 'renders');
  const blind = () => f.run('--blind', 'renders', '--out', 'blind');
  render();
  blind();
  fs.unlinkSync(path.join(variants, 'removed.png'));
  render();
  // An HTML variant and a PNG preview can render to the same filename.
  const manifest = f.read('renders/manifest.json');
  manifest.items.push({ ...manifest.items[0], type: 'html' });
  manifest.count = manifest.items.length;
  f.write('renders/manifest.json', manifest);
  blind();
  assert.deepEqual(Object.values(f.read('blind/blind-map.json').items).map((item) => item.source), ['current.png']);
  assert.equal(fs.existsSync(path.join(f.cwd, 'blind/B02.png')), false);
  f.run('--score', 'renders', '--out', 'score.json');
  assert.deepEqual(f.read('score.json').items.map((item) => item.name), ['current.png']);
  assert.match(f.run('--squint', 'renders', '--out', 'squint.png'), /1 candidate/);
  fs.unlinkSync(path.join(f.cwd, 'renders/current.png'));
  assert.throws(blind, /current.png/);
  f.run('--blind', 'variants', '--out', 'legacy');
  assert.equal(f.read('legacy/blind-map.json').count, 1);
});

test('choice recording and contribution export filter identifiers before normalization', (t) => {
  const f = fixture(t);
  fs.mkdirSync(path.join(f.cwd, 'epoch-0'));
  f.write('epoch-0/score.json', { items: [{ id: 'hairline' }] });
  f.run('--record-choice', '--run', '.', '--pick', 'hairline', '--profile', 'product-ui',
    '--taste', 'taste.json', '--tags-like', 'Soft edges,alice@example.com',
    '--tags-dislike', 'ghp_abcdefghijklmnopqrst,high contrast');
  const profile = f.read('taste.json');
  assert.deepEqual(profile.profiles['product-ui'].likedTraits, ['soft-edges']);
  assert.deepEqual(profile.profiles['product-ui'].bannedTraits, ['high-contrast']);
  profile.profiles['product-ui'].likedTraits.push('private@example.org');
  f.write('taste.json', profile);
  f.write('playbook.json', { activeInsights: [
    { rule: 'Inspect staging.example.com before deployment' },
    { rule: 'Align numeric columns consistently' },
  ] });
  f.run('--prepare-contribution', '--taste', 'taste.json', '--playbook', 'playbook.json', '--out', 'export');
  const preset = f.read('export/community-taste-preset.json');
  assert.deepEqual(preset.generalizedLessons.map((r) => r.rule), ['Align numeric columns consistently']);
  assert.deepEqual(preset.profiles['product-ui'].likedTraits, ['soft-edges']);
  assert.equal(f.read('export/privacy-audit.json').droppedLessonsCount, 1);
});

test('product UI selection reserves its wildcard and covers functional axes before duplicate specs', (t) => {
  const f = fixture(t);
  fs.mkdirSync(path.join(f.cwd, 'specs'));
  const common = { channel: 'CH-3', topology: 'dense-app-workspace', worldview: 'usage',
    typographySystem: 'sans', colorTokens: {}, whitespaceTargetPct: 50, copyDeck: {},
    assetManifest: [], responsivePlan: 'stack', uiArchitecture: 'rail', density: 'compact', themeTone: 'light' };
  for (const [id, delta] of Object.entries({
    a: { wildcard: true, radicalHook: 'Make a workspace without any chrome' }, b: {}, c: {},
    d: { uiArchitecture: 'inspector' }, e: { density: 'airy' }, f: { themeTone: 'dark' },
  })) f.write('specs/' + id + '.json', { ...common, ...delta, id });
  f.run('--validate-spec', 'specs', '--profile', 'product-ui', '--select-top', '4',
    '--taste', 'empty-taste.json', '--out', 'report.json');
  assert.deepEqual(f.read('report.json').selectedIds.sort(), ['a', 'd', 'e', 'f']);
});
