import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const rlScript = path.join(repoRoot, 'skills', 'gestalt-send', 'scripts', 'gestalt-rl.mjs');

function runRl(args, opts = {}) {
  return execFileSync(process.execPath, [rlScript, ...args], {
    encoding: 'utf8',
    timeout: 60000,
    ...opts,
  });
}

test('steal-dna extracts area-share palette, hover diffs, numeric rules, grid, and valid Taste Canvas', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-taste-test-'));
  try {
    const htmlPath = path.join(tmp, 'sample.html');
    fs.writeFileSync(
      htmlPath,
      `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    :root { --bg: #0c0d10; --ink: #f0eee9; --accent: #e47710; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: system-ui, sans-serif; padding: 64px; }
    h1 { font-size: 56px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.02; margin: 0 0 18px; }
    p { font-size: 16px; line-height: 1.6; max-width: 48ch; color: #b5b2aa; }
    button { margin-top: 24px; background: var(--accent); color: #0c0d10; border: 1px solid var(--accent); padding: 12px 20px; border-radius: 4px; font-weight: 600; transition: background-color 140ms ease-out, transform 140ms ease-out; cursor: pointer; }
    button:hover { background: #ff942e; transform: translateY(-2px); }
  </style>
</head>
<body>
  <main>
    <h1>Meridian Signal Control</h1>
    <p>Deterministic telemetry workbench built on dark charcoal grounds and signal amber highlights.</p>
    <button type="button">Activate Link</button>
  </main>
</body>
</html>`
    );

    const dnaPath = path.join(tmp, 'ref-dna.json');
    const canvasDir = path.join(tmp, 'taste-canvas');
    const shotsDir = path.join(tmp, 'shots');

    runRl(['--steal-dna', htmlPath, '--out', dnaPath, '--canvas-out', canvasDir, '--wait-ms', '800']);

    const dna = JSON.parse(fs.readFileSync(dnaPath, 'utf8'));
    assert.equal(dna.schemaVersion, 'gestalt-ref-dna-v4.7');
    assert.equal(dna.palette.polarity, 'dark');
    assert.ok(Array.isArray(dna.palette.areaShares) && dna.palette.areaShares.length >= 2, 'areaShares extracted');
    assert.ok(dna.palette.areaShares[0].sharePct > 50, 'dominant dark ground share > 50%');
    assert.ok(Array.isArray(dna.numericRules) && dna.numericRules.length >= 3 && dna.numericRules.length <= 6);
    for (const r of dna.numericRules) {
      assert.ok(r.length <= 130, `rule length <= 130: ${r}`);
      assert.ok(/\d/.test(r), `rule contains number: ${r}`);
    }
    assert.ok(Object.keys(dna.tasteTokens || {}).length >= 6);
    assert.ok(Array.isArray(dna.organTokens?.hoverDiffs) && dna.organTokens.hoverDiffs.length >= 1, 'hover diff captured');
    assert.ok(dna.organTokens.hoverDiffs[0].changes.backgroundColor, 'button hover background change captured');

    // Verify copyright-isolated canvas files
    assert.ok(fs.existsSync(path.join(canvasDir, 'index.html')));
    assert.ok(fs.existsSync(path.join(canvasDir, 'source.png')));
    assert.ok(fs.existsSync(path.join(canvasDir, 'grid.png')));
    assert.match(fs.readFileSync(path.join(canvasDir, '.gitignore'), 'utf8'), /source\.\*/);

    // Run --check-canvas gate and verify solo 2x screenshots
    const checkOut = runRl(['--check-canvas', path.join(canvasDir, 'index.html'), '--out', shotsDir]);
    const report = JSON.parse(checkOut);
    assert.equal(report.pass, true, `expected pass, got problems: ${JSON.stringify(report.problems)}`);
    assert.ok(report.pieceCount >= 6);
    assert.equal(report.shots.length, report.pieceCount);
    for (const s of report.shots) {
      assert.ok(fs.existsSync(s) && fs.statSync(s).size > 500, `solo shot exists: ${s}`);
    }

    // Precision pixel pick & zoomed crop helpers
    const pickJson = JSON.parse(runRl(['--pick-color', path.join(canvasDir, 'source.png'), '10,10', '100,100']));
    assert.equal(pickJson.samples.length, 2);
    assert.match(pickJson.samples[0].hex, /^#[0-9a-f]{6}$/i);

    const cropOut = path.join(tmp, 'crop.png');
    runRl(['--crop-image', path.join(canvasDir, 'source.png'), '50,50,120,80', '--out', cropOut, '--zoom', '3']);
    assert.ok(fs.existsSync(cropOut) && fs.statSync(cropOut).size > 500);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('check-canvas fails closed on copyright leaks, missing .gitignore, and coordinate-pinned rules', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-canvas-fail-'));
  try {
    // 1x1 valid PNG
    const png1x1 = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    );
    fs.writeFileSync(path.join(tmp, 'source.png'), png1x1);
    const badHtml = path.join(tmp, 'index.html');
    fs.writeFileSync(
      badHtml,
      `<!doctype html>
<html>
<head><style>:root { --taste-ground: #111; --taste-ink: #eee; }</style></head>
<body>
<!--
Feels: broken sample
Rules:  - Keep everything clean and modern
        - Place headline at x = 752 always
-->
  <div id="stage"><div id="world"></div></div>
  <template id="palette" data-name="Palette · demo" data-w="400"><div>#111</div></template>
  <template id="sig" data-name="Signature · leaked" data-w="1100"><img src="source.png" /><div>Lorem ipsum</div></template>
</body>
</html>`
    );

    let failed = false;
    let stdout = '';
    try {
      runRl(['--check-canvas', badHtml]);
    } catch (err) {
      failed = true;
      stdout = String(err.stdout || '');
    }
    assert.equal(failed, true, 'expected --check-canvas to exit non-zero on invalid canvas');
    const report = JSON.parse(stdout);
    assert.equal(report.pass, false);
    const joined = report.problems.join('\n');
    assert.match(joined, /Rules count must be 3-6/);
    assert.match(joined, /lacks a measured number/);
    assert.match(joined, /absolute coordinates/);
    assert.match(joined, />= 4 --taste-\*/);
    assert.match(joined, /exceeds 720px limit/);
    assert.match(joined, /placeholder text/);
    assert.match(joined, /only "Source · \.\.\." may reference/);
    assert.match(joined, /\.gitignore/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
