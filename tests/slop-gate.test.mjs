import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const engine = path.join(root, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-slop-gate-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    writeJson: (file, data) => {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, JSON.stringify(data, null, 2));
      return full;
    },
    writeText: (file, text) => {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
      return full;
    },
    readJson: (file) => JSON.parse(fs.readFileSync(path.join(cwd, file), 'utf8')),
    run: (...args) => execFileSync(process.execPath, [engine, ...args], {
      cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000,
    }),
    runRaw: (...args) => spawnSync(process.execPath, [engine, ...args], {
      cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000,
    }),
  };
}

function writeSyntheticVariants(f) {
  // 1. Rainbow neon strip + neon-green-on-black / neon-red split (reproduces @ctrld.mag slide 07 Goodhart failure)
  f.writeText('variants/rainbow-neon.html', `<!doctype html><html><body style="margin:0;width:800px;height:1000px;background:#ffffff;font-family:sans-serif;color:#111111;display:flex;flex-direction:column;">
    <div style="padding:36px 40px 24px;">
      <h1 style="margin:0;font-size:48px;line-height:1.1;font-weight:900;">Edge Stateful Routing</h1>
      <p style="margin:12px 0 0;font-size:18px;color:#444;">Multi-protocol TCP ingress benchmark across five ports.</p>
    </div>
    <div style="height:280px;background:linear-gradient(180deg,#8bb8ff 0%,#8bb8ff 46%,#4f7935 46%,#3d5e29 100%);"></div>
    <div style="display:flex;height:90px;">
      <div style="flex:1;background:#F16F17;color:#111;padding:14px;font-weight:800;font-size:24px;">25565</div>
      <div style="flex:1;background:#0064FB;color:#fff;padding:14px;font-weight:800;font-size:24px;">53</div>
      <div style="flex:1;background:#2EE55D;color:#111;padding:14px;font-weight:800;font-size:24px;">7777</div>
      <div style="flex:1;background:#FFFFFF;color:#111;padding:14px;font-weight:800;font-size:24px;">6379</div>
      <div style="flex:1;background:#101012;color:#fff;padding:14px;font-weight:800;font-size:24px;">22</div>
    </div>
    <div style="display:flex;height:210px;">
      <div style="flex:1.15;background:#0D0D10;padding:28px;color:#fff;">
        <div style="font-size:64px;font-weight:900;color:#2EE55D;letter-spacing:-0.03em;">0.005s</div>
        <div style="margin-top:16px;height:8px;width:40%;background:#2EE55D;"></div>
        <div style="margin-top:18px;font-size:15px;color:#d4d4d8;">Rust runtime wake latency</div>
      </div>
      <div style="flex:0.85;background:#FF4D47;padding:28px;color:#fff;">
        <div style="font-size:56px;font-weight:900;letter-spacing:-0.03em;">15.000s</div>
        <div style="margin-top:18px;height:8px;width:90%;background:#fff;"></div>
        <div style="margin-top:18px;font-size:15px;">Cold JVM boot</div>
      </div>
    </div>
    <div style="padding:28px 40px;display:flex;justify-content:space-between;font-size:15px;color:#333;">
      <div><strong>Node A</strong><div>Container runtime</div></div>
      <div><strong>Node B</strong><div>Durable Object</div></div>
      <div><strong>Node C</strong><div>Wasm worker</div></div>
    </div>
  </body></html>`);

  // 2 & 3. Repeated PPT top-bar / light-body / bottom-bar color-bar sandwiches + large blank DEAD-SPACE void
  const mkSandwich = (topBg, botBg, title) => `<!doctype html><html><body style="margin:0;width:800px;height:1000px;background:#ffffff;font-family:sans-serif;color:#111;display:flex;flex-direction:column;">
    <div style="height:175px;background:${topBg};color:#fff;padding:34px 44px;box-sizing:border-box;">
      <h1 style="margin:0;font-size:40px;font-weight:900;">${title}</h1>
    </div>
    <div style="padding:28px 44px 16px;">
      <div style="font-size:22px;font-weight:700;">Benchmark summary chart</div>
      <div style="margin-top:12px;height:120px;border:2px solid #222;background:#f4f4f6;display:flex;align-items:center;justify-content:center;font-weight:700;">Measured P99 Response Window</div>
    </div>
    <div style="height:190px;background:#ffffff;"></div>
    <div style="padding:20px 44px;flex:1;">
      <div style="border-top:2px solid #111;padding-top:18px;display:flex;justify-content:space-between;font-size:20px;font-weight:700;">
        <div>10 min idle check</div>
        <div>16 MiB chunk backup</div>
      </div>
      <p style="margin:14px 0 0;font-size:15px;color:#444;">Supervisor flushes checkpoints every 5 minutes before scale-to-zero hibernation.</p>
    </div>
    <div style="height:76px;background:${botBg};color:#fff;padding:22px 44px;box-sizing:border-box;font-weight:800;font-size:18px;">Footer status bar · PR review notes</div>
  </body></html>`;
  f.writeText('variants/sandwich-a.html', mkSandwich('#0064FB', '#F16F17', 'Idle 10m Sleep & R2 Snapshot'));
  f.writeText('variants/sandwich-b.html', mkSandwich('#FF4D47', '#0064FB', '20.7x Latency & 5.83 GB Cap'));

  // 4. Clean restrained 1-accent editorial layout (should pass --slop-gate cleanly and beat rainbow-neon in --score)
  f.writeText('variants/clean-editorial.html', `<!doctype html><html><body style="margin:0;width:800px;height:1000px;background:#ffffff;font-family:Georgia,serif;color:#141414;padding:56px 52px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;">
    <div>
      <div style="font-family:monospace;font-size:13px;letter-spacing:0.12em;color:#d94e1f;font-weight:700;margin-bottom:14px;">TECHNICAL MONOGRAPH · ISSUE 18</div>
      <h1 style="margin:0;font-size:56px;line-height:1.06;letter-spacing:-0.03em;font-weight:800;font-family:system-ui,sans-serif;">Stateful TCP at the Network Edge</h1>
      <p style="margin:20px 0 0;font-size:20px;line-height:1.5;color:#3f3f46;font-family:system-ui,sans-serif;">A disciplined comparison of cold-start wake latency, storage throughput, and fixed monthly overhead across edge and VPS deployments.</p>
    </div>
    <div style="border-top:2px solid #141414;border-bottom:1px solid #d4d4d8;padding:28px 0;display:grid;grid-template-columns:1fr 1fr;gap:32px;font-family:system-ui,sans-serif;">
      <div>
        <div style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;">Rust Wake Time</div>
        <div style="font-size:52px;font-weight:900;color:#d94e1f;margin-top:6px;">5 ms</div>
        <div style="font-size:15px;color:#3f3f46;margin-top:8px;">Direct packet parse before container boot finishes.</div>
      </div>
      <div>
        <div style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;">Monthly Floor</div>
        <div style="font-size:52px;font-weight:900;color:#141414;margin-top:6px;">$6.51</div>
        <div style="font-size:15px;color:#3f3f46;margin-top:8px;">Dedicated VPS baseline with idle-sleep daemon.</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;font-family:system-ui,sans-serif;">
      <div style="border-top:2px solid #d94e1f;padding-top:12px;">
        <div style="font-weight:800;font-size:16px;">Ingress</div>
        <p style="font-size:14px;color:#52525b;margin:6px 0 0;line-height:1.45;">Single TCP port exposed without HTTP proxy wrapping.</p>
      </div>
      <div style="border-top:1px solid #a1a1aa;padding-top:12px;">
        <div style="font-weight:800;font-size:16px;">Checkpoints</div>
        <p style="font-size:14px;color:#52525b;margin:6px 0 0;line-height:1.45;">Incremental 16 MiB chunks flushed to object storage.</p>
      </div>
      <div style="border-top:1px solid #a1a1aa;padding-top:12px;">
        <div style="font-weight:800;font-size:16px;">Hibernation</div>
        <p style="font-size:14px;color:#52525b;margin:6px 0 0;line-height:1.45;">Zero compute billed once the final client disconnects.</p>
      </div>
    </div>
    <div style="border-top:1px solid #e4e4e7;padding-top:14px;display:flex;justify-content:space-between;font-family:monospace;font-size:12px;color:#71717a;">
      <span>SOURCE: BENCHMARK ARCHIVE 2026</span>
      <span>1-ACCENT EDITORIAL SPECIMEN</span>
    </div>
  </body></html>`);

  f.run('--render', 'variants', '--out', 'renders', '--size', '800x1000');
}

test('slop-gate detects rainbow strips, neon-on-dark splits, repeated PPT sandwiches, and dead-space voids while passing clean editorial layouts', (t) => {
  const f = fixture(t);
  writeSyntheticVariants(f);

  const res = f.runRaw(
    '--slop-gate', 'renders',
    '--profile', 'editorial-showcase',
    '--out', 'slop-gate.json',
    '--out-sheet', 'slop-marking-sheet.png',
    '--strict'
  );
  assert.notEqual(res.status, 0, '--strict must exit non-zero when critical slop blocks exist');
  assert.ok(fs.existsSync(path.join(f.cwd, 'slop-gate.json')), 'JSON report must be written even when --strict fails');
  const sheetPath = path.join(f.cwd, 'slop-marking-sheet.png');
  assert.ok(fs.existsSync(sheetPath), 'marking sheet PNG must be written even when --strict fails');
  const pngSig = fs.readFileSync(sheetPath).subarray(0, 8);
  assert.deepEqual([...pngSig], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'marking sheet must be a valid PNG');

  const rep = f.readJson('slop-gate.json');
  assert.equal(rep.slopGatePass, false);
  assert.deepEqual(rep.repeatedSandwichSlides.sort(), ['sandwich-a', 'sandwich-b']);

  const byId = Object.fromEntries(rep.items.map((x) => [x.id, x]));
  // rainbow-neon: catches BOTH rainbow strip AND neon-on-dark split
  assert.equal(byId['rainbow-neon'].slopGatePass, false);
  assert.ok(byId['rainbow-neon'].blocks.some((b) => b.category === 'NEON' && b.rule === 'neon-rainbow-strip' && b.severity === 'critical'));
  assert.ok(byId['rainbow-neon'].blocks.some((b) => b.category === 'NEON' && b.rule === 'neon-on-dark-split' && b.severity === 'critical'));
  assert.ok(byId['rainbow-neon'].slopBlockPenalty >= 28);

  // sandwich-a & sandwich-b: repeated PPT sandwich (critical) + DEAD-SPACE void (major)
  for (const sid of ['sandwich-a', 'sandwich-b']) {
    assert.equal(byId[sid].slopGatePass, false);
    assert.ok(byId[sid].blocks.some((b) => b.category === 'TEMPLATE' && b.severity === 'critical'));
    assert.ok(byId[sid].blocks.some((b) => b.category === 'DEAD-SPACE' && b.rule === 'dead-space-void'));
  }

  // clean-editorial: zero slop blocks and passes --strict cleanly
  assert.equal(byId['clean-editorial'].slopGatePass, true);
  assert.equal(byId['clean-editorial'].blocks.length, 0);
  assert.equal(byId['clean-editorial'].slopBlockPenalty, 0);

  const cleanStrict = f.runRaw(
    '--slop-gate', path.join('renders', 'clean-editorial.png'),
    '--profile', 'editorial-showcase',
    '--out', 'clean-slop-gate.json',
    '--strict'
  );
  assert.equal(cleanStrict.status, 0, 'clean editorial image must pass --slop-gate --strict with exit code 0');
  assert.equal(f.readJson('clean-slop-gate.json').slopGatePass, true);
});

test('slop-gate merges Layer 2 --marks (normalized & pixel coords), deduplicates overlapping auto detections, and validates malformed marks', (t) => {
  const f = fixture(t);
  writeSyntheticVariants(f);

  f.writeJson('vision-marks.json', {
    title: 'SLOP BLOCK AUDIT',
    subtitle: 'Synthetic verification (4 renders)',
    rootCauses: [
      'Chasing chroma drove raw RGB neon blocks on rainbow-neon.',
      'Repeated PPT top/bottom color-bar shell on sandwich-a and sandwich-b.',
    ],
    marks: [
      // Normalized 0..1 box overlapping Layer 1 rainbow strip -> should deduplicate and set corroboratedByAuto=true
      {
        image: 'rainbow-neon.png',
        id: 'R1',
        category: 'NEON',
        severity: 'critical',
        box: [0.0, 0.42, 1.0, 0.52],
        note: '5-color rainbow port chip bar',
      },
      // Pixel coordinates [x0, y0, x1, y1] on 800x1000 render
      {
        image: 'sandwich-a',
        id: 'S1',
        category: 'AI-SLOP',
        severity: 'critical',
        box: [44, 210, 756, 360],
        note: 'Low-info placeholder box instead of real chart proof',
      },
      {
        image: 'sandwich-b.png',
        id: 'S2',
        category: 'CLASH',
        severity: 'major',
        box: [0.05, 0.72, 0.95, 0.88],
        note: 'Text-border clash above bottom template bar',
      },
    ],
  });

  f.run(
    '--slop-gate', 'renders',
    '--marks', 'vision-marks.json',
    '--out', 'merged-gate.json',
    '--out-sheet', 'merged-sheet.png'
  );
  const merged = f.readJson('merged-gate.json');
  const byId = Object.fromEntries(merged.items.map((x) => [x.id, x]));

  // Verify normalized R1 deduplicated auto neon-rainbow-strip
  const r1 = byId['rainbow-neon'].blocks.find((b) => b.id === 'R1');
  assert.ok(r1, 'vision mark R1 must be present');
  assert.equal(r1.source, 'vision');
  assert.equal(r1.corroboratedByAuto, true, 'overlapping auto NEON detection should corroborate R1 instead of duplicating');
  assert.equal(
    byId['rainbow-neon'].blocks.filter((b) => b.rule === 'neon-rainbow-strip').length,
    0,
    'auto neon-rainbow-strip should be deduplicated by vision mark R1'
  );

  // Verify pixel-coordinate S1 was normalized accurately against 800x1000
  const s1 = byId['sandwich-a'].blocks.find((b) => b.id === 'S1');
  assert.ok(s1, 'vision mark S1 must be present');
  assert.equal(s1.category, 'AI-SLOP');
  assert.deepEqual(s1.pixelBox, [44, 210, 756, 360]);
  assert.ok(Math.abs(s1.box[0] - 0.055) < 0.002 && Math.abs(s1.box[2] - 0.945) < 0.002);

  // All 5 standardized categories appear across the merged summary
  for (const cat of ['NEON', 'AI-SLOP', 'TEMPLATE', 'CLASH', 'DEAD-SPACE']) {
    assert.ok(merged.summary.byCategory[cat] >= 1, `expected at least 1 ${cat} block in merged summary`);
  }
  assert.ok(fs.existsSync(path.join(f.cwd, 'merged-sheet.png')));

  // Invalid category must fail loudly
  f.writeJson('bad-marks.json', {
    marks: [{ image: 'rainbow-neon.png', category: 'NOT-A-CATEGORY', severity: 'critical', box: [0, 0, 0.5, 0.5] }],
  });
  const badRes = f.runRaw('--slop-gate', 'renders', '--marks', 'bad-marks.json');
  assert.notEqual(badRes.status, 0);
  assert.match(badRes.stderr, /invalid slop category/i);
});

test('anti-Goodhart calibration in --score and --advantage penalizes neon/rainbow slop and blocks convergence', (t) => {
  const f = fixture(t);
  writeSyntheticVariants(f);

  f.run('--score', 'renders', '--profile', 'editorial-showcase', '--out', 'score.json');
  const score = f.readJson('score.json');
  const byId = Object.fromEntries(score.items.map((x) => [x.id, x]));

  // Anti-Goodhart: clean 1-accent editorial MUST outscore neon rainbow slop on R_pixel and chroma!
  assert.equal(byId['clean-editorial'].slopGatePass, true);
  assert.equal(byId['rainbow-neon'].slopGatePass, false);
  assert.ok(
    byId['rainbow-neon'].rPixel <= byId['rainbow-neon'].rPixelRaw - 25,
    `rainbow-neon R_pixel (${byId['rainbow-neon'].rPixel}) must drop >=25 pts from raw (${byId['rainbow-neon'].rPixelRaw})`
  );
  assert.ok(
    byId['clean-editorial'].rPixel > byId['rainbow-neon'].rPixel + 15,
    `clean-editorial (${byId['clean-editorial'].rPixel}) must decisively outscore rainbow-neon (${byId['rainbow-neon'].rPixel})`
  );
  assert.ok(
    byId['clean-editorial'].sub.chroma > byId['rainbow-neon'].sub.chroma,
    `clean-editorial chroma (${byId['clean-editorial'].sub.chroma}) must beat neon-hacked rainbow chroma (${byId['rainbow-neon'].sub.chroma})`
  );

  // --advantage: even if a blind critic mistakenly gives rainbow-neon a glowing score, unresolved critical slop blocks MUST penalize it & veto convergence!
  f.writeJson('critic.json', {
    critic_model: 'lenient-test-critic',
    evaluations: [
      { source: 'rainbow-neon.png', floor_pass: true, rubric_score: 96, slop_reading: 6 },
      { source: 'sandwich-a.png', floor_pass: true, rubric_score: 88, slop_reading: 14 },
      { source: 'sandwich-b.png', floor_pass: true, rubric_score: 88, slop_reading: 14 },
      { source: 'clean-editorial.png', floor_pass: true, rubric_score: 94, slop_reading: 8 },
    ],
  });
  f.run(
    '--advantage', 'score.json',
    '--critics', 'critic.json',
    '--renders', 'renders',
    '--out', 'eval',
    '--profile', 'editorial-showcase',
    '--epoch', '0'
  );
  const epoch = f.readJson('eval/epoch-report.json');
  const rankedById = Object.fromEntries(epoch.ranked.map((x) => [x.id, x]));
  assert.equal(epoch.bestId, 'clean-editorial', 'clean-editorial must win over neon-slop candidate even with slightly higher lenient critic score on neon-slop');
  assert.equal(rankedById['rainbow-neon'].slopGatePass, false);
  assert.ok(rankedById['rainbow-neon'].slopRewardPenalty >= 10);

  // Single-candidate convergence veto when only the failing neon candidate exists
  f.writeJson('score-only-neon.json', {
    ...score,
    tailEscapeScore: 95,
    items: [byId['rainbow-neon']],
  });
  f.writeJson('critic-only-neon.json', {
    critic_model: 'lenient-test-critic',
    evaluations: [{ source: 'rainbow-neon.png', floor_pass: true, rubric_score: 98, slop_reading: 4 }],
  });
  f.run(
    '--advantage', 'score-only-neon.json',
    '--critics', 'critic-only-neon.json',
    '--renders', 'renders',
    '--out', 'eval-neon',
    '--profile', 'editorial-showcase',
    '--epoch', '0'
  );
  const neonEpoch = f.readJson('eval-neon/epoch-report.json');
  assert.equal(neonEpoch.slopGatePass, false);
  assert.equal(neonEpoch.converged, false, 'unresolved critical slop blocks must veto convergence');
});
