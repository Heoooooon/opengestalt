import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { encodePng } from '../skills/gestalt-send/scripts/lib/png-utils.mjs';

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

function makeIconPng(size, { bg, fg, shape = 'circle', accent = null }) {
  const rgba = new Uint8Array(size * size * 4);
  paintRect(rgba, size, size, 0, 0, size, size, bg);
  if (shape === 'circle') {
    paintCircle(rgba, size, size, size * 0.5, size * 0.5, size * 0.30, fg);
    if (accent) paintCircle(rgba, size, size, size * 0.68, size * 0.32, size * 0.10, accent);
  } else if (shape === 'bars') {
    paintRect(rgba, size, size, size * 0.18, size * 0.58, size * 0.34, size * 0.82, fg);
    paintRect(rgba, size, size, size * 0.42, size * 0.36, size * 0.58, size * 0.82, fg);
    paintRect(rgba, size, size, size * 0.66, size * 0.18, size * 0.82, size * 0.82, accent || fg);
  } else if (shape === 'diagonal') {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.abs(x - y) < size * 0.14 && x > size * 0.16 && x < size * 0.84) {
          const off = (y * size + x) * 4;
          rgba[off] = fg[0]; rgba[off + 1] = fg[1]; rgba[off + 2] = fg[2]; rgba[off + 3] = 255;
        }
      }
    }
  }
  return encodePng(size, size, rgba);
}

function makeScreenPng(w, h, { bg, card, accent, layout = 'stacked' }) {
  const rgba = new Uint8Array(w * h * 4);
  paintRect(rgba, w, h, 0, 0, w, h, bg);
  if (layout === 'stacked') {
    paintRect(rgba, w, h, w * 0.08, h * 0.14, w * 0.92, h * 0.38, card);
    paintRect(rgba, w, h, w * 0.08, h * 0.44, w * 0.92, h * 0.68, card);
    paintRect(rgba, w, h, w * 0.12, h * 0.78, w * 0.88, h * 0.88, accent);
  } else if (layout === 'radial') {
    // Split radial dial + lower metrics strip
    paintCircle(rgba, w, h, w * 0.5, h * 0.36, w * 0.34, card);
    paintCircle(rgba, w, h, w * 0.5, h * 0.36, w * 0.16, accent);
    paintRect(rgba, w, h, w * 0.06, h * 0.68, w * 0.32, h * 0.88, card);
    paintRect(rgba, w, h, w * 0.37, h * 0.68, w * 0.63, h * 0.88, card);
    paintRect(rgba, w, h, w * 0.68, h * 0.68, w * 0.94, h * 0.88, card);
  } else {
    // Asymmetric editorial sidebar + tall right showcase + horizontal bar chart
    paintRect(rgba, w, h, w * 0.06, h * 0.12, w * 0.34, h * 0.56, accent);
    paintRect(rgba, w, h, w * 0.40, h * 0.12, w * 0.94, h * 0.32, card);
    paintRect(rgba, w, h, w * 0.40, h * 0.36, w * 0.94, h * 0.56, card);
    paintRect(rgba, w, h, w * 0.06, h * 0.64, w * 0.62, h * 0.72, card);
    paintRect(rgba, w, h, w * 0.06, h * 0.76, w * 0.86, h * 0.84, accent);
  }
  return encodePng(w, h, rgba);
}

test('--portfolio-guard blocks near-duplicate icons across a multi-app repo and respects --exclude', (t) => {
  const dir = makeTemp(t, 'gestalt-portfolio-icons-');
  const writeAsset = (rel, buf) => {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, buf);
    return full;
  };

  // Existing shipped apps
  writeAsset(
    'apps/baize-cards/Sources/Assets.xcassets/AppIcon.appiconset/Icon-1024.png',
    makeIconPng(256, { bg: [14, 46, 33, 255], fg: [242, 232, 206, 255], accent: [216, 169, 75, 255], shape: 'circle' })
  );
  writeAsset(
    'apps/tempo-bars/Sources/Assets.xcassets/AppIcon.appiconset/Icon-1024.png',
    makeIconPng(256, { bg: [245, 240, 230, 255], fg: [28, 34, 46, 255], accent: [217, 78, 31, 255], shape: 'bars' })
  );

  // Near-clone candidate of baize-cards
  const cloneIcon = writeAsset(
    'candidates/clone-icon.png',
    makeIconPng(256, { bg: [16, 48, 35, 255], fg: [240, 230, 204, 255], accent: [218, 171, 78, 255], shape: 'circle' })
  );
  // Distinct cobalt diagonal icon
  const distinctIcon = writeAsset(
    'candidates/distinct-icon.png',
    makeIconPng(256, { bg: [24, 58, 148, 255], fg: [255, 255, 255, 255], shape: 'diagonal' })
  );

  const blockRes = runCliRaw(
    dir,
    '--portfolio-guard',
    '--candidate', cloneIcon,
    '--portfolio', path.join(dir, 'apps'),
    '--strict'
  );
  assert.notEqual(blockRes.status, 0, '--strict must fail on near-duplicate icon');
  const blockRep = JSON.parse(blockRes.stdout);
  assert.equal(blockRep.kind, 'icon');
  assert.equal(blockRep.verdict, 'BLOCK');
  assert.equal(blockRep.portfolioUniqueSlugs, 2);
  assert.equal(blockRep.candidates[0].closestMatches[0].slug, 'baize-cards');
  assert.ok(blockRep.candidates[0].closestMatches[0].dHashDistance <= 6);
  assert.equal(blockRep.candidates[0].iconLegibility.pass, true);
  assert.ok(blockRep.candidates[0].recommendations.length >= 1);

  // Excluding baize-cards avoids self-collision
  const excludedRep = JSON.parse(runCli(
    dir,
    '--portfolio-guard',
    '--candidate', cloneIcon,
    '--portfolio', path.join(dir, 'apps'),
    '--exclude', 'baize-cards',
    '--strict'
  ));
  assert.equal(excludedRep.verdict, 'PASS');
  assert.equal(excludedRep.portfolioUniqueSlugs, 1);

  // Distinct candidate passes cleanly against full portfolio
  const passRep = JSON.parse(runCli(
    dir,
    '--portfolio-guard',
    '--candidate', distinctIcon,
    '--portfolio', path.join(dir, 'apps'),
    '--strict'
  ));
  assert.equal(passRep.verdict, 'PASS');
  assert.equal(passRep.pass, true);
});

test('--portfolio-guard flags low-contrast icons at 60x60 legibility check', (t) => {
  const dir = makeTemp(t, 'gestalt-icon-legibility-');
  const portDir = path.join(dir, 'portfolio');
  fs.mkdirSync(portDir, { recursive: true });
  fs.writeFileSync(
    path.join(portDir, 'other-icon.png'),
    makeIconPng(256, { bg: [245, 240, 230, 255], fg: [20, 25, 32, 255], shape: 'bars' })
  );
  const muddyPath = path.join(dir, 'muddy-icon.png');
  fs.writeFileSync(
    muddyPath,
    makeIconPng(256, { bg: [40, 44, 48, 255], fg: [52, 56, 62, 255], shape: 'circle' })
  );

  const rep = JSON.parse(runCli(dir, '--portfolio-guard', '--candidate', muddyPath, '--portfolio', portDir, '--kind', 'icon'));
  assert.equal(rep.candidates[0].iconLegibility.pass, false);
  assert.equal(rep.verdict, 'WARN');
  assert.match(rep.candidates[0].iconLegibility.warning, /60x60/i);
});

test('--portfolio-guard catches Guideline 4.3 screenshot template clones and scans candidate batches', (t) => {
  const dir = makeTemp(t, 'gestalt-portfolio-screens-');
  const writeAsset = (rel, buf) => {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, buf);
    return full;
  };

  writeAsset(
    'apps/ledger-one/marketing/screenshots/raw/en-US/01_home.png',
    makeScreenPng(240, 520, { bg: [18, 22, 30, 255], card: [34, 42, 56, 255], accent: [58, 178, 245, 255], layout: 'stacked' })
  );
  writeAsset(
    'apps/compass-two/marketing/screenshots/raw/en-US/01_home.png',
    makeScreenPng(240, 520, { bg: [248, 242, 232, 255], card: [255, 255, 255, 255], accent: [198, 74, 42, 255], layout: 'radial' })
  );

  // Batch directory with 1 full clone (BLOCK), 1 reskin sharing exact wireframe (WARN), and 1 fresh design (PASS)
  writeAsset(
    'batch/var-clone.png',
    makeScreenPng(240, 520, { bg: [20, 24, 32, 255], card: [36, 44, 58, 255], accent: [60, 180, 246, 255], layout: 'stacked' })
  );
  writeAsset(
    'batch/var-reskin.png',
    makeScreenPng(240, 520, { bg: [14, 52, 42, 255], card: [26, 78, 62, 255], accent: [242, 198, 72, 255], layout: 'radial' })
  );
  writeAsset(
    'batch/var-fresh.png',
    makeScreenPng(240, 520, { bg: [14, 52, 42, 255], card: [26, 78, 62, 255], accent: [242, 198, 72, 255], layout: 'asymmetric' })
  );

  const outJson = path.join(dir, 'guard.json');
  const res = runCliRaw(
    dir,
    '--portfolio-guard',
    '--candidate', path.join(dir, 'batch'),
    '--portfolio', path.join(dir, 'apps'),
    '--out', outJson,
    '--strict'
  );
  assert.notEqual(res.status, 0);
  const rep = JSON.parse(fs.readFileSync(outJson, 'utf8'));
  assert.equal(rep.kind, 'screenshot');
  assert.equal(rep.candidates.length, 3);
  const byName = Object.fromEntries(rep.candidates.map((c) => [c.name, c]));
  assert.equal(byName['var-clone.png'].verdict, 'BLOCK');
  assert.equal(byName['var-clone.png'].closestMatches[0].slug, 'ledger-one');
  assert.equal(byName['var-reskin.png'].verdict, 'WARN');
  assert.equal(byName['var-reskin.png'].closestMatches[0].slug, 'compass-two');
  assert.equal(byName['var-fresh.png'].verdict, 'PASS');
});
