import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const cli = path.resolve(import.meta.dirname, '../skills/gestalt-send/scripts/gestalt-rl.mjs');

// Isolated run: HOME and os.userInfo() point into the temp root, and cwd sits one level down so the
// sibling "human-pro" folder the scanner checks is also inside the temp root.
function isolated(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-anchors-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const cwd = path.join(root, 'work');
  fs.mkdirSync(cwd);
  const preload = path.join(root, 'home.cjs');
  fs.writeFileSync(preload, "require('node:os').userInfo = () => ({ homedir: process.env.HOME });");
  const run = (...args) => exec(process.execPath, [cli, ...args, '--cwd', cwd], {
    cwd, timeout: 30000,
    env: { HOME: root, USERPROFILE: root, PATH: process.env.PATH, NODE_OPTIONS: `--require="${preload}"` },
  });
  return { cwd, run };
}

test('lineage anchorHints resolve even when more than 30 anchors sort ahead of them', async (t) => {
  const { cwd, run } = isolated(t);
  const dir = path.join(cwd, '.gestalt', 'anchors', 'brand-guidelines');
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 35; i++) fs.writeFileSync(path.join(dir, `aa-filler-${String(i).padStart(2, '0')}.png`), Buffer.alloc(0));
  const hinted = path.join(dir, 'op_bernhard_stiller_1908.jpg');
  fs.writeFileSync(hinted, Buffer.alloc(0));

  const { stdout } = await run('--ref-sources', '--category', 'brand-guidelines', '--roulette', '99', '--seed', 'anchors');
  const lineage = JSON.parse(stdout).referenceLineages.find((l) => l.id === 'object-poster-product-hero');
  assert.ok(lineage, 'the object-poster lineage is part of the brand-guidelines pool');
  assert.deepEqual(lineage.resolvedAnchors, [hinted], 'hint past the first 30 scanned files still resolves');
});

test('ref-sources filters lineages by category and returns only the drawn lineages\' sources', async (t) => {
  const { run } = isolated(t);
  const app = JSON.parse((await run('--ref-sources', '--category', 'app-workspace')).stdout);
  const appIds = app.referenceLineages.map((l) => l.id);
  assert.ok(!appIds.includes('object-poster-product-hero') && !appIds.includes('corporate-modernist-advertising'),
    'print-poster lineages stay out of app-workspace');

  const poster = JSON.parse((await run('--ref-sources', '--category', 'full-bleed-poster')).stdout);
  const posterNames = poster.referenceSources['full-bleed-poster'].map((s) => s.name);
  assert.ok(posterNames.some((n) => n.startsWith('MoMA: Lucian Bernhard')), 'tagged poster sources are offered under full-bleed-poster');
  assert.ok(poster.referenceSources['full-bleed-poster'].every((s) => !('notes' in s)), 'notes are omitted unless --notes');

  const drawn = JSON.parse((await run('--ref-sources', '--category', 'brand-guidelines', '--roulette', '2', '--seed', 'x',
    '--avoid-lineages', 'pastel-minimal-thesis,stark-monochrome-swiss,high-contrast-split-sport,industrial-transit-manual,vivid-chromatic-gallery')).stdout);
  const ids = new Set(drawn.referenceLineages.map((l) => l.id));
  for (const src of drawn.referenceSources['brand-guidelines']) {
    if (src.lineages) assert.ok(src.lineages.some((id) => ids.has(id)), `${src.name} belongs to a drawn lineage`);
  }
  const tagged = drawn.referenceSources['brand-guidelines'].filter((s) => s.lineages);
  assert.ok(tagged.length > 0 && tagged.length <= 2 * 6, 'each drawn lineage contributes at most 6 sources by default');
  const withNotes = JSON.parse((await run('--ref-sources', '--category', 'brand-guidelines', '--notes')).stdout);
  assert.ok(withNotes.referenceSources['brand-guidelines'].some((s) => 'notes' in s));

  // mobile-showcase, hardware-instrument, and unmapped categories do not pull all print-poster sources.
  for (const cat of ['mobile-showcase', 'hardware-instrument', 'unmapped-category']) {
    const res = JSON.parse((await run('--ref-sources', '--category', cat)).stdout);
    const srcs = res.referenceSources[cat] || [];
    assert.ok(srcs.length <= 4, `${cat} does not borrow unrelated print-poster sources (got ${srcs.length})`);
  }

  // Invalid or negative --per-lineage falls back to default 6; explicit 0 disables the cap.
  const badCap = JSON.parse((await run('--ref-sources', '--category', 'brand-guidelines', '--roulette', '2', '--seed', 'x',
    '--per-lineage', '-3',
    '--avoid-lineages', 'pastel-minimal-thesis,stark-monochrome-swiss,high-contrast-split-sport,industrial-transit-manual,vivid-chromatic-gallery')).stdout);
  assert.equal(badCap.sourcesPerLineage, 6, 'negative --per-lineage falls back to default 6');
  const allCap = JSON.parse((await run('--ref-sources', '--category', 'brand-guidelines', '--roulette', '2', '--seed', 'x',
    '--per-lineage', '0',
    '--avoid-lineages', 'pastel-minimal-thesis,stark-monochrome-swiss,high-contrast-split-sport,industrial-transit-manual,vivid-chromatic-gallery')).stdout);
  assert.equal(allCap.sourcesPerLineage, 'all', 'explicit --per-lineage 0 returns all sources for drawn lineages');
});

test('shipped referenceSources focus and notes are well-formed and free of local anchor filenames', () => {
  const anchorPath = path.resolve(import.meta.dirname, '../skills/gestalt-send/scripts/human-pro-anchor.json');
  const data = JSON.parse(fs.readFileSync(anchorPath, 'utf8'));
  const lineageIds = new Set(data.referenceLineages.map((l) => l.id));
  for (const [cat, list] of Object.entries(data.referenceSources)) {
    for (const src of list) {
      const f = src.focus || '';
      const n = src.notes || '';
      assert.ok(f.length > 0 && f.length <= 300, `${cat} "${src.name}" focus stays within 300 chars (${f.length})`);
      assert.equal((f.match(/\(/g) || []).length, (f.match(/\)/g) || []).length, `${cat} "${src.name}" focus has balanced parens`);
      assert.equal((n.match(/\(/g) || []).length, (n.match(/\)/g) || []).length, `${cat} "${src.name}" notes has balanced parens`);
      assert.ok(!/(?:\bca\.|\bc\.|\be\.g\.|\bi\.e\.|\.\.\.)$/.test(f), `${cat} "${src.name}" focus does not end mid-abbreviation`);
      if (n) assert.ok(!/^[a-z(']/.test(n) || n.startsWith('(c) '), `${cat} "${src.name}" notes starts cleanly`);
      assert.ok(!/Local anchors?:/i.test(`${f} ${n}`), `${cat} "${src.name}" omits private local anchor filenames`);
      if (Array.isArray(src.lineages)) {
        for (const id of src.lineages) assert.ok(lineageIds.has(id), `${cat} "${src.name}" references valid lineage "${id}"`);
      }
    }
  }
});
