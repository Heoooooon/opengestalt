import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const cli = path.resolve(import.meta.dirname, '../skills/gestalt-send/scripts/gestalt-rl.mjs');
const profile = 'product-ui';
const candidates = ['atlas', 'birch', 'cedar'].map((id, index) => ({
  id, quadrant: 'Q' + index, detectedTopology: 'layout-' + index, features: Array(10).fill(index / 3),
}));

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-choice-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const write = (rel, value) => {
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(value));
  };
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8'));
  const taste = () => read('taste.json');
  const feedback = () => read('studio-feedback.json');
  const score = (epoch) => write('epoch-' + epoch + '/score.json', { evalProfile: profile, items: candidates });
  const record = (epoch, ...args) => exec(process.execPath, [
    cli, '--record-choice', '--run', dir, '--epoch', String(epoch), '--profile', profile,
    '--taste', path.join(dir, 'taste.json'), ...args,
  ], { cwd: dir, timeout: 20000 });
  return { dir, write, taste, feedback, score, record };
}

test('candidate IDs must belong to the checkpoint and contradictory input leaves both files untouched', async (t) => {
  const f = fixture(t);
  f.score(0);
  f.write('epoch-0/checkpoint/checkpoint.json', {
    epoch: 0, evalProfile: profile, candidates: [{ id: 'atlas' }, { id: 'birch' }],
  });
  await f.record(0, '--pick', 'atlas');
  const before = { taste: f.taste(), feedback: f.feedback() };
  assert.ok(!before.feedback.pruned.includes('cedar'), 'unshown candidates must not be implicitly rejected');
  for (const args of [
    [], ['--note', 'an empty ballot'],
    ['--pick', 'unknown'], ['--reject', 'unknown'], ['--mix-palette', 'unknown'],
    ['--pick', 'atlas', '--mix-topology', 'unknown'], ['--pick', 'cedar'],
    ['--pick', 'atlas', '--reject', 'atlas'], ['--mix-topology', 'birch', '--reject', 'birch'],
  ]) {
    await assert.rejects(f.record(0, ...args), 'expected validation failure for ' + args.join(' '));
    assert.deepEqual(f.taste(), before.taste);
    assert.deepEqual(f.feedback(), before.feedback);
  }
});

test('a checkpoint created from renders alone can be recorded without a score or jury report', async (t) => {
  const f = fixture(t);
  const render = path.join(f.dir, 'epoch-0/renders/lamp.png');
  fs.mkdirSync(path.dirname(render), { recursive: true });
  fs.copyFileSync(path.resolve(import.meta.dirname, '../docs/assets/hero-banner.png'), render);
  f.write('epoch-0/renders/manifest.json', { count: 1, items: [{ id: 'lamp', type: 'image', pngPath: render }] });
  await f.record(0, '--pick', 'lamp');
  f.write('comparison/checkpoint.json', {
    epoch: 0, evalProfile: profile, candidates: [{ id: 'lamp', renderPath: render }],
  });
  await f.record(0, '--checkpoint-file', 'comparison/checkpoint.json', '--pick', 'lamp');
  assert.deepEqual(f.feedback().winners, ['lamp']);
  assert.equal(f.taste().profiles[profile].likedCount, 1);
  await assert.rejects(f.record(0, '--pick', 'absent'));
});

test('equivalent choices across retries, CSV order and repeated IDs produce one taste update', async (t) => {
  const f = fixture(t);
  f.score(0);
  f.score(1);
  await f.record(0, '--pick', 'birch,atlas,atlas', '--reject', 'cedar,cedar');
  const first = f.taste();
  assert.equal(first.totalChoices, 1);
  assert.equal(first.choiceHistory.length, 1);
  assert.equal(first.profiles[profile].likedCount, 2);
  assert.equal(first.profiles[profile].rejectedCount, 1);
  assert.deepEqual([...f.feedback().winners].sort(), ['atlas', 'birch']);
  await f.record(0, '--pick', 'atlas,birch', '--reject', 'cedar');
  assert.deepEqual(f.taste(), first);
  await f.record(1, '--pick', 'cedar');
  const second = f.taste();
  assert.equal(second.totalChoices, 2);
  const latestFeedback = f.feedback();
  await f.record(0, '--pick', 'atlas,birch', '--reject', 'cedar');
  assert.deepEqual(f.taste(), second);
  assert.deepEqual(f.feedback(), latestFeedback);
});

test('changed decisions are accepted, and repeating the revised choice does not train twice', async (t) => {
  const f = fixture(t);
  f.score(0);
  await f.record(0, '--pick', 'atlas');
  await f.record(0, '--pick', 'birch');
  assert.deepEqual(f.feedback().winners, ['birch']);
  const revised = f.taste();
  await f.record(0, '--pick', 'birch');
  assert.deepEqual(f.taste(), revised);
});

test('mix-only choices preserve both donors, and rejecting all clears earlier donors', async (t) => {
  const f = fixture(t);
  f.score(0);
  f.score(1);
  await f.record(0, '--mix-palette', 'atlas', '--mix-topology', 'birch');
  const mix = f.feedback();
  assert.equal(mix.paletteDonor, 'atlas');
  assert.equal(mix.topologyDonor, 'birch');
  assert.ok(!mix.pruned.includes('atlas') && !mix.pruned.includes('birch'));
  await f.record(1, '--reject', 'atlas,birch,cedar');
  const rejected = f.feedback();
  assert.deepEqual(rejected.winners, []);
  assert.deepEqual([...rejected.pruned].sort(), ['atlas', 'birch', 'cedar']);
  assert.ok(!rejected.paletteDonor && !rejected.topologyDonor);
});

test('a retry repairs missing feedback after the taste write without relearning the choice', async (t) => {
  const f = fixture(t);
  f.score(0);
  await f.record(0, '--pick', 'atlas', '--tags-like', 'soft edges');
  const before = f.taste();
  fs.unlinkSync(path.join(f.dir, 'studio-feedback.json'));
  await f.record(0, '--pick', 'atlas', '--tags-like', 'Soft Edges', '--note', 'Retain the header');
  assert.deepEqual(f.taste(), before);
  assert.deepEqual(f.feedback().winners, ['atlas']);
  assert.equal(f.feedback().globalDirective, 'Retain the header');
  const feedback = f.feedback();
  fs.writeFileSync(path.join(f.dir, 'taste.json'), '{');
  await assert.rejects(f.record(0, '--pick', 'birch'));
  assert.equal(fs.readFileSync(path.join(f.dir, 'taste.json'), 'utf8'), '{');
  assert.deepEqual(f.feedback(), feedback);
});

test('concurrent retries produce one history entry and one set of taste counters', async (t) => {
  const f = fixture(t);
  f.score(0);
  await Promise.all(Array.from({ length: 4 }, () => f.record(0, '--pick', 'atlas')));
  const taste = f.taste();
  assert.equal(taste.totalChoices, 1);
  assert.equal(taste.profiles[profile].choices, 1);
  assert.equal(taste.profiles[profile].likedCount, 1);
  assert.equal(taste.profiles[profile].rejectedCount, 2);
  assert.equal(taste.choiceHistory.length, 1);
  assert.deepEqual(f.feedback().winners, ['atlas']);
});
