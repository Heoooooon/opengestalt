import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const cli = path.resolve(import.meta.dirname, '../skills/gestalt-send/scripts/gestalt-rl.mjs');
const profiles = [
  { profile: 'editorial-showcase', pixel: 0.65, dom: 0.35 },
  { profile: 'product-ui', pixel: 0.25, dom: 0.75 },
  { profile: 'system-polish', pixel: 0.20, dom: 0.80 },
];

function runCli(cwd, ...args) {
  return execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000 });
}

test('rendered profiles carry checkpoint decisions into the next director tournament', async (t) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-profile-workflow-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (...args) => runCli(root, ...args);
  const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value));
  const ids = ['alpha', 'beta'];
  fs.mkdirSync(path.join(root, 'variants'));
  for (const [i, id] of ids.entries()) {
    const color = i === 0 ? '#ffffff' : '#182232';
    const ink = i === 0 ? '#101820' : '#ffffff';
    fs.writeFileSync(path.join(root, 'variants', id + '.html'),
      '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>body{margin:2em;background:' + color + ';color:' + ink + ';font:18px sans-serif}</style>' +
      '<main><h1>' + id + '</h1><p>Quarterly report.</p></main>');
  }
  const epoch = 'epoch-0';
  const renders = epoch + '/renders';
  const audit = epoch + '/dom-audit.json';
  run('--render', 'variants', '--out', renders, '--multi-view', '--size', '640x400', '--wait-ms', '100');
  run('--audit-dom', 'variants', '--out', audit);
  fs.copyFileSync(path.join(root, renders, 'alpha.png'), path.join(root, renders, 'removed.png'));
  const check = epoch + '/checkpoint/checkpoint.json';
  await t.test('checkpoint before scoring obeys the current multi-view manifest', () => {
    run('--checkpoint', epoch);
    const report = json(check);
    assert.deepEqual(report.candidates.map((c) => c.id).sort(), ids);
    for (const candidate of report.candidates) {
      assert.equal(candidate.mobileRenderPath, path.join(root, renders, 'mobile', candidate.id + '__mobile.png'));
    }
    assert.equal(fs.readFileSync(report.checkpointSheet).subarray(1, 4).toString(), 'PNG');
  });

  const specs = 'epoch-1/specs';
  fs.mkdirSync(path.join(root, specs), { recursive: true });
  for (const id of [...ids, 'fresh']) {
    write(specs + '/' + id + '.json', {
      id, channel: 'CH-3', topology: 'dense-app-workspace', worldview: 'Quarterly results',
      typographySystem: 'Clear table headings', colorTokens: { ink: '#111' },
      whitespaceTargetPct: 50, copyDeck: { headline: 'Quarterly results' },
      assetManifest: [], responsivePlan: 'Stack the report on narrow screens',
    });
  }
  const score = epoch + '/score.json';
  const evaluation = epoch + '/eval';
  const feedback = 'studio-feedback.json';
  write('critic.json', { evaluations: ids.map((id) => ({ id, floor_pass: true, rubric_score: 90, slop_reading: 10 })) });
  for (const { profile, pixel, dom } of profiles) {
    await t.test(profile, async (t) => {
      const profileRun = path.join(root, profile);
      fs.mkdirSync(profileRun);
      write(profile + '/rl-config.json', { evalProfile: profile });
      const profileTaste = path.join(profileRun, 'taste.json');
      const exec = (...args) => runCli(profileRun, ...args);
      const read = (file) => json(profile + '/' + file);
      fs.mkdirSync(path.join(profileRun, epoch));
      fs.cpSync(path.join(root, renders), path.join(profileRun, renders), { recursive: true });
      fs.copyFileSync(path.join(root, audit), path.join(profileRun, audit));
      const context = ['--scope', 'rl-config.json', '--taste', profileTaste];
      exec('--score', renders, '--dom', audit, ...context, '--out', score);
      const scores = read(score);
      assert.equal(scores.evalProfile, profile);
      assert.deepEqual(scores.items.map((item) => item.id).sort(), ids);
      for (const item of scores.items) {
        assert.equal(item.rCraftComposite, +(pixel * item.rPixel + dom * item.rDomCraft).toFixed(1));
      }
      const advantage = ['--advantage', score, '--critic', path.join(root, 'critic.json'), '--dom', audit,
        '--renders', renders, '--scope', 'rl-config.json'];
      exec(...advantage, '--taste', profileTaste, '--out', evaluation);
      exec('--checkpoint', epoch);
      const checkpoint = read(check);
      assert.equal(checkpoint.evalProfile, profile);
      assert.deepEqual(checkpoint.candidates.map((c) => c.id), read(evaluation + '/epoch-report.json').ranked.map((c) => c.id));
      for (const action of ['pick', 'mix', 'reject']) {
        await t.test(action, () => {
          const actionDir = path.join(profileRun, action);
          const decisionTaste = path.join(actionDir, 'taste.json');
          const decisionJson = (file) => json(path.join(profile, action, file));
          fs.mkdirSync(actionDir);
          fs.copyFileSync(path.join(profileRun, 'rl-config.json'), path.join(actionDir, 'rl-config.json'));
          fs.cpSync(path.join(profileRun, epoch), path.join(actionDir, epoch), { recursive: true });
          const choice = action === 'pick' ? ['--pick', 'alpha']
            : action === 'mix' ? ['--pick', 'alpha', '--mix-palette', 'alpha', '--mix-topology', 'beta']
            : ['--reject', ids.join(',')];
          exec('--record-choice', '--run', actionDir, '--epoch', '0', '--taste', decisionTaste, ...choice);
          const fb = decisionJson(feedback);
          const pruned = action === 'pick' ? ['beta'] : action === 'mix' ? [] : ids;
          assert.deepEqual([...fb.pruned].sort(), pruned);
          assert.deepEqual(fb.winners, action === 'reject' ? [] : ['alpha']);
          assert.equal(decisionJson('taste.json').profiles[profile].choices, 1);
          const decisionFeedback = path.join(actionDir, feedback);
          const decisionEval = path.join(actionDir, 'feedback-evaluation');
          exec(...advantage, '--taste', decisionTaste, '--out', decisionEval, '--feedback', decisionFeedback);
          const report = decisionJson('feedback-evaluation/epoch-report.json');
          assert.equal(report.evalProfile, profile);
          assert.equal(report.humanFeedbackApplied, true);
          for (const id of pruned) assert.equal(report.ranked.find((r) => r.id === id).humanTag, 'pruned');
          if (action === 'mix') {
            assert.equal(report.nextEpochMix.paletteDonor.id, 'alpha');
            assert.equal(report.nextEpochMix.topologyDonor.id, 'beta');
          }
          if (action === 'reject') {
            assert.equal(report.converged, false);
            assert.equal(report.nextEpochMix.paletteDonor, null);
            assert.equal(report.nextEpochMix.topologyDonor, null);
          }
          const validate = ['--validate-spec', path.join(root, specs), '--select-top', '1', '--scope', 'rl-config.json', '--taste', decisionTaste];
          exec(...validate, '--out', 'base.json');
          exec(...validate, '--feedback', decisionFeedback, '--out', 'next.json');
          const next = read('next.json');
          const before = read('base.json');
          assert.equal(next.evalProfile, profile);
          assert.ok(next.valid);
          for (const id of pruned) {
            const row = next.results.find((r) => r.id === id);
            assert.ok(row.specScore < before.results.find((r) => r.id === id).specScore);
            assert.ok(row.warnings.some((w) => w.includes('pruned')));
          }
          assert.deepEqual(next.selectedIds, [{ pick: 'alpha', mix: 'beta', reject: 'fresh' }[action]]);
        });
      }
    });
  }
});
