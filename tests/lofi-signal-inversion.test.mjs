import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const engine = path.join(root, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-lofi-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    writeJson: (file, data) => {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, JSON.stringify(data, null, 2));
    },
    writeText: (file, text) => {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    },
    readJson: (file) => JSON.parse(fs.readFileSync(path.join(cwd, file), 'utf8')),
    run: (...args) => execFileSync(process.execPath, [engine, ...args], {
      cwd, encoding: 'utf8', stdio: 'pipe', timeout: 90000,
    }),
  };
}

test('validate-spec flags unmotivated lo-fi/ink-paper tropes and spares domain-justified specs like variance.xyz', (t) => {
  const f = fixture(t);
  const base = {
    channel: 'CH-3',
    topology: 'dense-app-workspace',
    typographySystem: { display: 'Inter', body: 'Inter' },
    colorTokens: { bg: '#fafafa', ink: '#111111', muted: '#666666', accent: '#111111' },
    whitespaceTargetPct: 60,
    copyDeck: {
      headline: 'Provable randomness at hardware speed',
      subhead: 'Five hundred thousand verifiable events every second without trust assumptions.',
      primaryCta: 'Inspect feed',
      sections: ['Entropy stream', 'Verification proof'],
    },
    assetManifest: [],
    responsivePlan: 'Single column stack below 768px',
  };

  f.writeJson('specs/unmotivated-dither.json', {
    ...base,
    id: 'unmotivated-dither',
    worldview: '1-bit Bayer dithering across hero photography and warm paper ink toggle for cozy retro reassurance',
    themeTone: 'warm paper ink',
  });

  f.writeJson('specs/vibe-only-justification.json', {
    ...base,
    id: 'vibe-only-justification',
    worldview: 'ASCII art banner and halftone dithering for a B2B accounting workspace',
    mediumJustification: 'Feels nostalgic, cozy, tactile, and warm like early digital crafts.',
  });

  f.writeJson('specs/variance-justified.json', {
    ...base,
    id: 'variance-justified',
    worldview: 'Clean Swiss typography with a localized 1-bit dithered pixel emblem derived from live hash output',
    mediumJustification: 'Hardware RNG produces 500k random events/s; the small logo initializes from sha256("love") and continuously re-hashes into a 2D pixel matrix.',
  });

  f.run('--validate-spec', 'specs', '--profile', 'editorial-showcase', '--taste', 'empty-taste.json', '--out', 'spec-report.json');
  const report = f.readJson('spec-report.json');
  const byId = Object.fromEntries(report.results.map((r) => [r.id, r]));

  assert.equal(byId['unmotivated-dither'].lofiTropeDetected, true);
  assert.equal(byId['unmotivated-dither'].mediumJustified, false);
  assert.ok(byId['unmotivated-dither'].warnings.some((w) => /Unmotivated lo-fi\/signal-inversion/i.test(w)));

  assert.equal(byId['vibe-only-justification'].lofiTropeDetected, true);
  assert.equal(byId['vibe-only-justification'].mediumJustified, false);

  assert.equal(byId['variance-justified'].lofiTropeDetected, true);
  assert.equal(byId['variance-justified'].mediumJustified, true);
  assert.equal(byId['variance-justified'].warnings.length, 0);
  assert.ok(byId['variance-justified'].specScore > byId['unmotivated-dither'].specScore);

  // User with retro/ink-and-paper in local taste-profile.json likedTraits gets automatic exemption
  f.writeJson('retro-taste.json', {
    schemaVersion: 'gestalt-taste-v1',
    profiles: { 'editorial-showcase': { choices: 2, likedTraits: ['ink-and-paper', 'dithering-retro'], bannedTraits: [] } },
  });
  f.run('--validate-spec', 'specs', '--profile', 'editorial-showcase', '--taste', 'retro-taste.json', '--out', 'spec-report-retro.json');
  const retroById = Object.fromEntries(f.readJson('spec-report-retro.json').results.map((r) => [r.id, r]));
  assert.equal(retroById['unmotivated-dither'].mediumJustified, true);
  assert.equal(retroById['unmotivated-dither'].warnings.length, 0);
});

test('check-code catches unmotivated lo-fi overlays, ASCII banners, and Ink & Paper cosplay while respecting domain overrides', (t) => {
  const f = fixture(t);

  f.writeText('variants/slop.html', `<!doctype html><html><body>
    <style>
      .grain { position: fixed; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 2px, transparent 4px); }
    </style>
    <div class="grain"></div>
    <button aria-label="Toggle Ink & Paper mode">Ink &amp; Paper mode</button>
    <pre>░░░░░░░░░░░░░░░░░░░░░░░░
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒</pre>
  </body></html>`);

  f.writeText('variants/variance-clean.html', `<!doctype html><html><body>
    <!-- Small localized SHA-256 hash logo canvas: no full-viewport overlay, no ASCII banner, no Ink & Paper cosplay -->
    <header><canvas id="sha256-logo" width="32" height="32" style="width:32px;height:32px;image-rendering:pixelated"></canvas><h1>Variance</h1></header>
  </body></html>`);

  f.writeText('variants/overridden.html', `<!doctype html><html><body>
    <!-- gestalt-override: slop2b-lofi-overlay -->
    <svg style="position:fixed;inset:0;pointer-events:none"><filter id="n"><feTurbulence type="fractalNoise"/></filter></svg>
  </body></html>`);

  const outSlop = f.run('--check-code', 'variants/slop.html');
  assert.match(outSlop, /\[slop2b-ascii-banner\]/);
  assert.match(outSlop, /\[slop2b-lofi-overlay\]/);
  assert.match(outSlop, /\[slop2b-ink-paper-cosplay\]/);

  const outClean = f.run('--check-code', 'variants/variance-clean.html');
  assert.match(outClean, /\(0 reflex warning\(s\)\)/);

  const outOverride = f.run('--check-code', 'variants/overridden.html');
  assert.match(outOverride, /\[slop2b-lofi-overlay\] explicitly overridden/);
  assert.match(outOverride, /\(0 reflex warning\(s\)\)/);
});

test('audit-dom flags full-viewport noise overlays and unhidden decorative ASCII art while sparing localized variance.xyz marks', (t) => {
  const f = fixture(t);
  const asciiArt = Array.from({ length: 10 }, () => '░░░░▒▒▒▒▓▓▓▓████░░░░▒▒▒▒▓▓▓▓████░░░░▒▒▒▒').join('\n');

  f.writeText('variants/camouflage.html', `<!doctype html><html><head><style>
    body { margin: 0; background: #f6f4ef; color: #111; font-family: Georgia, serif; }
    .scanlines { position: fixed; inset: 0; pointer-events: none; z-index: 20;
      background-image: repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 3px); }
    main { padding: 48px; }
    h1 { font-size: 56px; margin: 0 0 16px; }
    pre { font-size: 16px; line-height: 1.2; width: 640px; }
  </style></head><body>
    <div class="scanlines"></div>
    <main>
      <h1>Retro Studio</h1>
      <p>Clean narrative copy with high contrast.</p>
      <pre>${asciiArt}</pre>
    </main>
  </body></html>`);

  f.writeText('variants/variance-localized.html', `<!doctype html><html><head><style>
    body { margin: 0; background: #ffffff; color: #111111; font-family: Georgia, serif; }
    main { padding: 64px; max-width: 960px; }
    h1 { font-size: 56px; margin: 0 0 16px; }
    #sha-logo { width: 48px; height: 48px; image-rendering: pixelated; display: block; margin-bottom: 24px; }
  </style></head><body>
    <main>
      <canvas id="sha-logo" width="16" height="16"></canvas>
      <h1>Variance Hardware Randomness</h1>
      <p>Five hundred thousand provably random events per second derived from physical entropy.</p>
    </main>
  </body></html>`);

  f.run('--audit-dom', 'variants', '--taste', 'empty-taste.json', '--out', 'dom-audit.json');
  const audit = f.readJson('dom-audit.json');
  const byId = Object.fromEntries(audit.items.map((x) => [x.id, x]));

  const camoCodes = byId.camouflage.domIssues.map((i) => i.code);
  assert.ok(camoCodes.includes('blemish-masking-overlay'), `expected blemish-masking-overlay, got ${camoCodes}`);
  assert.ok(camoCodes.includes('decorative-ascii-slop'), `expected decorative-ascii-slop, got ${camoCodes}`);
  assert.ok(camoCodes.includes('ascii-a11y-unhidden'), `expected ascii-a11y-unhidden, got ${camoCodes}`);

  const varCodes = byId['variance-localized'].domIssues.map((i) => i.code);
  assert.equal(varCodes.includes('blemish-masking-overlay'), false);
  assert.equal(varCodes.includes('decorative-ascii-slop'), false);
  assert.equal(varCodes.includes('ascii-a11y-unhidden'), false);
});

test('score revokes monochrome fast-track bonus on full-canvas 1-bit dither camouflage while sparing localized pixel logos and allowLoFiSurface', (t) => {
  const f = fixture(t);

  f.writeText('variants/clean-mono.html', `<!doctype html><html><head><style>
    html, body { margin: 0; width: 100%; height: 100%; background: #ffffff; color: #111111; font-family: Georgia, serif; }
    main { padding: 96px; }
    h1 { font-size: 92px; letter-spacing: -0.03em; margin: 0 0 24px; }
    p { font-size: 22px; max-width: 560px; line-height: 1.5; }
  </style></head><body>
    <main>
      <h1>Signal Over Noise</h1>
      <p>Crisp vector typography with generous breathing room and zero fake grain camouflage.</p>
    </main>
  </body></html>`);

  f.writeText('variants/variance-logo-mono.html', `<!doctype html><html><head><style>
    html, body { margin: 0; width: 100%; height: 100%; background: #ffffff; color: #111111; font-family: Georgia, serif; }
    main { padding: 96px; }
    h1 { font-size: 92px; letter-spacing: -0.03em; margin: 24px 0; }
    p { font-size: 22px; max-width: 560px; line-height: 1.5; }
    canvas { width: 64px; height: 64px; image-rendering: pixelated; }
  </style></head><body>
    <main>
      <canvas id="c" width="64" height="64"></canvas>
      <h1>Variance</h1>
      <p>Localized SHA-256 pixel mark inside a crisp, uncamouflaged interface.</p>
    </main>
    <script>
      const ctx = document.getElementById('c').getContext('2d');
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
        ctx.fillStyle = ((x + y) % 2 === 0) ? '#111111' : '#ffffff';
        ctx.fillRect(x, y, 1, 1);
      }
    </script>
  </body></html>`);

  f.writeText('variants/full-dither-slop.html', `<!doctype html><html><head><style>
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #ffffff; }
    canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; }
    h1 { position: relative; z-index: 2; margin: 96px; font-size: 84px; color: #000; background: rgba(255,255,255,0.85); display: inline-block; padding: 12px 24px; }
  </style></head><body>
    <canvas id="bg" width="1440" height="900"></canvas>
    <h1>Retro Dither</h1>
    <script>
      const c = document.getElementById('bg');
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(1440, 900);
      for (let y = 0; y < 900; y++) {
        for (let x = 0; x < 1440; x++) {
          const v = ((x + y) % 2 === 0) ? 245 : 20;
          const i = (y * 1440 + x) * 4;
          img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    </script>
  </body></html>`);

  f.run('--render', 'variants', '--out', 'renders');
  f.run('--score', 'renders', '--profile', 'editorial-showcase', '--taste', 'empty-taste.json', '--out', 'score.json');
  const score = f.readJson('score.json');
  const byId = Object.fromEntries(score.items.map((x) => [x.id, x]));

  assert.equal(byId['clean-mono'].lofiCamouflageFlag, false);
  assert.equal(byId['variance-logo-mono'].lofiCamouflageFlag, false);
  assert.equal(byId['full-dither-slop'].lofiCamouflageFlag, true);
  assert.ok(byId['full-dither-slop'].microOscillationIndex >= 0.12);
  assert.ok(byId['full-dither-slop'].lofiPatchRatio >= 0.44);
  assert.ok(byId['clean-mono'].rPixel > byId['full-dither-slop'].rPixel);

  // Explicit domain opt-out via scopeBudget.allowLoFiSurface protects legitimate full-canvas entropy visualizers
  f.writeJson('rl-config.json', { evalProfile: 'editorial-showcase', scopeBudget: { allowLoFiSurface: true } });
  f.run('--score', 'renders', '--scope', 'rl-config.json', '--taste', 'empty-taste.json', '--out', 'score-allowed.json');
  const allowed = Object.fromEntries(f.readJson('score-allowed.json').items.map((x) => [x.id, x]));
  assert.equal(allowed['full-dither-slop'].lofiCamouflageFlag, false);

  // Personal local taste-profile preference (likedTraits: ink-and-paper / dithering-retro) automatically exempts the user's chosen aesthetic
  f.writeJson('retro-taste.json', {
    schemaVersion: 'gestalt-taste-v1',
    profiles: { 'editorial-showcase': { choices: 2, likedTraits: ['ink-and-paper', 'dithering-retro'], bannedTraits: [] } },
  });
  f.run('--score', 'renders', '--profile', 'editorial-showcase', '--taste', 'retro-taste.json', '--out', 'score-retro-taste.json');
  const retroAllowed = Object.fromEntries(f.readJson('score-retro-taste.json').items.map((x) => [x.id, x]));
  assert.equal(retroAllowed['full-dither-slop'].lofiCamouflageFlag, false);
});
