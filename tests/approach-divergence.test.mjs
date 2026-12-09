import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const engine = path.join(root, 'skills/gestalt-send/scripts/gestalt-rl.mjs');
const samplePng = path.join(root, 'docs/assets/hero-banner.png');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-approach-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    writeJson: (file, data) => {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, JSON.stringify(data, null, 2));
    },
    readJson: (file) => JSON.parse(fs.readFileSync(path.join(cwd, file), 'utf8')),
    run: (...args) => execFileSync(process.execPath, [engine, ...args], {
      cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000,
    }),
  };
}

function makeBaseSpec(overrides = {}) {
  return {
    id: 'cand',
    channel: 'CH-3',
    topology: 'full-bleed-poster',
    worldview: 'Focused visual exploration comparing distinct execution methods on equal footing.',
    typographySystem: { display: 'Instrument Sans', body: 'Inter' },
    colorTokens: { bg: '#0b0e14', ink: '#f2f5fa', muted: '#8a94a6', accent: '#3b82f6' },
    whitespaceTargetPct: 55,
    copyDeck: {
      headline: 'Compare competing execution methods before committing',
      subhead: 'Test structural hypotheses in parallel so the winning method earns its slot with evidence.',
      primaryCta: 'Inspect prototype',
      sections: ['Method hypothesis', 'Measured tradeoff'],
    },
    assetManifest: [],
    responsivePlan: 'Single column stack below 768px',
    ...overrides,
  };
}

test('auto-rubric records competing execution methods into rl-config and validate-spec enforces approach diversity', (t) => {
  const f = fixture(t);

  f.run(
    '--auto-rubric',
    '--prompt', 'Build an interactive showcase exploring distinct execution methods',
    '--approaches', 'method-alpha,method-beta,method-gamma',
    '--min-approaches', '3',
    '--out', 'eval-rubric.json',
    '--merge-scope', 'rl-config.json',
  );

  const cfg = f.readJson('rl-config.json');
  assert.equal(cfg.approachExploration.minDistinctApproaches, 3);
  assert.deepEqual(
    cfg.approachExploration.candidates.map((c) => c.id),
    ['method-alpha', 'method-beta', 'method-gamma'],
  );

  // 1) Method collapse: all specs share one execution method -> fails closed against minDistinctApproaches=3
  f.writeJson('collapsed/a.json', makeBaseSpec({ id: 'a', approach: 'method-alpha', topology: 'full-bleed-poster' }));
  f.writeJson('collapsed/b.json', makeBaseSpec({ id: 'b', approach: 'method-alpha', topology: 'typo-object-interleave' }));
  f.writeJson('collapsed/c.json', makeBaseSpec({ id: 'c', approach: 'method-alpha', topology: 'hardware-instrument' }));

  assert.throws(() => {
    f.run('--validate-spec', 'collapsed', '--scope', 'rl-config.json', '--select-top', '3', '--out', 'collapsed-report.json');
  });
  const collapsedReport = f.readJson('collapsed-report.json');
  assert.equal(collapsedReport.approachGatePassed, false);
  assert.deepEqual(collapsedReport.approachesCovered, ['method-alpha']);
  assert.ok(collapsedReport.epochWarnings.some((w) => /Approach collapse detected/i.test(w)));
  assert.ok(collapsedReport.epochWarnings.some((w) => /Approach diversity gate failed/i.test(w)));

  // 2) Mixed pool where duplicate method-alpha specs score higher, yet --select-top prioritizes unique methods first
  f.writeJson('mixed/a1.json', makeBaseSpec({
    id: 'a1',
    approach: {
      id: 'method-alpha',
      label: 'Method Alpha',
      method: 'Deterministic first-principles synthesis',
      hypothesis: 'Maximizes precision under tight constraints',
      tradeoff: 'Higher iteration latency',
    },
    topology: 'full-bleed-poster',
    assetManifest: [{ type: 'image', path: 'a.png' }, { type: 'image', path: 'b.png' }],
  }));
  f.writeJson('mixed/a2.json', makeBaseSpec({
    id: 'a2',
    approach: 'method-alpha',
    topology: 'hardware-instrument',
    assetManifest: [{ type: 'image', path: 'c.png' }, { type: 'image', path: 'd.png' }],
  }));
  f.writeJson('mixed/b1.json', makeBaseSpec({
    id: 'b1',
    approach: {
      id: 'method-beta',
      label: 'Method Beta',
      method: 'Fast hybrid two-stage pass',
      hypothesis: 'Balances structural control with fast iteration',
      tradeoff: 'Requires cross-stage alignment',
    },
    topology: 'full-bleed-poster',
  }));
  f.writeJson('mixed/g1.json', makeBaseSpec({
    id: 'g1',
    approach: 'method-gamma',
    topology: 'full-bleed-poster',
  }));

  f.run('--validate-spec', 'mixed', '--scope', 'rl-config.json', '--select-top', '3', '--out', 'mixed-report.json');
  const mixedReport = f.readJson('mixed-report.json');
  assert.equal(mixedReport.valid, true);
  assert.equal(mixedReport.approachGatePassed, true);
  assert.equal(mixedReport.approachDiversityScore, 100);
  assert.deepEqual([...mixedReport.approachesCovered].sort(), ['method-alpha', 'method-beta', 'method-gamma']);
  assert.ok(mixedReport.selectedIds.includes('b1') && mixedReport.selectedIds.includes('g1'));
  const byId = Object.fromEntries(mixedReport.results.map((r) => [r.id, r]));
  assert.equal(byId.a1.approachMethod, 'Deterministic first-principles synthesis');
  assert.equal(byId.a1.approachHypothesis, 'Maximizes precision under tight constraints');
});

test('checkpoint surfaces competing execution methods/tradeoffs and record-choice steers the next epoch', (t) => {
  const f = fixture(t);

  f.writeJson('rl-config.json', { evalProfile: 'editorial-showcase', domain: 'general-exploration' });
  f.writeJson('epoch-0/specs/s1.json', makeBaseSpec({
    id: 'alpha_proto',
    approach: { id: 'method-alpha', label: 'Method Alpha', tradeoff: 'Slow iteration, high precision' },
  }));
  f.writeJson('epoch-0/specs/s2.json', makeBaseSpec({
    id: 'beta_proto',
    approach: { id: 'method-beta', label: 'Method Beta', tradeoff: 'Fast iteration, softer ceiling' },
  }));

  for (const id of ['alpha_proto', 'beta_proto']) {
    const dest = path.join(f.cwd, 'epoch-0/renders', `${id}.png`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(samplePng, dest);
  }
  f.writeJson('epoch-0/renders/manifest.json', {
    count: 2,
    items: [
      { id: 'alpha_proto', type: 'image', pngPath: path.join(f.cwd, 'epoch-0/renders/alpha_proto.png') },
      { id: 'beta_proto', type: 'image', pngPath: path.join(f.cwd, 'epoch-0/renders/beta_proto.png') },
    ],
  });

  f.run('--checkpoint', 'epoch-0', '--run', '.', '--profile', 'editorial-showcase');
  const cp = f.readJson('epoch-0/checkpoint/checkpoint.json');
  assert.deepEqual([...cp.approachesCovered].sort(), ['method-alpha', 'method-beta']);
  assert.ok(cp.askQuestionPayload.options.some((o) => /Hybridize approaches/i.test(o)));
  assert.ok(cp.inlineMarkdown.includes('approach=`method-alpha` (Slow iteration, high precision)'));
  assert.ok(cp.recordChoiceTemplate.includes('--hybrid-approach'));

  // Record a hybrid decision that picks beta_proto, rejects method-alpha, and hybridizes method-beta + method-gamma
  f.run(
    '--record-choice',
    '--run', '.',
    '--epoch', '0',
    '--profile', 'editorial-showcase',
    '--taste', 'taste.json',
    '--pick', 'beta_proto',
    '--reject', 'alpha_proto',
    '--reject-approach', 'method-alpha',
    '--hybrid-approach', 'method-beta,method-gamma',
    '--note', 'Combine method-beta speed with method-gamma expressiveness',
  );

  const fb = f.readJson('studio-feedback.json');
  assert.deepEqual(fb.pickedApproaches, ['method-beta']);
  assert.deepEqual(fb.rejectedApproaches, ['method-alpha']);
  assert.deepEqual(fb.hybridApproaches, ['method-beta', 'method-gamma']);

  // Contradictory approach choice fails closed
  assert.throws(() => {
    f.run(
      '--record-choice', '--run', '.', '--epoch', '0', '--profile', 'editorial-showcase', '--taste', 'taste.json',
      '--pick', 'beta_proto', '--pick-approach', 'method-alpha', '--reject-approach', 'method-alpha',
    );
  });

  // Epoch 1 spec validation uses studio-feedback.json to boost hybrid/picked methods and penalize rejected method
  f.writeJson('epoch-1/specs/e1_old.json', makeBaseSpec({ id: 'e1_old', approach: 'method-alpha' }));
  f.writeJson('epoch-1/specs/e1_new.json', makeBaseSpec({ id: 'e1_new', approach: 'method-gamma' }));
  f.run('--validate-spec', 'epoch-1/specs', '--feedback', 'studio-feedback.json', '--taste', 'empty-taste.json', '--out', 'epoch-1/spec-report.json');
  const e1 = f.readJson('epoch-1/spec-report.json');
  const byId = Object.fromEntries(e1.results.map((r) => [r.id, r]));
  assert.ok(byId.e1_old.warnings.some((w) => /rejected in studio-feedback/i.test(w)));
  assert.ok(byId.e1_new.specScore > byId.e1_old.specScore);
});
