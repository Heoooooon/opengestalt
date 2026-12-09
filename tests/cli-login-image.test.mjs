import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const cli = fileURLToPath(new URL('../skills/gestalt-send/scripts/gestalt-rl.mjs', import.meta.url));

// 1x1 transparent PNG, padded past the engine's 256-byte "real image" threshold.
const PNG = Buffer.concat([
  Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4b30000000049454e44ae426082', 'hex'),
  Buffer.alloc(512),
]);

// Fake Grok Build CLI: records its argv, then behaves like `grok -p ... --output-format json`
// by saving the requested image_gen file under ~/.grok/sessions/<encoded cwd>/<session>/images/.
const FAKE_GROK = `#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
fs.writeFileSync(process.env.FAKE_GROK_LOG, JSON.stringify(args));
if (process.env.FAKE_GROK_FAIL) {
  process.stdout.write(JSON.stringify({ type: 'result', is_error: true, result: 'quota exceeded' }));
  process.exit(1);
}
const prompt = args[args.indexOf('-p') + 1];
const call = JSON.parse(prompt.slice(prompt.indexOf('{'), prompt.indexOf('}\\n') + 1));
const cwd = fs.realpathSync(process.cwd());
const sid = 'session-' + process.pid;
const dir = path.join(process.env.HOME, '.grok', 'sessions', encodeURIComponent(cwd), sid, 'images');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, call.filename + '.png'), Buffer.from(process.env.FAKE_PNG_HEX, 'hex'));
fs.writeFileSync(process.env.FAKE_GROK_LOG + '.call.json', JSON.stringify({ ...call, cwd }));
process.stdout.write(JSON.stringify({ type: 'result', is_error: false, result: 'DONE', sessionId: sid, cwd }));
`;

function fixture(t, { login = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-cli-login-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const bin = path.join(root, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'grok'), FAKE_GROK, { mode: 0o755 });
  if (login) {
    fs.mkdirSync(path.join(root, '.grok'));
    fs.writeFileSync(path.join(root, '.grok', 'auth.json'), JSON.stringify({ key: 'SECRET-LOGIN-TOKEN-should-never-leak' }));
  }
  const preload = path.join(root, 'home.cjs');
  fs.writeFileSync(preload, "require('node:os').userInfo = () => ({ homedir: process.env.HOME });");
  const log = path.join(root, 'grok-argv.json');
  const env = {
    HOME: root,
    USERPROFILE: root,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    NODE_OPTIONS: '--require="' + preload + '"',
    FAKE_GROK_LOG: log,
    FAKE_PNG_HEX: PNG.toString('hex'),
  };
  const run = (args, extra = {}) => exec(process.execPath, [cli, ...args], {
    cwd: root, env: { ...env, ...extra }, timeout: 30000,
  });
  return { root, bin, log, run };
}

test('probe-env reports a logged-in grok CLI as an image generator without reading the login file', async (t) => {
  const f = fixture(t);
  const out = path.join(f.root, 'env.json');
  const { stdout } = await f.run(['--probe-env', '--no-smoke', '--offline', '--cwd', f.root, '--out', out]);
  const report = JSON.parse(fs.readFileSync(out, 'utf8'));
  const [grok] = report.imageGenerators.cliLogins;
  assert.equal(grok.id, 'grok-cli');
  assert.equal(grok.available, true);
  assert.equal(grok.credentialSource, 'cli-login:grok');
  assert.ok(report.imageGenerators.deterministicCount >= 1);
  assert.doesNotMatch(stdout + fs.readFileSync(out, 'utf8'), /SECRET-LOGIN-TOKEN/);
});

test('--gen-image falls back to the grok CLI login when no API key exists', async (t) => {
  const f = fixture(t);
  const target = path.join(f.root, 'out', 'cover.png');
  const prompt = `A potter's "bowl" ($5) & cream`;
  const { stdout } = await f.run(['--gen-image', '--cwd', f.root, '--prompt', prompt, '--size', '1024x1536', '--out', target]);
  assert.match(stdout, /Provider=grok-cli\/image_gen@2:3 \(cli-login:grok\)/);
  assert.deepEqual(fs.readFileSync(target), PNG);
  const argv = JSON.parse(fs.readFileSync(f.log, 'utf8'));
  assert.deepEqual(argv.slice(argv.indexOf('--tools'), argv.indexOf('--tools') + 2), ['--tools', 'image_gen']);
  assert.ok(argv.includes('--output-format') && argv.includes('json'));
  const call = JSON.parse(fs.readFileSync(f.log + '.call.json', 'utf8'));
  assert.equal(call.prompt, prompt);
  assert.equal(call.aspect_ratio, '2:3');
  assert.equal(fs.existsSync(call.cwd), false, 'temporary grok working directory is removed');
});

test('--gen-assets generates spec assets through the grok CLI login', async (t) => {
  const f = fixture(t);
  const spec = path.join(f.root, 'spec.json');
  fs.writeFileSync(spec, JSON.stringify({ id: 'cover', assetManifest: [{ type: 'photo', path: 'assets/hero.jpg', size: '1536x1024', prompt: 'meringue roll' }] }));
  const assets = path.join(f.root, 'assets');
  const { stdout } = await f.run(['--gen-assets', spec, '--cwd', f.root, '--out', assets]);
  assert.match(stdout, /providers=\[grok-cli\]/);
  const manifest = JSON.parse(fs.readFileSync(path.join(assets, 'assets-manifest.json'), 'utf8'));
  assert.deepEqual(manifest.readyApiProviders, []);
  assert.deepEqual(manifest.readyCliLoginProviders, ['grok-cli']);
  assert.equal(manifest.items[0].status, 'generated');
  assert.equal(JSON.parse(fs.readFileSync(f.log + '.call.json', 'utf8')).aspect_ratio, '3:2');
});

test('a grok CLI without a login is reported but never invoked', async (t) => {
  const f = fixture(t, { login: false });
  const { stdout } = await f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', path.join(f.root, 'x.png'), '--dry-run']);
  const grok = JSON.parse(stdout).chain.find((c) => c.id === 'grok-cli');
  assert.equal(grok.ready, false);
  assert.match(grok.reason, /grok login/);
  await assert.rejects(
    f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', path.join(f.root, 'x.png')]),
    (err) => /grok login/.test(err.stderr + err.stdout),
  );
  assert.equal(fs.existsSync(f.log), false);
});

test('an XAI_API_KEY only in a project .env does not count, because the grok CLI cannot see it', async (t) => {
  const f = fixture(t, { login: false });
  fs.writeFileSync(path.join(f.root, '.env'), 'XAI_API_KEY=xai-from-dotenv\n');
  const { stdout } = await f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', path.join(f.root, 'x.png'), '--dry-run']);
  assert.equal(JSON.parse(stdout).chain.find((c) => c.id === 'grok-cli').ready, false);
  const withEnv = await f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', path.join(f.root, 'x.png'), '--dry-run'], { XAI_API_KEY: 'xai-env' });
  const grok = JSON.parse(withEnv.stdout).chain.find((c) => c.id === 'grok-cli');
  assert.equal(grok.ready, true);
  assert.equal(grok.credentialSource, 'cli-env:XAI_API_KEY');
});

test('grok CLI errors are surfaced and leave no output file', async (t) => {
  const f = fixture(t);
  const target = path.join(f.root, 'fail.png');
  await assert.rejects(
    f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', target], { FAKE_GROK_FAIL: '1' }),
    (err) => /grok-cli: .*quota exceeded/.test(err.stderr + err.stdout),
  );
  assert.equal(fs.existsSync(target), false);
});

test('a strict image-providers policy excludes the grok CLI', async (t) => {
  const f = fixture(t);
  const global = path.join(f.root, '.config', 'gestalt');
  fs.mkdirSync(global, { recursive: true });
  fs.writeFileSync(path.join(global, 'image-providers.json'), JSON.stringify({
    mode: 'strict',
    providers: [{ id: 'corp', baseUrl: 'https://images.example.com/v1', envVars: ['CORP_IMAGE_KEY'], models: ['m1'] }],
  }));
  const { stdout } = await f.run(['--gen-image', '--cwd', f.root, '--prompt', 'x', '--out', path.join(f.root, 'x.png'), '--dry-run']);
  assert.ok(!JSON.parse(stdout).chain.some((c) => c.id === 'grok-cli'));
});
