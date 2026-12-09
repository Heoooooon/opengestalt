import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(import.meta.dirname, '..');
const CLI = path.join(REPO, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function makeFixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-focus-qa-'));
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
  };
}

test('auto-rubric and validate-spec inject focus-ring UX contracts, critic guards, and builder handoff guidance', (t) => {
  const f = makeFixture(t);
  f.run(
    '--auto-rubric',
    '--prompt',
    'A React hardware lighting dimmer console with a rotary SVG dial',
    '--format',
    'react',
    '--out',
    'rubric.json',
    '--merge-scope',
    'rl-config.json'
  );
  const rubric = f.readJson('rubric.json');
  assert.ok(
    rubric.uxContract.some((line) => /focus-visible/i.test(line) && /<svg>/i.test(line)),
    'uxContract should include SVG/custom-control focus-ring hygiene'
  );
  assert.ok(
    rubric.promptSpecificTraps.some((line) => /FOCUS-RING QA GUARD/i.test(line)),
    'promptSpecificTraps should include FOCUS-RING QA GUARD'
  );
  assert.ok(
    /FOCUS-RING QA GUARD/i.test(rubric.criticPromptBlock),
    'criticPromptBlock should embed FOCUS-RING QA GUARD'
  );
  assert.ok(
    /outline-none/i.test(rubric.builderFocusPromptBlock || '') && /:focus-visible/i.test(rubric.builderFocusPromptBlock || ''),
    'rubric should provide builderFocusPromptBlock for Stage 1 builders'
  );

  f.writeJson('specs/dial-a.spec.json', {
    id: 'dial-a',
    channel: 'CH-3',
    topology: 'hardware-instrument',
    worldview: 'Studio rotary dimmer console with luminous radial arc and recessed matte bezel',
    typographySystem: { display: 'Space Grotesk', body: 'Inter' },
    colorTokens: { bg: '#111317', ink: '#f4f4f5', muted: '#9ca3af', accent: '#f59e0b' },
    whitespaceTargetPct: 45,
    copyDeck: {
      headline: 'Warm Dimmer Console',
      subhead: 'Precision rotary brightness dial with smooth tactile response.',
      primaryCta: 'Preset Scene',
      sections: ['Rotary Dimmer', 'Scene Memory'],
    },
    assetManifest: [],
    responsivePlan: 'Single centered dial stack below 640px',
  });

  f.run('--validate-spec', 'specs', '--scope', 'rl-config.json', '--out', 'spec-report.json');
  const specReport = f.readJson('spec-report.json');
  assert.equal(specReport.valid, true);
  assert.ok(
    /Focus-Ring/i.test(specReport.builderFocusPromptBlock || ''),
    'spec-report should expose builderFocusPromptBlock'
  );
});

test('check-code catches focusable <svg> outline bugs and blanket outline:none while passing clean fixed components', (t) => {
  const f = makeFixture(t);

  // 1. Exact rotary-dial React/Tailwind bug (including JSX arrow function containing ">" inside opening tag)
  f.writeText(
    'variants/buggy-dial.tsx',
    `export function RotaryDial({ value, onChange }: { value: number; onChange: (v: number) => void }) {
      return (
        <svg
          role="slider"
          aria-label="Brightness"
          tabIndex={0}
          onPointerDown={(e) => onChange(value)}
          className="w-64 h-64 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-full"
          viewBox="0 0 240 240"
        >
          <circle cx="120" cy="120" r="88" fill="#18181b" />
          <text x="20" y="206">0%</text>
          <text x="192" y="206">100%</text>
        </svg>
      );
    }`
  );

  // 2. Focusable HTML <svg tabindex="0"> relying on UA outline (no outline: none on <svg>)
  f.writeText(
    'variants/ua-svg.html',
    `<!doctype html><html><body>
      <svg role="slider" tabindex="0" width="200" height="200"><circle cx="100" cy="100" r="80" /></svg>
    </body></html>`
  );

  // 3. Blanket outline: none / outline-none without any :focus-visible cue
  f.writeText(
    'variants/stripped-outline.html',
    `<!doctype html><html><head><style>
      button { padding: 10px 16px; outline: none; }
      button:focus { outline: none; }
    </style></head><body><button>Apply</button></body></html>`
  );

  // 4. Tailwind outline-none + focus-visible:outline-none ONLY (still strips keyboard focus!)
  f.writeText(
    'variants/stripped-tw.tsx',
    `export function BadBtn() { return <button className="outline-none focus-visible:outline-none">Save</button>; }`
  );

  // 5. Fixed React/Tailwind rotary dial: outline-none on <svg> + group-focus-visible indicator on thumb
  f.writeText(
    'variants/fixed-dial.tsx',
    `export function RotaryDialFixed({ value, onChange }: { value: number; onChange: (v: number) => void }) {
      return (
        <svg
          role="slider"
          aria-label="Brightness"
          tabIndex={0}
          onPointerDown={(e) => onChange(value)}
          className="w-64 h-64 outline-none group"
          viewBox="0 0 240 240"
        >
          <circle cx="120" cy="120" r="88" fill="#18181b" />
          <circle cx="120" cy="40" r="14" className="opacity-0 group-focus-visible:opacity-100 stroke-sky-400" fill="none" strokeWidth="2.5" />
          <circle cx="120" cy="40" r="10" fill="#ffffff" />
          <text x="20" y="206">0%</text>
          <text x="192" y="206">100%</text>
        </svg>
      );
    }`
  );

  // 6. Fixed HTML/CSS rotary dial: outline: none on <svg> + :focus-visible scoped to inner .thumb-ring
  f.writeText(
    'variants/fixed-dial.html',
    `<!doctype html><html><head><style>
      svg[role="slider"] { outline: none; }
      svg[role="slider"] .thumb-ring { opacity: 0; }
      svg[role="slider"]:focus-visible .thumb-ring { opacity: 1; }
    </style></head><body>
      <svg role="slider" tabindex="0" width="240" height="240" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="88" fill="#18181b" />
        <circle class="thumb-ring" cx="120" cy="40" r="15" fill="none" stroke="#38bdf8" stroke-width="2.5" />
        <circle cx="120" cy="40" r="10" fill="#ffffff" />
      </svg>
    </body></html>`
  );

  // 7. Explicit override works
  f.writeText(
    'variants/overridden.html',
    `<!doctype html><html><body>
      <!-- gestalt-override: focusable-svg-outline -->
      <svg role="slider" tabindex="0" width="200" height="200"><circle cx="100" cy="100" r="80" /></svg>
    </body></html>`
  );

  const outBuggyTsx = f.run('--check-code', 'variants/buggy-dial.tsx');
  assert.match(outBuggyTsx, /\[focusable-svg-outline\]/);

  const outUaSvg = f.run('--check-code', 'variants/ua-svg.html');
  assert.match(outUaSvg, /\[focusable-svg-outline\]/);

  const outStrippedHtml = f.run('--check-code', 'variants/stripped-outline.html');
  assert.match(outStrippedHtml, /\[outline-none-without-focus-visible\]/);

  const outStrippedTw = f.run('--check-code', 'variants/stripped-tw.tsx');
  assert.match(outStrippedTw, /\[outline-none-without-focus-visible\]/);

  const outFixedTsx = f.run('--check-code', 'variants/fixed-dial.tsx');
  assert.match(outFixedTsx, /\(0 reflex warning\(s\)\)/);

  const outFixedHtml = f.run('--check-code', 'variants/fixed-dial.html');
  assert.match(outFixedHtml, /\(0 reflex warning\(s\)\)/);

  const outOverride = f.run('--check-code', 'variants/overridden.html');
  assert.match(outOverride, /\[focusable-svg-outline\] explicitly overridden/);
  assert.match(outOverride, /\(0 reflex warning\(s\)\)/);
});

test('audit-dom catches pointer-focus-ring-leak, 0%/100% SVG focus-ring-collision, overflow clipping, and missing keyboard cue — and passes cleanly when fixed', (t) => {
  const f = makeFixture(t);

  // 1. Buggy rotary dial SVG reproducing pointer UA outline leak + circular ring cutting through 0%/100% labels
  f.writeText(
    'variants/dial-buggy.html',
    `<!doctype html><html><head><style>
      body { margin: 0; padding: 48px; background: #111317; color: #f4f4f5; font-family: Georgia, serif; }
      h1 { font-size: 42px; margin: 0 0 12px; }
      p { font-size: 16px; color: #d4d4d8; margin: 0 0 28px; }
      .dial-bad {
        display: block;
        width: 240px;
        height: 240px;
        border-radius: 9999px;
      }
      .dial-bad:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 4px;
      }
    </style></head><body>
      <main>
        <h1>Studio Dimmer</h1>
        <p>Drag or use arrow keys to adjust lamp brightness.</p>
        <svg id="light-dial" class="dial-bad" role="slider" aria-label="Lamp brightness" aria-valuenow="50" tabindex="0" width="240" height="240" viewBox="0 0 240 240">
          <circle cx="120" cy="120" r="88" fill="#1e222a" stroke="#334155" stroke-width="6" />
          <circle cx="120" cy="40" r="10" fill="#f8fafc" />
          <text x="18" y="206" fill="#e2e8f0" font-size="16" font-family="sans-serif">0%</text>
          <text x="186" y="206" fill="#e2e8f0" font-size="16" font-family="sans-serif">100%</text>
        </svg>
      </main>
    </body></html>`
  );

  // 2. Fixed rotary dial SVG: outline: none on <svg> + keyboard-only focus ring scoped to inner thumb/knob away from labels
  f.writeText(
    'variants/dial-fixed.html',
    `<!doctype html><html><head><style>
      body { margin: 0; padding: 48px; background: #111317; color: #f4f4f5; font-family: Georgia, serif; }
      h1 { font-size: 42px; margin: 0 0 12px; }
      p { font-size: 16px; color: #d4d4d8; margin: 0 0 28px; }
      .dial-clean {
        display: block;
        width: 240px;
        height: 240px;
        outline: none;
      }
      .dial-clean .thumb-focus-ring {
        opacity: 0;
      }
      .dial-clean:focus-visible .thumb-focus-ring {
        opacity: 1;
      }
      .controls { margin-top: 28px; display: flex; gap: 16px; align-items: center; }
      .btn-clean {
        padding: 12px 20px;
        min-height: 44px;
        border: 1px solid #475569;
        border-radius: 8px;
        background: #1e293b;
        color: #f8fafc;
        font-size: 15px;
        outline: none;
      }
      .btn-clean:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
      }
      .note-input {
        padding: 10px 14px;
        min-height: 44px;
        border: 1px solid #475569;
        border-radius: 8px;
        background: #0f172a;
        color: #f8fafc;
        font-size: 15px;
      }
    </style></head><body>
      <main>
        <h1>Studio Dimmer</h1>
        <p>Drag or use arrow keys to adjust lamp brightness.</p>
        <svg id="light-dial-clean" class="dial-clean" role="slider" aria-label="Lamp brightness" aria-valuenow="50" tabindex="0" width="240" height="240" viewBox="0 0 240 240">
          <circle cx="120" cy="120" r="88" fill="#1e222a" stroke="#334155" stroke-width="6" />
          <circle class="thumb-focus-ring" cx="120" cy="40" r="16" fill="none" stroke="#38bdf8" stroke-width="2.5" />
          <circle cx="120" cy="40" r="10" fill="#f8fafc" />
          <text x="18" y="206" fill="#e2e8f0" font-size="16" font-family="sans-serif">0%</text>
          <text x="186" y="206" fill="#e2e8f0" font-size="16" font-family="sans-serif">100%</text>
        </svg>
        <div class="controls">
          <button type="button" class="btn-clean">Save Preset</button>
          <input type="text" class="note-input" aria-label="Scene label" value="Evening" />
        </div>
      </main>
    </body></html>`
  );

  // 3. Overflow-hidden clipped ring + stripped keyboard focus cue + bounded sampling check (>12 buttons + 1 SVG slider)
  const extraButtons = Array.from({ length: 16 }, (_, i) => `<button type="button" class="plain-btn">Item ${i + 1}</button>`).join('');
  f.writeText(
    'variants/clip-and-missing.html',
    `<!doctype html><html><head><style>
      body { margin: 0; padding: 32px; background: #ffffff; color: #111827; font-family: Georgia, serif; }
      h1 { font-size: 38px; margin: 0 0 16px; }
      .clip-box { display: inline-block; overflow: hidden; padding: 0; border-radius: 6px; margin-bottom: 16px; }
      .clipped-btn { padding: 12px 20px; border: 0; background: #1d4ed8; color: #ffffff; font-size: 15px; outline: none; }
      .clipped-btn:focus-visible { outline: 3px solid #f59e0b; outline-offset: 6px; }
      .stripped-btn { padding: 12px 20px; border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a; font-size: 15px; outline: none; }
      .stripped-btn:focus, .stripped-btn:focus-visible { outline: none; box-shadow: none; }
      .plain-btn { padding: 10px 14px; margin: 4px; background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; }
      .list { display: flex; flex-wrap: wrap; max-width: 900px; }
    </style></head><body>
      <main>
        <h1>Focus Edge Cases</h1>
        <div class="clip-box"><button id="clipped-btn" type="button" class="clipped-btn">Clipped Action</button></div>
        <button id="stripped-btn" type="button" class="stripped-btn">No Focus Cue</button>
        <div class="list">${extraButtons}</div>
        <svg id="late-svg-slider" role="slider" aria-label="Late slider" tabindex="0" width="120" height="120" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="48" fill="#1e293b" />
        </svg>
      </main>
    </body></html>`
  );

  f.run('--audit-dom', 'variants', '--out', 'dom-audit.json');
  const audit = f.readJson('dom-audit.json');
  const byId = Object.fromEntries(audit.items.map((x) => [x.id, x]));

  // Verify buggy rotary dial catches BOTH pointer-focus-ring-leak AND focus-ring-collision on 0%/100%
  const buggy = byId['dial-buggy'];
  const buggyCodes = buggy.domIssues.map((i) => i.code);
  assert.equal(buggy.focusRingAudit.passed, false);
  assert.ok(buggyCodes.includes('pointer-focus-ring-leak'), `expected pointer-focus-ring-leak, got ${buggyCodes}`);
  assert.ok(buggyCodes.includes('focus-ring-collision'), `expected focus-ring-collision, got ${buggyCodes}`);
  assert.ok(
    buggy.focusRingAudit.pointerFocusRingLeaks.some((x) => x.tag === 'svg' && x.role === 'slider'),
    'pointer leak should identify the focusable SVG slider'
  );
  assert.ok(
    buggy.focusRingAudit.focusRingCollisions.some((c) => c.reason === 'text-overlap' && /^(?:0%|100%)$/.test(c.collidedText)),
    `expected collision with 0% or 100%, got ${JSON.stringify(buggy.focusRingAudit.focusRingCollisions)}`
  );
  assert.ok(buggy.sub.contrastA11y < 25, `expected contrastA11y penalty, got ${buggy.sub.contrastA11y}`);
  assert.ok(buggy.sub.layoutIntegrity < 25, `expected layoutIntegrity penalty, got ${buggy.sub.layoutIntegrity}`);

  // Verify fixed rotary dial + clean button + text input pass with ZERO focus issues
  const fixed = byId['dial-fixed'];
  const fixedCodes = fixed.domIssues.map((i) => i.code);
  assert.equal(fixed.focusRingAudit.passed, true, `expected fixed dial to pass, got ${JSON.stringify(fixed.focusRingAudit)}`);
  assert.equal(fixed.focusRingAudit.pointerFocusRingLeaks.length, 0);
  assert.equal(fixed.focusRingAudit.focusRingCollisions.length, 0);
  assert.equal(fixed.focusRingAudit.missingKeyboardFocusCues.length, 0);
  assert.ok(fixed.focusRingAudit.sampledCount >= 3);
  assert.ok(!fixedCodes.includes('pointer-focus-ring-leak'));
  assert.ok(!fixedCodes.includes('focus-ring-collision'));
  assert.ok(!fixedCodes.includes('missing-keyboard-focus-cue'));
  assert.equal(fixed.sub.contrastA11y, 25);
  assert.equal(fixed.sub.layoutIntegrity, 25);
  assert.ok(fixed.rDomCraft > buggy.rDomCraft, `fixed R_dom (${fixed.rDomCraft}) should beat buggy (${buggy.rDomCraft})`);

  // Verify overflow:hidden clipping, missing keyboard focus cue, and bounded <= 12 sampling with SVG priority
  const edge = byId['clip-and-missing'];
  const edgeCodes = edge.domIssues.map((i) => i.code);
  assert.ok(edge.focusRingAudit.sampledCount <= 12, `sampledCount should be <= 12, got ${edge.focusRingAudit.sampledCount}`);
  assert.ok(edgeCodes.includes('focus-ring-collision'), `expected overflow-hidden focus-ring-collision, got ${edgeCodes}`);
  assert.ok(
    edge.focusRingAudit.focusRingCollisions.some((c) => c.reason === 'overflow-hidden-clip'),
    `expected overflow-hidden-clip collision, got ${JSON.stringify(edge.focusRingAudit.focusRingCollisions)}`
  );
  assert.ok(edgeCodes.includes('missing-keyboard-focus-cue'), `expected missing-keyboard-focus-cue, got ${edgeCodes}`);
  assert.ok(
    edge.focusRingAudit.missingKeyboardFocusCues.some((m) => m.selector.includes('stripped-btn')),
    `expected stripped-btn missing cue, got ${JSON.stringify(edge.focusRingAudit.missingKeyboardFocusCues)}`
  );
  assert.ok(
    edge.focusRingAudit.pointerFocusRingLeaks.some((l) => l.selector.includes('late-svg-slider')),
    'bounded sampler must prioritize focusable SVG slider even after 16 buttons'
  );
});
