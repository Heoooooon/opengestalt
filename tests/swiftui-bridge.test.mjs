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
    timeout: 30000,
  });
}

function runCliRaw(cwd, ...args) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: 30000,
  });
}

function paintRect(rgba, w, h, x0, y0, x1, y1, [r, g, b, a = 255]) {
  const cx0 = Math.max(0, Math.floor(x0));
  const cy0 = Math.max(0, Math.floor(y0));
  const cx1 = Math.min(w, Math.ceil(x1));
  const cy1 = Math.min(h, Math.ceil(y1));
  for (let y = cy0; y < cy1; y++) {
    for (let x = cx0; x < cx1; x++) {
      const off = (y * w + x) * 4;
      rgba[off] = r;
      rgba[off + 1] = g;
      rgba[off + 2] = b;
      rgba[off + 3] = a;
    }
  }
}

function makeUiPng(w, h, { bg, card, accent, ink, statusBar = false }) {
  const rgba = new Uint8Array(w * h * 4);
  paintRect(rgba, w, h, 0, 0, w, h, bg);
  if (statusBar) {
    // Simulated iOS Dynamic Island & home bar inside safe areas
    paintRect(rgba, w, h, w * 0.34, h * 0.015, w * 0.66, h * 0.045, [0, 0, 0, 255]);
    paintRect(rgba, w, h, w * 0.32, h * 0.975, w * 0.68, h * 0.988, ink);
  }
  // Header bar + hero card + 2 metric tiles + bottom accent CTA
  paintRect(rgba, w, h, w * 0.08, h * 0.11, w * 0.56, h * 0.145, ink);
  paintRect(rgba, w, h, w * 0.08, h * 0.18, w * 0.92, h * 0.44, card);
  paintRect(rgba, w, h, w * 0.14, h * 0.24, w * 0.48, h * 0.30, accent);
  paintRect(rgba, w, h, w * 0.14, h * 0.34, w * 0.80, h * 0.37, ink);
  paintRect(rgba, w, h, w * 0.08, h * 0.49, w * 0.47, h * 0.70, card);
  paintRect(rgba, w, h, w * 0.53, h * 0.49, w * 0.92, h * 0.70, card);
  paintRect(rgba, w, h, w * 0.13, h * 0.55, w * 0.36, h * 0.61, ink);
  paintRect(rgba, w, h, w * 0.58, h * 0.55, w * 0.82, h * 0.61, accent);
  paintRect(rgba, w, h, w * 0.08, h * 0.78, w * 0.92, h * 0.88, accent);
  return encodePng(w, h, rgba);
}

function hasSwiftc() {
  const res = spawnSync('swiftc', ['--version'], { stdio: 'pipe' });
  return res.status === 0;
}

test('PNG encodePng/decodePng round-trips RGBA pixel buffers cleanly', () => {
  const w = 16;
  const h = 12;
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = (i * 17) & 0xff;
    rgba[i * 4 + 1] = (i * 31) & 0xff;
    rgba[i * 4 + 2] = (i * 53) & 0xff;
    rgba[i * 4 + 3] = 255;
  }
  const png = encodePng(w, h, rgba);
  const decoded = decodePng(png);
  assert.equal(decoded.width, w);
  assert.equal(decoded.height, h);
  assert.deepEqual(decoded.data, rgba);
});

test('--export-swiftui extracts dark Liquid Glass tokens, generates ForgeKit adapters, and parses as valid Swift', (t) => {
  const dir = makeTemp(t, 'gestalt-swiftui-export-');
  const htmlPath = path.join(dir, 'baize-salon.html');
  fs.writeFileSync(
    htmlPath,
    `<!doctype html><html><head><style>
      :root {
        --bg: #0E2A1F;
        --bg-top: #133829;
        --bg-bottom: #091D15;
        --surface: rgba(255, 255, 255, 0.12);
        --ink: #F5EFE2;
        --ink-secondary: #B9C8BE;
        --accent: #D8A94B;
        --accent-alt: #F0C973;
        --hairline: rgba(245, 239, 226, 0.18);
        --radius: 18px;
        --radius-card: 24px;
        --font-display: 'Instrument Serif', Georgia, serif;
        --font-body: -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .card { backdrop-filter: blur(20px); border-radius: 20px; }
    </style></head><body></body></html>`,
    'utf8'
  );

  const outSwift = path.join(dir, 'BaizeSalonTokens.swift');
  const stdout = runCli(
    dir,
    '--export-swiftui', htmlPath,
    '--name', 'BaizeSalon',
    '--forgekit',
    '--out', outSwift
  );
  const meta = JSON.parse(stdout);
  assert.equal(meta.ok, true);
  assert.equal(meta.typeName, 'BaizeSalon');
  assert.equal(meta.styleId, 'baize-salon');
  assert.equal(meta.isDark, true);
  assert.equal(meta.surfaceIsMaterial, true);
  assert.equal(meta.colors.background, '#0E2A1F');
  assert.equal(meta.colors.accent, '#D8A94B');
  assert.ok(meta.wcag.inkOnBackground >= 7.0, `Expected high ink contrast, got ${meta.wcag.inkOnBackground}`);
  assert.ok(meta.wcag.onAccentContrast >= 4.5, `Expected readable onAccent, got ${meta.wcag.onAccentContrast}`);

  const swift = fs.readFileSync(outSwift, 'utf8');
  assert.match(swift, /import SwiftUI/);
  assert.match(swift, /import ForgeKit/);
  assert.match(swift, /public enum BaizeSalonTokens/);
  assert.match(swift, /public static let displayFontDesign: Font\.Design = \.serif/);
  assert.match(swift, /public static let surfaceIsMaterial: Bool = true/);
  assert.match(swift, /extension ForgeTheme \{/);
  assert.match(swift, /public static let baizeSalon = ForgeTheme\(/);
  assert.match(swift, /extension ForgeStylePack \{/);
  assert.match(swift, /surfaceIsMaterial: true/);

  if (hasSwiftc()) {
    const parse = spawnSync('swiftc', ['-parse', outSwift], { encoding: 'utf8' });
    assert.equal(parse.status, 0, `swiftc -parse failed:\n${parse.stderr}`);
  }
});

test('--export-swiftui supports JSON token inputs, light themes, and WCAG low-contrast ink fallback', (t) => {
  const dir = makeTemp(t, 'gestalt-swiftui-json-');
  const jsonPath = path.join(dir, 'tokens.json');
  fs.writeFileSync(
    jsonPath,
    JSON.stringify({
      rootTokens: {
        '--bg': '#F6F3EC',
        '--surface': '#FFFFFF',
        '--ink': '#F4F1EA', // deliberately broken low-contrast ink
        '--accent': '#C64B28',
        '--font-body': 'JetBrains Mono, monospace',
        '--radius': '10px',
      },
    }),
    'utf8'
  );

  const outJson = runCli(dir, '--export-swiftui', jsonPath, '--name', 'PaperLedger', '--format', 'json');
  const parsed = JSON.parse(outJson);
  assert.equal(parsed.isDark, false);
  assert.equal(parsed.geometry.shape, 'crisp');
  assert.equal(parsed.typography.fontDesign, 'monospaced');
  assert.ok(parsed.wcag.inkOnBackground >= 10, `Low-contrast ink must auto-repair, got ${parsed.wcag.inkOnBackground}`);
  assert.match(parsed.swiftCode, /public enum PaperLedgerTokens/);
  assert.doesNotMatch(parsed.swiftCode, /import ForgeKit/);
});

test('--compare-native scores high fidelity for matching native capture and generates 3-panel diff PNG', (t) => {
  const dir = makeTemp(t, 'gestalt-compare-native-');
  const palette = {
    bg: [18, 36, 28, 255],
    card: [30, 56, 44, 255],
    accent: [216, 169, 75, 255],
    ink: [244, 238, 224, 255],
  };
  const protoPath = path.join(dir, 'proto.png');
  const nativePath = path.join(dir, 'native.png');
  const diffPath = path.join(dir, 'diff.png');
  const reportPath = path.join(dir, 'compare.json');

  fs.writeFileSync(protoPath, makeUiPng(195, 422, { ...palette, statusBar: false }));
  fs.writeFileSync(nativePath, makeUiPng(260, 562, { ...palette, statusBar: true }));

  const raw = runCli(
    dir,
    '--compare-native',
    '--prototype', protoPath,
    '--native', nativePath,
    '--out', reportPath,
    '--diff-out', diffPath,
    '--strict'
  );
  const report = JSON.parse(raw);
  assert.equal(report.pass, true);
  assert.equal(report.sanityChecks.polarityMatch, true);
  assert.equal(report.sanityChecks.blankScreen, false);
  assert.ok(report.metrics.fidelityScore >= 85, `Expected high fidelityScore, got ${report.metrics.fidelityScore}`);
  assert.ok(report.metrics.paletteScore >= 90, `Expected high paletteScore, got ${report.metrics.paletteScore}`);
  assert.ok(fs.existsSync(diffPath));
  const diffImg = decodePng(diffPath);
  assert.ok(diffImg.width > 700, `Expected 3-panel diff width > 700, got ${diffImg.width}`);
});

test('--compare-native catches polarity flip and blank screen under --strict', (t) => {
  const dir = makeTemp(t, 'gestalt-compare-fail-');
  const protoPath = path.join(dir, 'proto.png');
  const lightFlippedPath = path.join(dir, 'native-light.png');
  const blankPath = path.join(dir, 'native-blank.png');

  fs.writeFileSync(
    protoPath,
    makeUiPng(195, 422, {
      bg: [16, 22, 32, 255],
      card: [28, 38, 54, 255],
      accent: [72, 198, 255, 255],
      ink: [242, 245, 250, 255],
    })
  );
  fs.writeFileSync(
    lightFlippedPath,
    makeUiPng(195, 422, {
      bg: [248, 245, 238, 255],
      card: [255, 255, 255, 255],
      accent: [215, 76, 36, 255],
      ink: [24, 26, 30, 255],
    })
  );

  const blankRgba = new Uint8Array(195 * 422 * 4);
  paintRect(blankRgba, 195, 422, 0, 0, 195, 422, [255, 255, 255, 255]);
  fs.writeFileSync(blankPath, encodePng(195, 422, blankRgba));

  const flipRes = runCliRaw(dir, '--compare-native', protoPath, lightFlippedPath, '--strict');
  assert.notEqual(flipRes.status, 0);
  const flipRep = JSON.parse(flipRes.stdout);
  assert.equal(flipRep.pass, false);
  assert.equal(flipRep.sanityChecks.polarityMatch, false);
  assert.ok(flipRep.findings.some((f) => /polarity flipped/i.test(f)));

  const blankRes = runCliRaw(dir, '--compare-native', protoPath, blankPath, '--strict');
  assert.notEqual(blankRes.status, 0);
  const blankRep = JSON.parse(blankRes.stdout);
  assert.equal(blankRep.pass, false);
  assert.equal(blankRep.sanityChecks.blankScreen, true);
  assert.ok(blankRep.metrics.fidelityScore <= 10);
});
