import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const dir = path.resolve(import.meta.dirname, '../evals/gestalt-live-2026-12');
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const doc = read('prompts.json');
const manifest = read('manifest.json');
const files = (sub) => fs.readdirSync(path.join(dir, sub), { recursive: true })
  .map((f) => `${sub}/${f.replace(/\\/g, '/')}`)
  .filter((f) => fs.statSync(path.join(dir, f)).isFile());
const MAX_IMAGE_BYTES = 400_000;
const MAX_TOTAL_BYTES = 40_000_000;

test('gestalt live prompt set: counts, unique ids, and one thumbnail per prompt', () => {
  const { prompts, counts } = doc;
  assert.equal(prompts.length, counts.total);
  assert.equal(new Set(prompts.map((p) => p.designId)).size, prompts.length);
  assert.deepEqual(prompts.map((p) => p.n), prompts.map((_, i) => i + 1));
  const byFormat = {};
  for (const p of prompts) {
    assert.ok(p.prompt.trim(), `empty prompt for ${p.designId}`);
    assert.match(p.requester, /^@\w+$/);
    assert.equal(p.gestaltThumb, `gestalt-thumbs/${p.designId}.jpg`);
    byFormat[p.format] = (byFormat[p.format] || 0) + 1;
  }
  assert.deepEqual(byFormat, counts.byFormat);
  assert.deepEqual(files('gestalt-thumbs').sort(), prompts.map((p) => p.gestaltThumb).sort());
});

test('gestalt live prompt set: every Juice-1 comparison has its three images and nothing is orphaned', () => {
  const compared = doc.prompts.filter((p) => p.juice1Compare);
  assert.equal(compared.length, doc.counts.juice1Compared);
  const referenced = compared.flatMap(({ juice1Compare: c }) => [c.gestaltScreenshot, c.juice1Screenshot, c.streamFrame.file]);
  for (const f of referenced) assert.ok(fs.statSync(path.join(dir, f)).size > 1000, f);
  assert.deepEqual(files('juice1-compare').sort(), referenced.sort());
});

test('gestalt live prompt set: committed images stay small and the manifest pairs each with an original', () => {
  const images = [...files('gestalt-thumbs'), ...files('juice1-compare')];
  let total = 0;
  for (const f of images) {
    const { size } = fs.statSync(path.join(dir, f));
    assert.ok(size <= MAX_IMAGE_BYTES, `${f} is ${size} bytes`);
    total += size;
  }
  assert.ok(total <= MAX_TOTAL_BYTES, `images total ${total} bytes`);

  assert.deepEqual(manifest.designs.map((d) => d.designId), doc.prompts.map((p) => p.designId));
  const paired = new Set();
  for (const d of manifest.designs) {
    paired.add(d.repo.thumb);
    assert.equal(d.original.thumb.file, `gestalt.stream/t/${d.designId}.jpg`);
    assert.equal(d.original.html.file, `gestalt.stream/r/${d.designId}.html`);
    for (const a of d.original.assets) {
      assert.ok(a.bytes > 0, `${a.file} was not archived`);
      assert.equal(a.file, a.url.replace('https://', ''));
    }
  }
  for (const pair of manifest.juice1Compare) {
    for (const img of pair.images) {
      paired.add(img.repo.file);
      assert.ok(img.original.file, `${img.repo.file} has no original`);
    }
  }
  assert.deepEqual([...paired].sort(), images.sort());
  assert.equal(manifest.counts.assetsMissing, 0);
  assert.match(manifest.archiveRepo, /^https:\/\/github\.com\/minpeter\/[\w.-]+$/);
});
