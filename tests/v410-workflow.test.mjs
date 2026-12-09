import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { decodePng, encodePng } from '../skills/gestalt-send/scripts/lib/png-utils.mjs';

const root = path.resolve(import.meta.dirname, '..');
const cli = path.join(root, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function makeTemp(t, prefix) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), prefix)));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function runCli(cwd, ...args) {
  return execFileSync(process.execPath, [cli, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: 90000,
  });
}

function runCliRaw(cwd, ...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: 90000,
  });
}

function paintRect(rgba, w, h, x0, y0, x1, y1, [r, g, b, a = 255]) {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.ceil(y1)); y++) {
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, Math.ceil(x1)); x++) {
      const off = (y * w + x) * 4;
      rgba[off] = r; rgba[off + 1] = g; rgba[off + 2] = b; rgba[off + 3] = a;
    }
  }
}

function paintCircle(rgba, w, h, cx, cy, rad, [r, g, b, a = 255]) {
  const r2 = rad * rad;
  for (let y = Math.max(0, Math.floor(cy - rad)); y < Math.min(h, Math.ceil(cy + rad)); y++) {
    for (let x = Math.max(0, Math.floor(cx - rad)); x < Math.min(w, Math.ceil(cx + rad)); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        const off = (y * w + x) * 4;
        rgba[off] = r; rgba[off + 1] = g; rgba[off + 2] = b; rgba[off + 3] = a;
      }
    }
  }
}

function makeCenteredIcon(size, bg, fg, accent = null) {
  const rgba = new Uint8Array(size * size * 4);
  paintRect(rgba, size, size, 0, 0, size, size, bg);
  paintCircle(rgba, size, size, size * 0.5, size * 0.5, size * 0.28, fg);
  if (accent) paintCircle(rgba, size, size, size * 0.5, size * 0.5, size * 0.12, accent);
  return encodePng(size, size, rgba);
}

test('--audit-icon passes clean opaque 1024px icon and renders 900x356 visual contact sheet', (t) => {
  const dir = makeTemp(t, 'gestalt-icon-pass-');
  const iconPath = path.join(dir, 'clean-icon.png');
  const sheetPath = path.join(dir, 'icon-sheet.png');
  const reportPath = path.join(dir, 'icon-audit.json');

  fs.writeFileSync(
    iconPath,
    makeCenteredIcon(1024, [15, 52, 40, 255], [248, 244, 232, 255], [216, 169, 75, 255])
  );

  const out = runCli(
    dir,
    '--audit-icon', iconPath,
    '--out', reportPath,
    '--out-sheet', sheetPath,
    '--strict'
  );
  const rep = JSON.parse(out);
  assert.equal(rep.verdict, 'PASS');
  assert.equal(rep.pass, true);
  assert.ok(rep.iconScore >= 90, `Expected high iconScore, got ${rep.iconScore}`);
  assert.equal(rep.checks.format.isSquare, true);
  assert.equal(rep.checks.format.meetsAppStoreResolution, true);
  assert.equal(rep.checks.format.hasTransparency, false);
  assert.equal(rep.checks.squircle.pass, true);
  assert.equal(rep.checks.tintedMode.pass, true);
  assert.equal(rep.checks.scales.legibility60Pass, true);

  assert.ok(fs.existsSync(sheetPath));
  const sheet = decodePng(sheetPath);
  assert.equal(sheet.width, 900);
  assert.equal(sheet.height, 356);
});

test('--audit-icon catches alpha transparency, squircle corner clipping, and isoluminant tinted collapse', (t) => {
  const dir = makeTemp(t, 'gestalt-icon-defects-');

  // 1. Transparent corner pixels (Apple App Store rejection risk)
  const alphaPath = path.join(dir, 'alpha-icon.png');
  const alphaRgba = new Uint8Array(256 * 256 * 4);
  paintRect(alphaRgba, 256, 256, 0, 0, 256, 256, [24, 34, 52, 255]);
  paintCircle(alphaRgba, 256, 256, 128, 128, 64, [245, 245, 245, 255]);
  paintRect(alphaRgba, 256, 256, 0, 0, 24, 24, [0, 0, 0, 0]);
  fs.writeFileSync(alphaPath, encodePng(256, 256, alphaRgba));

  const alphaRes = runCliRaw(dir, '--audit-icon', alphaPath, '--strict');
  assert.notEqual(alphaRes.status, 0);
  const alphaRep = JSON.parse(alphaRes.stdout);
  assert.equal(alphaRep.pass, false);
  assert.ok(alphaRep.issues.some((i) => i.rule === 'alpha-channel-present' && i.severity === 'critical'));

  // 2. Corner-hugging badge clipped outside iOS squircle mask
  const clipPath = path.join(dir, 'clipped-icon.png');
  const clipRgba = new Uint8Array(256 * 256 * 4);
  paintRect(clipRgba, 256, 256, 0, 0, 256, 256, [20, 24, 34, 255]);
  paintRect(clipRgba, 256, 256, 0, 0, 62, 62, [248, 244, 232, 255]);
  paintRect(clipRgba, 256, 256, 194, 0, 256, 62, [248, 244, 232, 255]);
  paintRect(clipRgba, 256, 256, 0, 194, 62, 256, [248, 244, 232, 255]);
  paintRect(clipRgba, 256, 256, 194, 194, 256, 256, [248, 244, 232, 255]);
  fs.writeFileSync(clipPath, encodePng(256, 256, clipRgba));

  const clipRep = JSON.parse(runCli(dir, '--audit-icon', clipPath));
  assert.equal(clipRep.checks.squircle.pass, false);
  assert.ok(clipRep.issues.some((i) => i.rule === 'squircle-corner-clip'));

  // 3. Isoluminant colors (same luminance -> vanishes in iOS 18 Tinted monochrome mode)
  const isoPath = path.join(dir, 'isoluminant-icon.png');
  // Red #C64646 (lum ~0.16) vs teal #1E7A74 (lum ~0.16)
  fs.writeFileSync(isoPath, makeCenteredIcon(256, [198, 70, 70, 255], [30, 122, 116, 255]));
  const isoRep = JSON.parse(runCli(dir, '--audit-icon', isoPath));
  assert.equal(isoRep.checks.tintedMode.pass, false);
  assert.ok(isoRep.issues.some((i) => i.rule === 'isoluminant-tinted-collapse'));
});

test('--portfolio-map detects dark+cobalt crowding and injects Stage 0 guardrails into --auto-rubric --portfolio', (t) => {
  const dir = makeTemp(t, 'gestalt-portfolio-map-');
  const writeIcon = (slug, bg, fg, accent) => {
    const full = path.join(dir, 'apps', slug, 'Sources/Assets.xcassets/AppIcon.appiconset/Icon-1024.png');
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, makeCenteredIcon(256, bg, fg, accent));
  };

  // 5 dark-navy + cobalt apps, 1 light warm-paper app
  for (let i = 1; i <= 5; i++) {
    writeIcon(`navy-app-${i}`, [14, 20, 34, 255], [235, 240, 248, 255], [46, 118, 245, 255]);
  }
  writeIcon('paper-app', [246, 240, 230, 255], [28, 26, 24, 255], [198, 76, 42, 255]);

  const mapOut = JSON.parse(runCli(dir, '--portfolio-map', path.join(dir, 'apps'), '--kind', 'icon'));
  assert.equal(mapOut.scannedApps, 6);
  assert.equal(mapOut.polarity.darkCount, 5);
  assert.equal(mapOut.polarity.lightCount, 1);
  assert.equal(mapOut.polarity.recommendedPolarity, 'light');
  assert.equal(mapOut.recommendedWhitespace.openCorridors.length, 3);
  assert.ok(mapOut.recommendedWhitespace.crowdedSectors.some((s) => /Cobalt/i.test(s.name)));
  assert.match(mapOut.directorPromptBlock, /Portfolio Differentiation Contract/i);
  assert.match(mapOut.directorPromptBlock, /bias Epoch 0 toward daylight/i);

  // Wire directly through --auto-rubric --portfolio --merge-scope
  const rubricPath = path.join(dir, 'eval-rubric.json');
  const scopePath = path.join(dir, 'rl-config.json');
  runCli(
    dir,
    '--auto-rubric',
    '--prompt', 'iOS tactile coffee brewing timer app',
    '--platform', 'ios-liquid-glass',
    '--portfolio', path.join(dir, 'apps'),
    '--portfolio-kind', 'icon',
    '--exclude', 'paper-app',
    '--out', rubricPath,
    '--merge-scope', scopePath
  );

  const rubric = JSON.parse(fs.readFileSync(rubricPath, 'utf8'));
  const scope = JSON.parse(fs.readFileSync(scopePath, 'utf8'));
  assert.equal(rubric.portfolioWhitespace.scannedApps, 5);
  assert.equal(rubric.portfolioWhitespace.polarity.recommendedPolarity, 'light');
  assert.match(rubric.directorPortfolioPromptBlock, /Portfolio Differentiation Contract/);
  assert.equal(scope.portfolioGuard.portfolioRoot, path.join(dir, 'apps'));
  assert.deepEqual(scope.portfolioGuard.exclude, ['paper-app']);
  assert.equal(scope.portfolioGuard.recommendedPolarity, 'light');
});

test('--eval-epoch runs full pipeline (check-code, render, audit-dom, slop-gate, score, portfolio-guard, checkpoint) in one command', (t) => {
  const dir = makeTemp(t, 'gestalt-eval-epoch-');

  // Seed 1 existing app screenshot in portfolio/apps
  const existingShot = path.join(dir, 'apps/old-ledger/marketing/screenshots/raw/en-US/01_home.png');
  fs.mkdirSync(path.dirname(existingShot), { recursive: true });
  const existingRgba = new Uint8Array(240 * 520 * 4);
  paintRect(existingRgba, 240, 520, 0, 0, 240, 520, [14, 18, 28, 255]);
  paintRect(existingRgba, 240, 520, 20, 80, 220, 240, [30, 38, 54, 255]);
  paintRect(existingRgba, 240, 520, 20, 410, 220, 470, [58, 165, 245, 255]);
  fs.writeFileSync(existingShot, encodePng(240, 520, existingRgba));

  // Initialize rl-config.json via --auto-rubric --portfolio --merge-scope
  const runDir = path.join(dir, 'run');
  const epochDir = path.join(runDir, 'epoch-0');
  const variantsDir = path.join(epochDir, 'variants');
  fs.mkdirSync(variantsDir, { recursive: true });

  runCli(
    dir,
    '--auto-rubric',
    '--prompt', 'iOS warm daylight focus timer utility',
    '--platform', 'ios-liquid-glass',
    '--profile', 'product-ui',
    '--portfolio', path.join(dir, 'apps'),
    '--portfolio-kind', 'screenshot',
    '--merge-scope', path.join(runDir, 'rl-config.json'),
    '--out', path.join(runDir, 'eval-rubric.json')
  );

  // Write two clean distinct HTML variants
  const mkVariant = (title, bg, surface, ink, accent) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root { --bg: ${bg}; --surface: ${surface}; --ink: ${ink}; --accent: ${accent}; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; background: var(--bg); color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 28px 20px; display: flex; flex-direction: column; gap: 16px; }
  h1 { margin: 0; font-size: 28px; line-height: 1.15; letter-spacing: -0.02em; }
  p { margin: 6px 0 0; font-size: 15px; opacity: 0.78; line-height: 1.45; }
  .card { background: var(--surface); border-radius: 20px; padding: 18px; border: 1px solid rgba(0,0,0,0.08); }
  .metric { font-size: 46px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 10px 0; color: var(--accent); }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(0,0,0,0.07); font-size: 14px; }
  .row:last-child { border-bottom: 0; padding-bottom: 0; }
  .cta { width: 100%; min-height: 52px; border: 0; border-radius: 16px; background: var(--accent); color: #ffffff; font-size: 16px; font-weight: 700; }
  .tabbar { margin-top: auto; display: flex; justify-content: space-around; align-items: center; min-height: 56px; padding: 6px 12px; border-radius: 28px; background: rgba(255,255,255,0.72); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(0,0,0,0.08); }
  .tab { min-height: 44px; min-width: 64px; border: 0; background: transparent; color: var(--ink); font-size: 13px; font-weight: 600; border-radius: 22px; }
  .tab.active { background: var(--accent); color: #ffffff; }
</style></head><body>
  <header><h1>${title}</h1><p>Calm daylight timer built for uninterrupted work intervals.</p></header>
  <section class="card"><div>Current Focus Block</div><div class="metric">25:00</div><p>Session 2 of 4 · Deep reading</p></section>
  <section class="grid">
    <div class="card"><strong>Today</strong><p>95 min completed</p></div>
    <div class="card"><strong>Streak</strong><p>12 days active</p></div>
  </section>
  <section class="card list">
    <strong>Recent Sessions</strong>
    <div class="row"><span>Morning Architecture Review</span><span>25 min</span></div>
    <div class="row"><span>Design Token Refinement</span><span>45 min</span></div>
    <div class="row"><span>Release Notes Draft</span><span>25 min</span></div>
  </section>
  <button class="cta" type="button">Start Interval</button>
  <nav class="tabbar" aria-label="Main Tabs">
    <button class="tab active" type="button">Timer</button>
    <button class="tab" type="button">History</button>
    <button class="tab" type="button">Settings</button>
  </nav>
</body></html>`;

  fs.writeFileSync(path.join(variantsDir, 'warm-paper.html'), mkVariant('Warm Paper', '#F6F1E8', '#FFFFFF', '#1F1C18', '#B84A24'));
  fs.writeFileSync(path.join(variantsDir, 'sage-studio.html'), mkVariant('Sage Studio', '#EEF4EE', '#FFFFFF', '#17231C', '#1F7A4D'));

  const outJson = runCli(
    dir,
    '--eval-epoch', epochDir,
    '--size', '390x844',
    '--wait-ms', '100',
    '--strict'
  );
  const report = JSON.parse(outJson);
  assert.equal(report.schemaVersion, 'gestalt-eval-epoch-v1');
  assert.equal(report.evalProfile, 'product-ui');
  assert.equal(report.overallPass, true);
  assert.equal(report.summary.variantCount, 2);
  assert.equal(report.summary.passingVariants, 2);
  assert.equal(report.stages.checkCode.status, 'ok');
  assert.equal(report.stages.render.status, 'ok');
  assert.equal(report.stages.auditDom.status, 'ok');
  assert.equal(report.stages.score.status, 'ok');
  assert.equal(report.stages.portfolioGuard.status, 'ok');
  assert.equal(report.stages.checkpoint.status, 'ok');
  assert.ok(fs.existsSync(report.checkpointSheet));
  assert.ok(fs.existsSync(path.join(epochDir, 'epoch-report.json')));
  assert.ok(report.variants.every((v) => v.portfolioVerdict === 'PASS'));
});
