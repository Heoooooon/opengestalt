import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const scripts = path.resolve(import.meta.dirname, '../skills/gestalt-send/scripts');
const cli = path.join(scripts, 'gestalt-rl.mjs');

test('a failed contribution audit reports the failing artifact before writing export files', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-contribution-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const exportDir = path.join(cwd, 'export');
  const repoDir = path.join(cwd, 'repo');
  const target = path.join(repoDir, 'community/taste-presets/sample.json');
  const preset = path.join(exportDir, 'community-taste-preset.json');
  const summary = path.join(exportDir, 'CONTRIBUTION_SUMMARY.md');
  const audit = () => JSON.parse(fs.readFileSync(path.join(exportDir, 'privacy-audit.json'), 'utf8'));
  const profile = { choices: 1 };
  const writeTaste = () => fs.writeFileSync(path.join(cwd, 'taste.json'), JSON.stringify({
    totalChoices: 1, profiles: { 'product-ui': profile },
  }));
  const run = (script) => spawnSync(process.execPath, [script, '--prepare-contribution',
    '--taste', 'taste.json', '--playbook', 'unused-playbook.json', '--out', exportDir,
    '--preset-name', 'sample', '--apply-to-repo', repoDir], { cwd, encoding: 'utf8', timeout: 10000 });
  writeTaste();

  // A future edit to the Markdown template can leak text absent from the serialized preset.
  const fixtureCli = path.join(cwd, 'gestalt-rl.mjs');
  const source = fs.readFileSync(cli, 'utf8');
  const heading = '# OpenGestalt Opt-In Taste Contribution Preview';
  assert.ok(source.includes(heading));
  fs.writeFileSync(fixtureCli, source.replace(heading, heading + '\nfixture-only@example.invalid'));
  fs.copyFileSync(path.join(scripts, 'human-pro-anchor.json'), path.join(cwd, 'human-pro-anchor.json'));

  const summaryFailure = run(fixtureCli);
  assert.equal(summaryFailure.status, 1, summaryFailure.stderr);
  assert.equal(audit().passed, false);
  assert.deepEqual(audit().violations, [{ artifact: 'summary', rule: 'email-leak' }]);
  for (const file of [repoDir, preset, summary]) assert.equal(fs.existsSync(file), false);

  const success = run(cli);
  assert.equal(success.status, 0, success.stderr);
  assert.equal(audit().passed, true);
  assert.deepEqual(fs.readFileSync(target), fs.readFileSync(preset));
  assert.ok(fs.readFileSync(summary, 'utf8').includes(heading));

  for (const file of [target, preset, summary]) fs.writeFileSync(file, 'existing content');
  profile.preferredTopologies = { 'fixture-only@example.invalid': 1 };
  writeTaste();
  const presetFailure = run(cli);
  assert.equal(presetFailure.status, 1, presetFailure.stderr);
  assert.equal(audit().passed, false);
  assert.ok(audit().violations.some((v) => v.artifact === 'preset' && v.rule === 'email-leak'));
  assert.ok(!JSON.stringify(audit()).includes('fixture-only@example.invalid'));
  for (const file of [target, preset, summary]) assert.equal(fs.readFileSync(file, 'utf8'), 'existing content');
});
