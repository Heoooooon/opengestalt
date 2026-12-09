import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const REPO = path.resolve(import.meta.dirname, '..');
const CLI = path.join(REPO, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function makeFixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-loading-qa-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    writeText: (rel, content) => {
      const abs = path.join(cwd, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
      return abs;
    },
    writeJson: (rel, data) => {
      const abs = path.join(cwd, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, JSON.stringify(data, null, 2), 'utf8');
      return abs;
    },
    readJson: (rel) => JSON.parse(fs.readFileSync(path.join(cwd, rel), 'utf8')),
    run: (...args) =>
      execFileSync(process.execPath, [CLI, ...args], {
        cwd,
        encoding: 'utf8',
        stdio: 'pipe',
        timeout: 90000,
      }),
    runAsync: async (...args) => {
      const { stdout } = await execFileAsync(process.execPath, [CLI, ...args], {
        cwd,
        encoding: 'utf8',
        timeout: 90000,
      });
      return stdout;
    },
  };
}

test('auto-rubric, validate-spec, and taste-canvas emit loading/skeleton QA contracts and builder handoff guidance', (t) => {
  const f = makeFixture(t);
  f.run(
    '--auto-rubric',
    '--prompt',
    'A React studio telemetry console and device dashboard with live /api/devices data',
    '--format',
    'react',
    '--out',
    'rubric.json',
    '--merge-scope',
    'rl-config.json'
  );
  const rubric = f.readJson('rubric.json');
  assert.ok(
    rubric.uxContract.some((line) => /skeleton/i.test(line) && /CLS\s*<=\s*0\.10/i.test(line)),
    'uxContract should include loading & skeleton reload discipline'
  );
  assert.ok(
    rubric.promptSpecificTraps.some((line) => /LOADING \/ SKELETON \/ RELOAD QA GUARD/i.test(line)),
    'promptSpecificTraps should include LOADING / SKELETON / RELOAD QA GUARD'
  );
  assert.ok(
    /LOADING \/ SKELETON \/ RELOAD QA GUARD/i.test(rubric.criticPromptBlock),
    'criticPromptBlock should embed LOADING / SKELETON / RELOAD QA GUARD'
  );
  assert.ok(
    /CLS/i.test(rubric.builderLoadingPromptBlock || '') &&
      /prefers-reduced-motion/i.test(rubric.builderLoadingPromptBlock || ''),
    'rubric should emit builderLoadingPromptBlock for Stage 1 builders'
  );

  f.writeText(
    'taste-canvas/index.html',
    `<!doctype html>
<!--
Feels: Calm dark console with hairline borders and tabular readouts.
Rules:
- Keep 16px card gaps and 12px border radii.
- Reserve 3-column grid cadence across reload and loaded states.
Swaps: Swap warm amber accent for domain telemetry cue.
Avoid: Harsh pure white skeleton flashes on dark slate chrome.
-->
<html><head><style>
:root {
  --taste-bg: #0f1115;
  --taste-surface: #171a21;
  --taste-ink: #f4f4f5;
  --taste-accent: #f59e0b;
}
</style></head><body>
  <template id="p1" data-name="Console Card" data-w="320" data-h="180"><div></div></template>
</body></html>`
  );

  const promptOut = f.run('--taste-canvas', 'taste-canvas/index.html', '--format', 'prompt');
  assert.match(promptOut, /Loading & Skeleton Hygiene:/i);
  assert.match(promptOut, /CLS <= 0\.10/i);
  assert.match(promptOut, /prefers-reduced-motion/i);

  f.writeJson('specs/console-a.spec.json', {
    id: 'console-a',
    channel: 'CH-3',
    topology: 'hardware-instrument',
    worldview: 'Studio telemetry console with dark matte cards and matched skeleton framing',
    typographySystem: { display: 'Space Grotesk', body: 'Inter' },
    colorTokens: { bg: '#0f1115', ink: '#f4f4f5', muted: '#9ca3af', accent: '#f59e0b' },
    whitespaceTargetPct: 42,
    copyDeck: {
      headline: 'Studio Telemetry Console',
      subhead: 'Live device health, rotary dimmer output, and thermal curves.',
      primaryCta: 'Calibrate',
      sections: ['Primary Dial', 'Device Health', 'Thermal Curve'],
    },
    assetManifest: [],
    responsivePlan: 'Single column stack below 640px preserving 3-card skeleton height',
  });

  f.run(
    '--validate-spec',
    'specs',
    '--scope',
    'rl-config.json',
    '--taste-canvas',
    'taste-canvas/index.html',
    '--out',
    'spec-report.json'
  );
  const specReport = f.readJson('spec-report.json');
  assert.equal(specReport.valid, true);
  assert.ok(
    /Loading, Skeleton & Reload QA/i.test(specReport.builderLoadingPromptBlock || ''),
    'spec-report should expose builderLoadingPromptBlock'
  );
  assert.ok(Array.isArray(specReport.builderHandoff) && specReport.builderHandoff.length === 1);
  assert.ok(
    /Loading, Skeleton & Reload QA/i.test(specReport.builderHandoff[0].loadingSkeletonPromptBlock || ''),
    'builderHandoff entry should include loadingSkeletonPromptBlock'
  );
  assert.match(specReport.tasteCanvas.builderPromptBlock, /Loading & Skeleton Hygiene:/i);
});

test('check-code catches loading-blank-return, skeleton-layout-mismatch, and skeleton-missing-reduced-motion while passing clean components and overrides', (t) => {
  const f = makeFixture(t);

  // 1. Blank null return during initial fetch
  f.writeText(
    'variants/blank-null.tsx',
    `import { useEffect, useState } from 'react';
    export function DevicesPanel() {
      const [loading, setLoading] = useState(true);
      const [items, setItems] = useState([]);
      useEffect(() => {
        fetch('/api/devices').then((r) => r.json()).then((d) => { setItems(d); setLoading(false); });
      }, []);
      if (loading) return null;
      return <main>{items.length}</main>;
    }`
  );

  // 2. Bare unstyled "Loading..." return during fetch
  f.writeText(
    'variants/bare-loading-text.tsx',
    `import { useEffect, useState } from 'react';
    export function DevicesBare() {
      const [isLoading, setIsLoading] = useState(true);
      useEffect(() => { fetch('/api/devices').then(() => setIsLoading(false)); }, []);
      return isLoading ? <div>Loading...</div> : <main><section>Ready</section></main>;
    }`
  );

  // 3. Empty fragment return during fetch
  f.writeText(
    'variants/empty-frag.tsx',
    `import { useEffect, useState } from 'react';
    export function EmptyFrag() {
      const [loading, setLoading] = useState(true);
      useEffect(() => { fetch('/v1/status').then(() => setLoading(false)); }, []);
      if (loading) { return <></>; }
      return <main><h1>Status</h1></main>;
    }`
  );

  // 4. Static skeleton card count mismatch (4 skeleton cards vs 3 loaded cards)
  f.writeText(
    'variants/mismatch-count.tsx',
    `import { useEffect, useState } from 'react';
    export function RailMismatch() {
      const [loading, setLoading] = useState(true);
      useEffect(() => { fetch('/api/metrics').then(() => setLoading(false)); }, []);
      return (
        <aside className="space-y-4">
          {loading ? (
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton-card h-36 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <article className="card h-36">Power</article>
              <article className="card h-36">Thermal</article>
              <article className="card h-36">Latency</article>
            </div>
          )}
        </aside>
      );
    }`
  );

  // 5. Grid column mismatch (grid-cols-4 skeleton vs grid-cols-3 loaded)
  f.writeText(
    'variants/mismatch-cols.tsx',
    `import { useEffect, useState } from 'react';
    export function ColMismatch({ items }: { items: Array<{ id: string; name: string }> }) {
      const [loading, setLoading] = useState(true);
      useEffect(() => { fetch('/api/items').then(() => setLoading(false)); }, []);
      if (loading) {
        return (
          <div className="grid grid-cols-4 gap-4">
            <div className="skeleton-card h-32 animate-pulse" />
          </div>
        );
      }
      return (
        <div className="grid grid-cols-3 gap-4">
          {items.map((x) => <article key={x.id} className="card h-32">{x.name}</article>)}
        </div>
      );
    }`
  );

  // 6. Custom @keyframes shimmer missing prefers-reduced-motion
  f.writeText(
    'variants/no-reduced-motion.html',
    `<!doctype html><html><head><style>
      @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      .skeleton-card { background: linear-gradient(90deg, #1e2430 25%, #2a3140 50%, #1e2430 75%); animation: shimmer 1.4s infinite; }
    </style></head><body><main><div class="skeleton-card"></div></main></body></html>`
  );

  // 7. Clean dynamic component (skeleton + dynamic .map() — must NOT false-positive!)
  f.writeText(
    'variants/clean-dynamic.tsx',
    `import { useEffect, useState } from 'react';
    export function CleanDynamic() {
      const [loading, setLoading] = useState(true);
      const [items, setItems] = useState<Array<{ id: string; label: string }>>([]);
      useEffect(() => {
        fetch('/api/devices').then((r) => r.json()).then((d) => { setItems(d); setLoading(false); });
      }, []);
      return (
        <main className="grid grid-cols-3 gap-4">
          {loading ? (
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton-card h-40 rounded-xl animate-pulse motion-reduce:animate-none" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {items.map((item) => (
                <article key={item.id} className="card h-40 rounded-xl">{item.label}</article>
              ))}
            </div>
          )}
        </main>
      );
    }`
  );

  // 8. Clean static matched 3-card skeleton + 3-card loaded + prefers-reduced-motion HTML
  f.writeText(
    'variants/clean-matched.html',
    `<!doctype html><html><head><style>
      @keyframes skeletonShimmer { 0% { opacity: 0.45; } 50% { opacity: 0.8; } 100% { opacity: 0.45; } }
      .skeleton-card { animation: skeletonShimmer 1.4s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .skeleton-card { animation: none; }
      }
    </style></head><body><main><div class="skeleton-card"></div></main></body></html>`
  );

  // 9. Clean matched 3-card TSX
  f.writeText(
    'variants/clean-matched.tsx',
    `import { useEffect, useState } from 'react';
    export function CleanMatched() {
      const [loading, setLoading] = useState(true);
      useEffect(() => { fetch('/api/summary').then(() => setLoading(false)); }, []);
      return loading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton-card h-36 animate-pulse motion-reduce:animate-none" />)}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          <article className="card h-36">A</article>
          <article className="card h-36">B</article>
          <article className="card h-36">C</article>
        </div>
      );
    }`
  );

  // 10. Explicit override support
  f.writeText(
    'variants/overridden-loading.html',
    `<!doctype html><html><head><style>
      /* gestalt-override: skeleton-missing-reduced-motion */
      @keyframes shimmer { 0% { opacity: 0.4; } 100% { opacity: 0.9; } }
      .skeleton-card { animation: shimmer 1.2s infinite; }
    </style></head><body><main><div class="skeleton-card"></div></main></body></html>`
  );

  assert.match(f.run('--check-code', 'variants/blank-null.tsx'), /\[loading-blank-return\]/);
  assert.match(f.run('--check-code', 'variants/bare-loading-text.tsx'), /\[loading-blank-return\]/);
  assert.match(f.run('--check-code', 'variants/empty-frag.tsx'), /\[loading-blank-return\]/);
  assert.match(f.run('--check-code', 'variants/mismatch-count.tsx'), /\[skeleton-layout-mismatch\]/);
  assert.match(f.run('--check-code', 'variants/mismatch-cols.tsx'), /\[skeleton-layout-mismatch\]/);
  assert.match(f.run('--check-code', 'variants/no-reduced-motion.html'), /\[skeleton-missing-reduced-motion\]/);

  assert.match(f.run('--check-code', 'variants/clean-dynamic.tsx'), /\(0 reflex warning\(s\)\)/);
  assert.match(f.run('--check-code', 'variants/clean-matched.html'), /\(0 reflex warning\(s\)\)/);
  assert.match(f.run('--check-code', 'variants/clean-matched.tsx'), /\(0 reflex warning\(s\)\)/);

  const outOverride = f.run('--check-code', 'variants/overridden-loading.html');
  assert.match(outOverride, /\[skeleton-missing-reduced-motion\] explicitly overridden/);
  assert.match(outOverride, /\(0 reflex warning\(s\)\)/);
});

test('audit-dom runs throttled-API CDP reload QA catching mismatched skeletons, premature error flashes, layout shift, and blank flashes while passing matched skeletons and static pages', async (t) => {
  const f = makeFixture(t);

  const failingHtml = `<!doctype html>
  <html lang="en"><head><meta charset="utf-8"><title>Failing Reload Fixture</title><style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #10131a; color: #f4f4f5; font-family: Georgia, serif; }
    h1 { font-size: 36px; margin: 0 0 12px; }
    .status-banner { padding: 12px 16px; border-radius: 8px; background: #3f1d24; color: #fecdd3; margin-bottom: 16px; font-family: sans-serif; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .skeleton-card { height: 220px; border-radius: 12px; background: #1e2430; border: 1px solid #334155; }
    .card { height: 150px; border-radius: 12px; background: #171c26; border: 1px solid #334155; padding: 18px; }
    .card h2 { margin: 0 0 8px; font-size: 18px; }
    .card p { margin: 0; color: #cbd5e1; font-size: 14px; }
    footer { margin-top: 24px; padding: 16px; border-top: 1px solid #334155; color: #cbd5e1; font-size: 14px; }
  </style></head><body>
    <header><h1>Studio Console</h1></header>
    <main id="app">
      <div class="status-banner" id="banner">Offline — 0 configured devices</div>
      <div class="grid" id="grid">
        <div class="skeleton-card" data-skeleton-card="true"></div>
        <div class="skeleton-card" data-skeleton-card="true"></div>
        <div class="skeleton-card" data-skeleton-card="true"></div>
        <div class="skeleton-card" data-skeleton-card="true"></div>
      </div>
    </main>
    <footer>Telemetry footer band that shifts upward when skeleton collapses.</footer>
    <script>
      fetch('/api/devices').then((r) => r.json()).then((data) => {
        const banner = document.getElementById('banner');
        if (banner) banner.remove();
        const grid = document.getElementById('grid');
        grid.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
        grid.innerHTML = data.devices.map((d) =>
          '<article class="card"><h2>' + d.name + '</h2><p>' + d.metric + '</p></article>'
        ).join('');
      });
    </script>
  </body></html>`;

  const blankHtml = `<!doctype html>
  <html lang="en"><head><meta charset="utf-8"><title>Blank Flash Fixture</title><style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #10131a; color: #f4f4f5; font-family: Georgia, serif; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .card { height: 220px; border-radius: 12px; background: #171c26; border: 1px solid #334155; padding: 18px; }
  </style></head><body>
    <main id="app"></main>
    <script>
      fetch('/api/devices').then((r) => r.json()).then((data) => {
        document.getElementById('app').innerHTML =
          '<h1>Loaded Console</h1><div class="grid">' +
          data.devices.map((d) => '<article class="card"><h2>' + d.name + '</h2><p>' + d.metric + '</p></article>').join('') +
          '</div>';
      });
    </script>
  </body></html>`;

  const passingHtml = `<!doctype html>
  <html lang="en"><head><meta charset="utf-8"><title>Passing Reload Fixture</title><style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #10131a; color: #f4f4f5; font-family: Georgia, serif; }
    h1 { font-size: 36px; margin: 0 0 16px; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .skeleton-card, .card { height: 180px; border-radius: 12px; background: #171c26; border: 1px solid #334155; padding: 18px; }
    .skeleton-line { height: 16px; width: 62%; border-radius: 6px; background: #263042; margin-bottom: 12px; animation: gentlePulse 1.4s ease-in-out infinite; }
    .skeleton-line.short { width: 40%; }
    @keyframes gentlePulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 0.85; } }
    @media (prefers-reduced-motion: reduce) { .skeleton-line { animation: none; } }
    .card h2 { margin: 0 0 8px; font-size: 18px; color: #f8fafc; }
    .card p { margin: 0; color: #cbd5e1; font-size: 14px; }
    footer { margin-top: 24px; padding: 16px; border-top: 1px solid #334155; color: #cbd5e1; font-size: 14px; }
  </style></head><body>
    <header><h1>Studio Console</h1></header>
    <main id="app">
      <div class="grid" id="grid">
        <div class="skeleton-card" data-skeleton-card="true"><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>
        <div class="skeleton-card" data-skeleton-card="true"><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>
        <div class="skeleton-card" data-skeleton-card="true"><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>
      </div>
    </main>
    <footer>Steady footer with zero layout shift across reload.</footer>
    <script>
      fetch('/api/devices').then((r) => r.json()).then((data) => {
        const grid = document.getElementById('grid');
        grid.innerHTML = data.devices.map((d) =>
          '<article class="card"><h2>' + d.name + '</h2><p>' + d.metric + '</p></article>'
        ).join('');
      });
    </script>
  </body></html>`;

  const staticNoApiHtml = `<!doctype html>
  <html lang="en"><head><meta charset="utf-8"><title>Static Page</title><style>
    body { margin: 0; padding: 32px; background: #ffffff; color: #111827; font-family: Georgia, serif; }
    h1 { font-size: 36px; margin: 0 0 12px; }
  </style></head><body>
    <main><h1>Static Page</h1><p>Zero API requests here.</p></main>
  </body></html>`;

  // Also include a local static HTML file to confirm zero-fetch static files report tested:false cleanly
  f.writeText('variants/local-static.html', staticNoApiHtml);

  const server = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    if (u === '/api/devices') {
      setTimeout(() => {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(
          JSON.stringify({
            devices: [
              { id: 'd1', name: 'Key Light', metric: '78% · 3200K' },
              { id: 'd2', name: 'Fill Lamp', metric: '42% · 4100K' },
              { id: 'd3', name: 'Rim Strip', metric: '65% · 5600K' },
            ],
          })
        );
      }, 60);
      return;
    }
    if (u === '/failing') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(failingHtml);
      return;
    }
    if (u === '/blank') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(blankHtml);
      return;
    }
    if (u === '/passing') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(passingHtml);
      return;
    }
    if (u === '/static-no-api') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(staticNoApiHtml);
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const port = server.address().port;
  t.after(() => {
    try { server.closeAllConnections?.(); server.close(); } catch {}
  });

  const base = `http://127.0.0.1:${port}`;
  await f.runAsync(
    '--audit-dom',
    'variants',
    '--urls',
    `${base}/failing`,
    `${base}/blank`,
    `${base}/passing`,
    `${base}/static-no-api`,
    '--out',
    'dom-audit.json'
  );

  const audit = f.readJson('dom-audit.json');
  const findByRel = (needle) => audit.items.find((it) => String(it.rel || '').includes(needle));

  // 1. Failing fixture: 4-card mismatched skeleton -> 3-card loaded + premature offline flash + CLS layout shift
  const failing = findByRel('/failing');
  assert.ok(failing, 'expected /failing item in dom-audit.json');
  const failingCodes = failing.domIssues.map((i) => i.code);
  assert.equal(failing.loadingAudit.tested, true);
  assert.ok(failing.loadingAudit.interceptedApiCount >= 1);
  assert.equal(failing.loadingAudit.passed, false);
  assert.equal(failing.loadingAudit.loadingCardCount, 4, `expected 4 loading cards, got ${JSON.stringify(failing.loadingAudit)}`);
  assert.equal(failing.loadingAudit.loadedCardCount, 3, `expected 3 loaded cards, got ${JSON.stringify(failing.loadingAudit)}`);
  assert.equal(failing.loadingAudit.prematureErrorFlash, true, `expected prematureErrorFlash=true, got ${JSON.stringify(failing.loadingAudit)}`);
  assert.ok(failing.loadingAudit.clsScore > 0.1, `expected CLS > 0.10, got ${failing.loadingAudit.clsScore}`);
  assert.ok(failingCodes.includes('loading-skeleton-mismatch'), `expected loading-skeleton-mismatch, got ${failingCodes}`);
  assert.ok(failingCodes.includes('loading-premature-error-flash'), `expected loading-premature-error-flash, got ${failingCodes}`);
  assert.ok(failingCodes.includes('loading-layout-shift'), `expected loading-layout-shift, got ${failingCodes}`);
  assert.equal(failing.metrics.loadingClsScore, failing.loadingAudit.clsScore);
  assert.ok(failing.metrics.loadingIssueCount >= 3);
  assert.ok(failing.sub.layoutIntegrity < 25, `expected layoutIntegrity penalty, got ${failing.sub.layoutIntegrity}`);
  assert.ok(failing.sub.copyDiscipline < 15, `expected copyDiscipline penalty, got ${failing.sub.copyDiscipline}`);

  // 2. Blank flash fixture
  const blank = findByRel('/blank');
  assert.ok(blank, 'expected /blank item in dom-audit.json');
  const blankCodes = blank.domIssues.map((i) => i.code);
  assert.equal(blank.loadingAudit.tested, true);
  assert.equal(blank.loadingAudit.blankFlashDetected, true, `expected blankFlashDetected=true, got ${JSON.stringify(blank.loadingAudit)}`);
  assert.equal(blank.loadingAudit.passed, false);
  assert.ok(blankCodes.includes('loading-blank-flash'), `expected loading-blank-flash, got ${blankCodes}`);

  // 3. Passing fixture: geometry-matched 3-card skeleton, CLS <= 0.05, zero premature error flash
  const passing = findByRel('/passing');
  assert.ok(passing, 'expected /passing item in dom-audit.json');
  const passingCodes = passing.domIssues.map((i) => i.code);
  assert.equal(passing.loadingAudit.tested, true);
  assert.ok(passing.loadingAudit.interceptedApiCount >= 1);
  assert.equal(passing.loadingAudit.loadingCardCount, 3, `expected 3 loading cards, got ${JSON.stringify(passing.loadingAudit)}`);
  assert.equal(passing.loadingAudit.loadedCardCount, 3, `expected 3 loaded cards, got ${JSON.stringify(passing.loadingAudit)}`);
  assert.equal(passing.loadingAudit.blankFlashDetected, false);
  assert.equal(passing.loadingAudit.prematureErrorFlash, false);
  assert.ok(passing.loadingAudit.clsScore <= 0.05, `expected CLS <= 0.05, got ${passing.loadingAudit.clsScore}`);
  assert.equal(passing.loadingAudit.passed, true, `expected passing loadingAudit, got ${JSON.stringify(passing.loadingAudit)}`);
  assert.equal(passing.loadingAudit.issues.length, 0);
  assert.equal(passing.metrics.loadingIssueCount, 0);
  assert.ok(!passingCodes.some((c) => c.startsWith('loading-')), `expected zero loading-* issues, got ${passingCodes}`);
  assert.ok(passing.rDomCraft > failing.rDomCraft, `passing R_dom (${passing.rDomCraft}) should beat failing (${failing.rDomCraft})`);

  // 4. Live URL with zero API requests + static local HTML file both report tested:false cleanly
  const staticUrl = findByRel('/static-no-api');
  assert.ok(staticUrl, 'expected /static-no-api item in dom-audit.json');
  assert.equal(staticUrl.loadingAudit.tested, false);
  assert.equal(staticUrl.loadingAudit.reason, 'no-api-requests');
  assert.equal(staticUrl.loadingAudit.passed, true);

  const localStatic = findByRel('local-static.html');
  assert.ok(localStatic, 'expected local-static.html item in dom-audit.json');
  assert.equal(localStatic.loadingAudit.tested, false);
  assert.equal(localStatic.loadingAudit.reason, 'no-api-requests');
  assert.equal(localStatic.loadingAudit.passed, true);
});
