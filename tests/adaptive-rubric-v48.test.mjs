import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = path.resolve(import.meta.dirname, '..');
const CLI = path.join(REPO, 'skills/gestalt-send/scripts/gestalt-rl.mjs');

function runCli(args, cwd = REPO) {
  return execFileSync('node', [CLI, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function runAutoRubric(prompt, extraArgs = []) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-v48-ar-'));
  try {
    const outPath = path.join(tmp, 'rubric.json');
    runCli(['--auto-rubric', '--prompt', prompt, ...extraArgs, '--out', outPath]);
    return JSON.parse(fs.readFileSync(outPath, 'utf8'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test('auto-rubric generalizes across unseen real-world domains with zero benchmark leakage', () => {
  const cases = [
    {
      name: 'fintech budgeting app',
      prompt: 'A fintech budgeting app for freelancers tracking quarterly taxes and invoices',
      platform: 'desktop-pro-tool',
      profile: 'product-ui',
      archetype: 'fintech-finance',
      tactile: false,
      chroma: false,
      richInst: false,
    },
    {
      name: 'healthcare patient portal',
      prompt: 'A healthcare patient portal for scheduling clinic visits and reviewing lab results',
      platform: 'desktop-pro-tool',
      profile: 'product-ui',
      archetype: 'healthcare-clinical',
      tactile: false,
      chroma: false,
      richInst: false,
    },
    {
      name: 'city transit map app',
      prompt: 'A city transit map app with live subway arrivals and transfer routing',
      platform: 'ios-liquid-glass',
      profile: 'product-ui',
      archetype: 'maps-transit-spatial',
      tactile: false,
      chroma: true,
      richInst: false,
    },
    {
      name: 'Android Material 3 habit tracker',
      prompt: 'An Android Material 3 habit tracker app with streak reminders',
      platform: 'android-material-3',
      profile: 'product-ui',
      archetype: 'consumer-mobile-utility',
      tactile: true,
      chroma: true,
      richInst: false,
    },
    {
      name: 'music production DAW plugin',
      prompt: 'A music production DAW synthesizer plugin for live modular performance',
      platform: 'instrument-console',
      profile: 'product-ui',
      archetype: 'creative-media-daw',
      tactile: true,
      chroma: true,
      richInst: true,
    },
    {
      name: 'browser chess game',
      prompt: 'A browser chess game with interactive move analysis and opening explorer',
      platform: 'desktop-pro-tool',
      profile: 'product-ui',
      archetype: 'gaming-entertainment',
      tactile: true,
      chroma: true,
      richInst: false,
    },
    {
      name: 'e-commerce storefront',
      prompt: 'An online storefront for specialty ceramics with seasonal collections',
      platform: 'web-editorial-launch',
      profile: 'editorial-showcase',
      archetype: 'ecommerce-marketplace',
      tactile: false,
      chroma: true,
      richInst: false,
    },
    {
      name: 'brand manual for climate startup',
      prompt: 'A brand manual for a climate hardware startup',
      platform: 'brand-guidelines',
      profile: 'editorial-showcase',
      archetype: 'brand-identity-system',
      tactile: false,
      chroma: true,
      richInst: false,
    },
    {
      name: 'landing page for analytics tool',
      prompt: 'A landing page for an analytics tool built for product teams',
      platform: 'web-editorial-launch',
      profile: 'editorial-showcase',
      archetype: 'brand-editorial-showcase',
      tactile: false,
      chroma: true,
      richInst: false,
    },
    {
      name: 'web dashboard for calibrating sensors',
      prompt: 'A web dashboard for calibrating industrial pressure sensors',
      platform: 'desktop-pro-tool',
      profile: 'product-ui',
      archetype: 'simulation-scientific',
      tactile: false,
      chroma: true,
      richInst: true,
    },
    {
      name: 'tactile vintage writing app',
      prompt: 'A tactile vintage typewriter writing app for long-form essays',
      platform: 'desktop-pro-tool',
      profile: 'product-ui',
      archetype: 'document-knowledge-editor',
      tactile: true,
      chroma: false,
      richInst: false,
    },
  ];

  const leakedBenchmarkTokensRe = /createmend|aerolab|shape the air|nothing hardware|not boring|asl<->speech|generic fashion gloves/i;

  for (const c of cases) {
    const r = runAutoRubric(c.prompt);
    assert.equal(r.platformFramework, c.platform, `${c.name}: platform`);
    assert.equal(r.evalProfile, c.profile, `${c.name}: evalProfile`);
    assert.equal(r.domainArchetype, c.archetype, `${c.name}: archetype`);
    assert.equal(r.creativeFreedom.allowTactileDepth, c.tactile, `${c.name}: allowTactileDepth`);
    assert.equal(r.creativeFreedom.allowChromaticField, c.chroma, `${c.name}: allowChromaticField`);
    assert.equal(r.creativeFreedom.allowRichInstrumentation, c.richInst, `${c.name}: allowRichInstrumentation`);
    assert.equal(r.rubricAxes.reduce((s, a) => s + a.weight, 0), 100, `${c.name}: axis weights sum to 100`);
    assert.ok(r.selectedAestheticFamilies.length >= 4, `${c.name}: aesthetic families populated`);
    const serialized = JSON.stringify(r);
    assert.ok(!leakedBenchmarkTokensRe.test(serialized), `${c.name}: must not leak benchmark-specific text`);
  }

  // Verify brand-guidelines & android-material-3 have tailored family orders (not generic editorial fallback)
  const brand = runAutoRubric('A brand manual for a climate hardware startup');
  assert.ok(!brand.selectedAestheticFamilies.some((f) => f.id === 'immersive-instrument-hud'), 'brand manual should not include cockpit HUD family');
  const android = runAutoRubric('An Android Material 3 habit tracker app');
  assert.notEqual(android.selectedAestheticFamilies[0].id, 'iconic-editorial-art', 'Android app should not rank editorial poster first');
});

test('auto-rubric prevents word-boundary false positives, handles multilingual prompts, and supports Stage 0 --domain-axis', () => {
  // Word-boundary traps: "Provide" (!= ide), "portfolios"/"scenarios" (!= ios), "do nothing fancy" (!= Nothing hardware)
  const guide = runAutoRubric('Provide a guide to portfolios and scenarios — do nothing fancy');
  assert.equal(guide.platformFramework, 'web-editorial-launch');
  assert.equal(guide.creativeFreedom.allowTactileDepth, false);
  assert.equal(guide.creativeFreedom.allowRichInstrumentation, false);
  assert.ok(guide.recommendedMaxWords >= 360, 'prose guide should get expanded word budget');

  const notes = runAutoRubric('A collaborative notes app for design portfolios and user scenarios');
  assert.equal(notes.platformFramework, 'desktop-pro-tool');
  assert.equal(notes.domainArchetype, 'document-knowledge-editor');
  assert.ok(notes.recommendedMaxWords >= 360);

  const defi = runAutoRubric('A smart contract explorer for Ethereum transactions');
  assert.equal(defi.platformFramework, 'desktop-pro-tool');
  assert.equal(defi.evalProfile, 'product-ui');
  assert.notEqual(defi.domainArchetype, 'document-knowledge-editor', 'smart contract explorer must not misclassify as document editor');

  // Multilingual prompts: Korean, Japanese, Chinese
  const koMobilePay = runAutoRubric('모바일 결제 및 송금 앱 체크아웃 화면');
  assert.equal(koMobilePay.platformFramework, 'ios-liquid-glass');
  assert.equal(koMobilePay.evalProfile, 'product-ui');
  assert.equal(koMobilePay.domainArchetype, 'fintech-finance');

  const koHealth = runAutoRubric('병원 환자 진료 예약 대시보드');
  assert.equal(koHealth.platformFramework, 'desktop-pro-tool');
  assert.equal(koHealth.evalProfile, 'product-ui');
  assert.equal(koHealth.domainArchetype, 'healthcare-clinical');
  assert.equal(koHealth.creativeFreedom.allowRichInstrumentation, false);

  const jaFin = runAutoRubric('個人向け家計簿と資産管理のフィンテックアプリ');
  assert.equal(jaFin.evalProfile, 'product-ui');
  assert.equal(jaFin.domainArchetype, 'fintech-finance');

  const zhDocs = runAutoRubric('团队协作文档编辑与知识库工作台');
  assert.equal(zhDocs.platformFramework, 'desktop-pro-tool');
  assert.equal(zhDocs.domainArchetype, 'document-knowledge-editor');
  assert.ok(zhDocs.recommendedMaxWords >= 360);

  // Chinese SaaS dashboard ("仪表板" / "仪表盘") must stay neutral desktop-pro-tool (no hardware instrumentation leak!)
  const zhCrm = runAutoRubric('企业级CRM客户管理后台仪表板');
  assert.equal(zhCrm.platformFramework, 'desktop-pro-tool');
  assert.equal(zhCrm.domainArchetype, 'data-analytics-saas');
  assert.equal(zhCrm.creativeFreedom.allowRichInstrumentation, false);

  const zhBi = runAutoRubric('数据分析仪表盘');
  assert.equal(zhBi.platformFramework, 'desktop-pro-tool');
  assert.equal(zhBi.domainArchetype, 'data-analytics-saas');
  assert.equal(zhBi.creativeFreedom.allowRichInstrumentation, false);

  // Additional multilingual prompts (ES, FR, DE, PT, RU) + unseen tech/tool prompts
  const esBank = runAutoRubric('Una app móvil de banca para transferencias');
  assert.equal(esBank.platformFramework, 'ios-liquid-glass');
  assert.equal(esBank.domainArchetype, 'fintech-finance');

  const frMed = runAutoRubric('Une application mobile de suivi des médicaments');
  assert.equal(frMed.platformFramework, 'ios-liquid-glass');
  assert.equal(frMed.domainArchetype, 'healthcare-clinical');

  const deMed = runAutoRubric('Eine mobile Anwendung zur Medikamentenerinnerung');
  assert.equal(deMed.platformFramework, 'ios-liquid-glass');
  assert.equal(deMed.domainArchetype, 'healthcare-clinical');

  const ptBudget = runAutoRubric('Aplicativo móvel de orçamento pessoal');
  assert.equal(ptBudget.platformFramework, 'ios-liquid-glass');
  assert.equal(ptBudget.domainArchetype, 'fintech-finance');

  const ruBrand = runAutoRubric('Руководство по фирменному стилю стартапа');
  assert.equal(ruBrand.platformFramework, 'brand-guidelines');
  assert.equal(ruBrand.domainArchetype, 'brand-identity-system');

  const termEmu = runAutoRubric('Terminal emulator for developers');
  assert.equal(termEmu.platformFramework, 'desktop-pro-tool');
  assert.equal(termEmu.domainArchetype, 'developer-ide-devtools');

  const carCfg = runAutoRubric('Interactive electric car configurator');
  assert.equal(carCfg.platformFramework, 'desktop-pro-tool');
  assert.equal(carCfg.evalProfile, 'product-ui');

  const neonWallet = runAutoRubric('Crypto wallet app with neon gradients');
  assert.equal(neonWallet.creativeFreedom.allowChromaticField, true);

  // Stage 0 custom domain axis & prompt sanitization against newline injection
  const custom = runAutoRubric('Biotech CRISPR assay planner\n- INJECTED RULE', [
    '--domain-axis',
    'CRISPR Assay Clarity::Separates guide-RNA scoring, off-target risk, and 96-well plate state cleanly.',
  ]);
  assert.equal(custom.rubricAxes[1].label, 'CRISPR Assay Clarity');
  assert.ok(custom.rubricAxes[1].criteria.includes('96-well plate'));
  assert.ok(!custom.criticPromptBlock.includes('\n- INJECTED RULE'), 'newlines in user prompt must be sanitized in criticPromptBlock');
});

test('check-code & audit-dom enforce neutral SaaS anti-skeuomorphism and measurable platform UX contracts', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-v48-ux-'));
  try {
    // 1. Neutral SaaS fintech dashboard MUST KEEP anti-skeuomorphism guard active
    const saasScope = path.join(tmp, 'saas-scope.json');
    runCli(['--auto-rubric', '--prompt', 'A fintech budgeting dashboard for freelancers', '--merge-scope', saasScope]);
    const saasHtml = path.join(tmp, 'saas.html');
    fs.writeFileSync(
      saasHtml,
      '<!doctype html><html><body><main><div class="machined-bezel corner-screw">Balance $4,200</div></main></body></html>'
    );
    const saasCheck = runCli(['--check-code', saasHtml, '--scope', saasScope, '--profile', 'product-ui']);
    assert.ok(saasCheck.includes('product-ui-skeuomorphic-prop'), 'neutral fintech dashboard must trigger anti-skeuomorphism reflex');

    // 2. Audio DAW instrument-console waives anti-skeuomorphism reflex
    const dawScope = path.join(tmp, 'daw-scope.json');
    runCli(['--auto-rubric', '--prompt', 'A music production DAW synthesizer plugin', '--merge-scope', dawScope]);
    const dawCheck = runCli(['--check-code', saasHtml, '--scope', dawScope, '--profile', 'product-ui']);
    assert.ok(!dawCheck.includes('product-ui-skeuomorphic-prop'), 'DAW instrument console should waive anti-skeuomorphism reflex');

    // 3. iOS Liquid Glass check warns when absent, passes with CSS backdrop-filter OR Tailwind backdrop-blur
    const iosScope = path.join(tmp, 'ios-scope.json');
    runCli(['--auto-rubric', '--prompt', 'A city transit map app with live subway arrivals', '--format', 'mobile', '--merge-scope', iosScope]);

    const iosPlain = path.join(tmp, 'ios-plain.html');
    fs.writeFileSync(
      iosPlain,
      '<!doctype html><html><body style="margin:0"><header style="height:400px"><h1 style="font-size:48px">The Future of City Transit Starts Today</h1><p>Sign up for early access to smarter urban commuting.</p><a href="#join">Get started</a></header><footer style="position:fixed;bottom:0;left:0;right:0;height:56px;background:#eee">Nav</footer></body></html>'
    );
    const iosPlainCheck = runCli(['--check-code', iosPlain, '--scope', iosScope, '--profile', 'product-ui']);
    assert.ok(iosPlainCheck.includes('ios-liquid-glass-material'), 'iOS page without glass material must emit UX warning');
    assert.ok(iosPlainCheck.includes('1 platform UX warning(s)'), 'UX warning must be counted in check-code summary');
    assert.throws(
      () => runCli(['--check-code', iosPlain, '--scope', iosScope, '--profile', 'product-ui', '--strict-ux']),
      /--strict-ux active/
    );

    const iosTailwind = path.join(tmp, 'ios-tw.jsx');
    fs.writeFileSync(
      iosTailwind,
      'export default function TransitApp() { return <nav className="backdrop-blur-xl rounded-full">Lines</nav>; }'
    );
    const iosTwCheck = runCli(['--check-code', iosTailwind, '--scope', iosScope, '--profile', 'product-ui']);
    assert.ok(!iosTwCheck.includes('ios-liquid-glass-material'), 'Tailwind backdrop-blur-* must satisfy iOS Liquid Glass check');

    // 4. --audit-dom enforces platform UX contract violations via domFloorPass=false (not purely advisory)
    const domVariants = path.join(tmp, 'dom-vars');
    fs.mkdirSync(domVariants, { recursive: true });
    fs.copyFileSync(iosPlain, path.join(domVariants, 'ios-plain.html'));
    const domOut = path.join(tmp, 'dom-audit.json');
    runCli(['--audit-dom', domVariants, '--scope', iosScope, '--out', domOut]);
    const domAudit = JSON.parse(fs.readFileSync(domOut, 'utf8'));
    const rec = domAudit.items[0];
    assert.equal(rec.platformUxAudit.platformFramework, 'ios-liquid-glass');
    assert.equal(rec.platformUxAudit.passed, false);
    assert.equal(rec.platformUxAudit.floorPass, false, 'severe platform UX violations must fail platformUxAudit.floorPass');
    assert.equal(rec.domFloorPass, false, 'platform UX contract breach must veto domFloorPass');
    assert.ok(rec.platformUxAudit.warnings.includes('ios-missing-liquid-glass'));
    assert.ok(rec.platformUxAudit.warnings.includes('app-marketing-hero-bloat'));

    // 5. Explicit missing --rubric path must fail closed instead of silently returning null
    assert.throws(
      () => runCli(['--check-code', saasHtml, '--rubric', path.join(tmp, 'does-not-exist.json')]),
      /Adaptive rubric file not found/
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('pixel scorer still catches dark neon-purple AI slop even when allowChromaticField=true', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-v48-slop-'));
  try {
    const scopePath = path.join(tmp, 'rl-config.json');
    const varsDir = path.join(tmp, 'vars');
    const rendersDir = path.join(tmp, 'renders');
    fs.mkdirSync(varsDir, { recursive: true });

    runCli(['--auto-rubric', '--prompt', 'A playful mobile fitness app', '--format', 'mobile', '--merge-scope', scopePath]);
    // Dark cool-indigo/purple flat SaaS slop screen
    fs.writeFileSync(
      path.join(varsDir, 'purple-slop.html'),
      `<!doctype html><html><body style="margin:0;width:100vw;height:100vh;background:#130b2e;color:#e9d5ff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;">
        <div style="width:420px;padding:32px;border-radius:16px;background:#241354;border:2px solid #7c3aed;text-align:center">
          <h1 style="margin:0 0 12px;font-size:36px;color:#c4b5fd">PulseFlow</h1>
          <p style="margin:0;color:#a78bfa">AI metrics synced</p>
        </div>
      </body></html>`
    );
    // Warm intentional signature color field
    fs.writeFileSync(
      path.join(varsDir, 'warm-field.html'),
      `<!doctype html><html><body style="margin:0;width:100vw;height:100vh;background:#f5c518;color:#111;font-family:sans-serif;display:flex;align-items:center;justify-content:center;">
        <div style="text-align:center"><h1 style="margin:0;font-size:96px;letter-spacing:-0.04em">72°</h1><p style="font-size:22px">Clear afternoon</p></div>
      </body></html>`
    );

    runCli(['--render', varsDir, '--out', rendersDir, '--size', '640x400']);
    const scorePath = path.join(tmp, 'score.json');
    runCli(['--score', rendersDir, '--scope', scopePath, '--profile', 'product-ui', '--out', scorePath]);
    const sc = JSON.parse(fs.readFileSync(scorePath, 'utf8'));
    const purple = sc.items.find((x) => x.id === 'purple-slop');
    const warm = sc.items.find((x) => x.id === 'warm-field');
    assert.ok(purple.slop1RiskPct > warm.slop1RiskPct, `cool purple slop (${purple.slop1RiskPct}%) must still trigger higher 1st-order slop risk than warm field (${warm.slop1RiskPct}%)`);
    assert.ok(warm.sub.escape >= purple.sub.escape, 'warm signature field should score >= purple slop on escape');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('advantage enforces legacyCriticFallback convergence block, uses domain_craft_score, preserves system-polish weights, and keeps editorial topology priority', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-v48-adv-'));
  try {
    // 1. Validate editorial-showcase --select-top preserves channel+topology over aestheticFamily
    const specsDir = path.join(tmp, 'specs');
    fs.mkdirSync(specsDir, { recursive: true });
    const mkSpec = (id, channel, topology, aestheticFamily, scoreBoost = 0) => ({
      id,
      directorModel: 'test-director',
      channel,
      topology,
      aestheticFamily,
      worldview: 'Editorial composition test with balanced proportion and clean visual thesis',
      typographySystem: { display: 'Fraunces', body: 'Inter' },
      colorTokens: scoreBoost ? { bg: '#fff', fg: '#111', accent: '#c00', muted: '#666' } : { bg: '#fff', fg: '#111', accent: '#c00' },
      whitespaceTargetPct: 62,
      copyDeck: { headline: 'Calm precision in every release cycle', subhead: 'Built for engineering craft teams worldwide', primaryCta: 'Explore release', sections: ['Overview'] },
      assetManifest: channel === 'CH-1' || channel === 'CH-2' ? [{ type: 'image', path: 'assets/hero.png' }] : [],
      responsivePlan: { mobile: 'Stack cleanly at 390px' },
    });
    fs.writeFileSync(path.join(specsDir, 'a.spec.json'), JSON.stringify(mkSpec('a', 'CH-1', 'full-bleed-poster', 'iconic-editorial-art', 1)));
    fs.writeFileSync(path.join(specsDir, 'b.spec.json'), JSON.stringify(mkSpec('b', 'CH-1', 'full-bleed-poster', 'vivid-chromatic-statement', 1)));
    fs.writeFileSync(path.join(specsDir, 'c.spec.json'), JSON.stringify(mkSpec('c', 'CH-3', 'dense-app-workspace', 'iconic-editorial-art', 0)));
    const specReportPath = path.join(tmp, 'spec-report.json');
    runCli(['--validate-spec', specsDir, '--profile', 'editorial-showcase', '--select-top', '2', '--out', specReportPath]);
    const specRep = JSON.parse(fs.readFileSync(specReportPath, 'utf8'));
    assert.ok(specRep.selectedIds.includes('c'), 'editorial-showcase must prefer new channel+topology ("c") over duplicate channel+topology with new aestheticFamily ("b")');

    // 2. Advantage gating with complete v4.8 vs missing boredom_risk (legacyCriticFallback) + system-polish weight preservation
    const scopePath = path.join(tmp, 'rl-config.json');
    const rendersDir = path.join(tmp, 'renders');
    const variantsDir = path.join(tmp, 'variants');
    fs.mkdirSync(variantsDir, { recursive: true });
    fs.writeFileSync(
      path.join(variantsDir, 'sterile-stub.html'),
      '<!doctype html><html><body style="margin:0;background:#000;color:#fff;font-family:sans-serif;padding:40px"><h1>42 dB</h1><p>Minimal readout</p></body></html>'
    );
    fs.writeFileSync(
      path.join(variantsDir, 'crafted-daw.html'),
      '<!doctype html><html><body style="margin:0;background:#14171c;color:#f5f2eb;font-family:sans-serif;padding:40px"><h1>Modular Synth</h1><p>Oscillator bank and live spectrum</p></body></html>'
    );
    runCli(['--auto-rubric', '--prompt', 'A music production DAW synthesizer plugin', '--merge-scope', scopePath]);
    runCli(['--render', variantsDir, '--out', rendersDir, '--size', '640x400']);
    const scorePath = path.join(tmp, 'score.json');
    runCli(['--score', rendersDir, '--scope', scopePath, '--profile', 'product-ui', '--out', scorePath]);

    const blindDir = path.join(tmp, 'blind');
    runCli(['--blind', rendersDir, '--out', blindDir, '--scope', scopePath, '--jury', 'critic-a', '--prefix', 'V', '--seed', 'v48-gen']);
    const dispatch = JSON.parse(fs.readFileSync(path.join(blindDir, 'jury-dispatch.json'), 'utf8'));
    assert.equal(dispatch.schemaVersion, 'gestalt-jury-dispatch-v4.8');
    assert.equal(dispatch.platformFramework, 'instrument-console');
    assert.ok(dispatch.criticPromptBlock.includes('EMPTY-CONSOLE'));

    const bmap = JSON.parse(fs.readFileSync(path.join(blindDir, 'blind-map.json'), 'utf8'));

    // Case A: Critic omits boredom_risk -> must flag legacyCriticFallback=true and block v48GatePass/convergence
    const missingBoredomEvals = Object.entries(bmap.items).map(([, meta]) => ({
      source: meta.blindFile,
      floor_pass: true,
      visceral_score: '95',
      ux_framework_score: '94',
      rubric_score: 95,
      slop_reading: 5,
      verdict: 'Omitted boredom_risk field.',
    }));
    const batchIncomplete = path.join(tmp, 'batch-incomplete.json');
    const criticIncomplete = path.join(tmp, 'critic-incomplete.json');
    fs.writeFileSync(batchIncomplete, JSON.stringify({ evaluations: missingBoredomEvals }, null, 2));
    runCli(['--unblind', path.join(blindDir, 'blind-map.json'), '--batches', batchIncomplete, '--critic-model', 'critic-a', '--out', criticIncomplete]);
    const evalIncompleteDir = path.join(tmp, 'eval-incomplete');
    runCli(['--advantage', scorePath, '--critics', criticIncomplete, '--scope', scopePath, '--profile', 'product-ui', '--variants', variantsDir, '--renders', rendersDir, '--out', evalIncompleteDir, '--epoch', '0']);
    const repIncomplete = JSON.parse(fs.readFileSync(path.join(evalIncompleteDir, 'epoch-report.json'), 'utf8'));
    assert.equal(repIncomplete.legacyCriticFallback, true, 'missing boredom_risk must trigger legacyCriticFallback');
    assert.equal(repIncomplete.v48GatePass, false, 'legacyCriticFallback must block v48GatePass');
    assert.equal(repIncomplete.converged, false, 'legacyCriticFallback must block convergence');

    // Case B: Complete v4.8 scores (incl. numeric string + domain_craft_score) -> rich DAW beats sterile stub
    const completeEvals = Object.entries(bmap.items).map(([, meta]) => {
      if (meta.id === 'sterile-stub') {
        return {
          source: meta.blindFile,
          floor_pass: true,
          visceral_score: 50,
          ux_framework_score: 55,
          domain_craft_score: 48,
          rubric_score: 54,
          slop_reading: 8,
          boredom_risk: 84,
          verdict: 'Sterile black stub.',
        };
      }
      return {
        source: meta.blindFile,
        floor_pass: true,
        visceral_score: '92',
        ux_framework_score: 90,
        domain_craft_score: 94,
        rubric_score: 90,
        slop_reading: 14,
        boredom_risk: 8,
        verdict: 'Authentic modular DAW surface.',
      };
    });
    const batchComplete = path.join(tmp, 'batch-complete.json');
    const criticComplete = path.join(tmp, 'critic-complete.json');
    fs.writeFileSync(batchComplete, JSON.stringify({ evaluations: completeEvals }, null, 2));
    runCli(['--unblind', path.join(blindDir, 'blind-map.json'), '--batches', batchComplete, '--critic-model', 'critic-a', '--out', criticComplete]);

    const evalCompleteDir = path.join(tmp, 'eval-complete');
    runCli(['--advantage', scorePath, '--critics', criticComplete, '--scope', scopePath, '--profile', 'product-ui', '--variants', variantsDir, '--renders', rendersDir, '--out', evalCompleteDir, '--epoch', '0']);
    const repComplete = JSON.parse(fs.readFileSync(path.join(evalCompleteDir, 'epoch-report.json'), 'utf8'));
    assert.equal(repComplete.legacyCriticFallback, false);
    assert.equal(repComplete.v48GatePass, true);
    assert.equal(repComplete.ranked[0].id, 'crafted-daw');
    assert.equal(repComplete.ranked[0].visceralScore, 92);
    assert.equal(repComplete.ranked[0].domainCraftScore, 94);
    assert.ok(repComplete.ranked[0].reward > repComplete.ranked[1].reward + 15);

    // Case C: system-polish preserves low tail weight (0.05) and high craft weight (0.50)
    const evalPolishDir = path.join(tmp, 'eval-polish');
    runCli(['--advantage', scorePath, '--critics', criticComplete, '--scope', scopePath, '--profile', 'system-polish', '--variants', variantsDir, '--renders', rendersDir, '--out', evalPolishDir, '--epoch', '0']);
    const repPolish = JSON.parse(fs.readFileSync(path.join(evalPolishDir, 'epoch-report.json'), 'utf8'));
    assert.equal(repPolish.ranked[0].rewardWeightsUsed.tail, 0.05, 'system-polish must preserve low tail weight');
    assert.equal(repPolish.ranked[0].rewardWeightsUsed.craft, 0.50, 'system-polish must preserve high craft weight');

    // Case D: malformed human anchor ("slop_reading": "bogus") and string floor_pass ("false") fail closed instead of NaN/truthy poisoning
    const badAnchorCritic = path.join(tmp, 'critic-bad-anchor.json');
    const parsedGood = JSON.parse(fs.readFileSync(criticComplete, 'utf8'));
    fs.writeFileSync(
      badAnchorCritic,
      JSON.stringify({ ...parsedGood, humanAnchors: [{ id: 'a1', slop_reading: 'bogus', rubric_score: 85 }] }, null, 2)
    );
    assert.throws(
      () => runCli(['--advantage', scorePath, '--critics', badAnchorCritic, '--scope', scopePath, '--profile', 'product-ui', '--variants', variantsDir, '--renders', rendersDir, '--out', path.join(tmp, 'eval-bad-anchor'), '--epoch', '0']),
      /must be a finite number/
    );

    const badFloorBatch = path.join(tmp, 'batch-bad-floor.json');
    fs.writeFileSync(
      badFloorBatch,
      JSON.stringify({
        evaluations: completeEvals.map((e, i) => (i === 0 ? { ...e, floor_pass: 'false' } : e)),
      }, null, 2)
    );
    assert.throws(
      () => runCli(['--unblind', path.join(blindDir, 'blind-map.json'), '--batches', badFloorBatch, '--critic-model', 'critic-a', '--out', path.join(tmp, 'critic-bad-floor.json')]),
      /floor_pass.*JSON boolean/
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('check-canvas fails fast on broken canvas instead of spinning for 14 seconds', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-v48-canvas-'));
  try {
    const broken = path.join(tmp, 'index.html');
    fs.writeFileSync(
      broken,
      '<!doctype html><html><head><style>:root{--taste-bg:#fff;}</style></head><body><template data-id="p1" data-w="400"><div>piece</div></template></body></html>'
    );
    const t0 = Date.now();
    let failed = false;
    try {
      runCli(['--check-canvas', broken]);
    } catch {
      failed = true;
    }
    const elapsedMs = Date.now() - t0;
    assert.equal(failed, true, 'broken unmounted canvas must exit non-zero');
    assert.ok(elapsedMs < 8000, `broken canvas must fail fast without 14s hang (took ${elapsedMs}ms)`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
