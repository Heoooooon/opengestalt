import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const cli = fileURLToPath(new URL('../skills/gestalt-send/scripts/gestalt-rl.mjs', import.meta.url));

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const local = path.join(root, '.gestalt');
  const global = path.join(root, '.config', 'gestalt');
  fs.mkdirSync(local);
  fs.mkdirSync(global, { recursive: true });
  // Harness home discovery should see only this fixture, including the OS account fallback.
  const preload = path.join(root, 'home.cjs');
  fs.writeFileSync(preload, "require('node:os').userInfo = () => ({ homedir: process.env.HOME });");
  const run = (args, env = {}) => exec(process.execPath, [cli, ...args], {
    cwd: root, env: { HOME: root, USERPROFILE: root, PATH: process.env.PATH, NODE_OPTIONS: '--require="' + preload + '"', ...env },
    timeout: 15000,
  });
  const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value));
  const policy = (router, mode = 'strict') => write(path.join(global, 'image-providers.json'), { mode, providers: [router] });
  const spec = path.join(root, 'spec.json');
  const assets = path.join(root, 'assets');
  write(spec, { id: 'cover', assetManifest: [{ type: 'image', path: 'cover.png', prompt: "A potter's bowl ($5)", size: '1024x1024' }] });
  const batch = async (args, env) => {
    await run(['--gen-assets', spec, '--cwd', root, '--out', assets, ...args], env);
    return JSON.parse(fs.readFileSync(path.join(assets, 'assets-manifest.json')));
  };
  return { root, global, local, preload, run, write, policy, batch };
}

async function serve(t, handler, host = '127.0.0.1') {
  const server = http.createServer(handler);
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, host, resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve) => server.close(resolve));
  });
  return 'http://' + (host.includes(':') ? '[' + host + ']' : host) + ':' + server.address().port;
}
const router = { id: 'local', envVars: ['ROUTER_KEY'], models: ['first', 'second'], baseUrl: 'http://127.0.0.1' };
const env = { ROUTER_KEY: 'abc' };
const dry = ['--gen-image', '--dry-run'];
const live = ['--gen-image', '--prompt', 'bowl', '--out', 'result.png'];

test('project models and direct overrides use the effective allowlist', async (t) => {
  const f = fixture(t);
  f.policy(router);
  const project = (models) => f.write(path.join(f.local, 'image-providers.json'), { mode: 'prepend', providers: [{ id: 'local', models }] });
  project(['third']);
  assert.equal(JSON.parse((await f.run(dry, env)).stdout).providerPolicy, 'error');
  project(['second']);
  const selection = ['--provider', 'local', '--model', 'first'];
  const report = JSON.parse((await f.run([...dry, ...selection], env)).stdout);
  assert.equal(report.providerPolicy, 'strict');
  assert.deepEqual(report.chain[0].models, ['second']);
  assert.equal(report.configuredCount, 0);
  await assert.rejects(f.run([...live, ...selection], env), /approved/);
  assert.equal((await f.batch([...selection, '--dry-run'], env)).items[0].status, 'blocked');
});

test('invalid config diagnostics omit input and require a boolean plaintext exception', async (t) => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.global, 'image-providers.json'), 'sensitive-invalid-document');
  const { stdout } = await f.run(['--probe-env', '--offline', '--no-smoke']);
  assert.equal(JSON.parse(stdout).imageGenerators.mode, 'error');
  assert.ok(!stdout.includes('sensitive-invalid-document'));
  f.policy({ ...router, allowPlaintextHttp: 'false' });
  assert.equal(JSON.parse((await f.run(dry)).stdout).providerPolicy, 'error');
});

test('Pi short mixed-case env reference is used and short upstream secrets are removed', async (t) => {
  const f = fixture(t);
  let header;
  const origin = await serve(t, (req, res) => {
    header = req.headers.authorization;
    res.writeHead(401);
    res.end(JSON.stringify({ error: { message: 'abc' } }));
  });
  const pi = path.join(f.root, '.pi/agent');
  fs.mkdirSync(pi, { recursive: true });
  f.write(path.join(pi, 'models.json'), { providers: { fixture: { apiKey: 'kY', baseUrl: origin } } });
  f.policy({ id: 'test', piProvider: 'fixture', models: ['model'] });
  const result = await f.batch([], { kY: 'abc' });
  assert.equal(header, 'Bearer abc');
  assert.equal(result.items[0].status, 'failed');
  assert.match(result.items[0].error, /REDACTED/);
  assert.ok(!result.items[0].error.includes('abc'));
});

test('batch and dry-run share built-in aliases and model compatibility', async (t) => {
  const f = fixture(t);
  for (const [id, key] of [['fal', 'FAL_API_KEY'], ['gemini', 'GOOGLE_GENAI_API_KEY']]) {
    const args = ['--provider', id];
    const vars = { [key]: 'fixture' };
    assert.deepEqual((await f.batch([...args, '--dry-run'], vars)).readyApiProviders, [id]);
    assert.equal(JSON.parse((await f.run([...dry, ...args], vars)).stdout).configuredCount, 1);
  }
  for (const [id, key] of [['fal', 'FAL_KEY'], ['bfl', 'BFL_API_KEY']]) {
    const args = ['--provider', id, '--model', 'custom'];
    const vars = { [key]: 'fixture' };
    assert.equal((await f.batch([...args, '--dry-run'], vars)).items[0].status, 'blocked');
    assert.equal(JSON.parse((await f.run([...dry, ...args], vars)).stdout).configuredCount, 0);
  }
});

test('manifest instructions preserve prompt contents as one argument', async (t) => {
  const f = fixture(t);
  const { items: [job] } = await f.batch(['--dry-run']);
  assert.ok(job.suggestedArgv.includes('--prompt=' + job.prompt));
  if (process.platform !== 'win32') {
    const command = 'set -- ' + job.suggestedCli + '; printf "%s\\0" "$@"';
    const { stdout } = await exec('/bin/sh', ['-c', command]);
    assert.deepEqual(stdout.split('\0').slice(0, -1), job.suggestedArgv);
  }
});

test('downloads accept the approved local origin, restrict each redirect and bound responses', async (t) => {
  const f = fixture(t);
  fs.appendFileSync(f.preload, `
    const dns = require('node:dns');
    const lookup = dns.lookup;
    dns.lookup = (name, options, cb) => lookup(name === 'image.example' ? 'localhost' : name, options, cb);`);
  let action = 'image';
  let requestCount = 0;
  const origin = await serve(t, (req, res) => {
    requestCount++;
    if (req.url === '/v1/images/generations') {
      if (action === 'large-json') res.setHeader('content-length', 100 * 1024 * 1024);
      res.end(JSON.stringify({ data: [{ url: origin + '/asset' }] }));
    } else if (action === 'redirect') {
      res.writeHead(302, { location: origin.replace('127.0.0.1', 'image.example') + '/elsewhere' });
      res.end();
    } else {
      if (action === 'large-image') res.setHeader('content-length', 33 * 1024 * 1024);
      res.end('image-bytes');
    }
  });
  f.policy({ ...router, baseUrl: origin, models: ['first'] });
  await f.run(live, env);
  assert.equal(fs.readFileSync(path.join(f.root, 'result.png'), 'utf8'), 'image-bytes');
  requestCount = 0;
  action = 'redirect';
  await assert.rejects(f.run(live, env), /address policy/);
  assert.equal(requestCount, 2);
  for (action of ['large-json', 'large-image']) await assert.rejects(f.run(live, env), /size limit/);
});

test('IPv6 loopback router works with a literal URL', async (t) => {
  const f = fixture(t);
  let origin;
  try {
    origin = await serve(t, (_, res) => res.end(JSON.stringify({ data: [{ b64_json: 'aW1n' }] })), '::1');
  } catch (err) {
    if (['EAFNOSUPPORT', 'EADDRNOTAVAIL'].includes(err.code)) return t.skip('IPv6 loopback unavailable');
    throw err;
  }
  f.policy({ ...router, baseUrl: origin });
  await f.run(live, env);
  assert.equal(fs.readFileSync(path.join(f.root, 'result.png'), 'utf8'), 'img');
});

test('project archive suppresses a global rule and permits explicit project reactivation', async (t) => {
  const f = fixture(t);
  const rule = { ruleId: 'archived', domain: 'web' };
  f.write(path.join(f.global, 'playbook.json'), { activeInsights: [rule, { ruleId: 'active' }], archived: [] });
  const probe = async () => JSON.parse((await f.run(['--probe-env', '--offline', '--no-smoke'])).stdout).playbook;
  f.write(path.join(f.local, 'playbook.json'), { activeInsights: [], archived: [rule] });
  assert.deepEqual((await probe()).activePlaybookInsights.map((r) => r.ruleId), ['active']);
  f.write(path.join(f.local, 'playbook.json'), { activeInsights: [rule], archived: [rule] });
  assert.equal((await probe()).archivedCount, 0);
});

test('installer rejects missing option values and deduplicates aliased targets', async (t) => {
  const f = fixture(t);
  for (const name of ['--targets', '--source', '--anchors-dir']) {
    await assert.rejects(f.run(['--install-skills', name]), /Missing path/);
    await assert.rejects(f.run(['--install-skills', name, '--dry-run']), /Missing path/);
  }
  const target = path.join(f.root, 'target');
  const alias = path.join(f.root, 'alias');
  fs.mkdirSync(target);
  fs.symlinkSync(target, alias, 'dir');
  const report = JSON.parse((await f.run(['--install-skills', '--copy', '--targets', target + ',' + alias])).stdout);
  assert.equal(report.targetsCount, 1);
  assert.ok(fs.statSync(path.join(target, 'gestalt-init/SKILL.md')).isFile());
});

test('next installer restores interrupted replacement before evaluating --force', async (t) => {
  const f = fixture(t);
  const target = path.join(f.root, 'target');
  const skill = path.join(target, 'gestalt-init');
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'user.txt'), 'keep');
  fs.appendFileSync(f.preload, `
    if (process.env.INTERRUPT_INSTALL) {
      const fs = require('node:fs');
      const rename = fs.renameSync;
      fs.renameSync = (a, b) => {
        rename(a, b);
        if (require('node:path').basename(require('node:path').dirname(b)) === 'backups') process.exit(87);
      };
    }`);
  const args = ['--install-skills', '--targets', target];
  await assert.rejects(f.run([...args, '--force'], { INTERRUPT_INSTALL: '1' }), { code: 87 });
  await f.run(args);
  assert.equal(fs.readFileSync(path.join(skill, 'user.txt'), 'utf8'), 'keep');
  assert.ok(!fs.readdirSync(target).some((name) => name.startsWith('.gestalt-install-')));
});

test('anchor source must resolve inside its selected directory', async (t) => {
  const f = fixture(t);
  const src = path.join(f.root, 'anchors');
  fs.mkdirSync(src);
  const outside = path.join(f.root, 'outside.png');
  fs.writeFileSync(outside, 'outside');
  fs.symlinkSync(outside, path.join(src, 'cover.png'));
  await assert.rejects(f.run(['--install-skills', '--anchors-dir', src, '--targets', path.join(f.root, 'skills'), '--dry-run']), /inside --anchors-dir/);
  assert.ok(!fs.existsSync(path.join(f.global, 'anchors/cover.png')));
});

test('an image transfer has one deadline while data keeps arriving', async (t) => {
  const f = fixture(t);
  // Scale just the production download deadline down for the fixture.
  fs.appendFileSync(f.preload, `
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    AbortSignal.timeout = (ms) => timeout(ms === 30000 ? 100 : ms);
  `);
  let streamed = false;
  const origin = await serve(t, (req, res) => {
    if (req.url === '/v1/images/generations') {
      res.end(JSON.stringify({ data: [{ url: origin + '/stream' }] }));
      return;
    }
    streamed = true;
    const interval = setInterval(() => res.write('a'), 10);
    const end = setTimeout(() => res.end(), 1000);
    res.on('close', () => { clearInterval(interval); clearTimeout(end); });
  });
  f.policy({ ...router, baseUrl: origin, models: ['first'] });
  await assert.rejects(f.run(live, env), /abort|timeout/i);
  assert.ok(streamed);
});

test('credentials are sent to a local-name HTTP router only after a private address check', async (t) => {
  const f = fixture(t);
  fs.appendFileSync(f.preload, `
    const dns = require('node:dns');
    const lookup = dns.lookup;
    dns.lookup = (name, options, cb) => {
      if (name !== 'router.local') return lookup(name, options, cb);
      const ip = '192.0.2.1';
      cb(null, options.all ? [{ address: ip, family: 4 }] : ip, 4);
    };`);
  f.policy({ ...router, baseUrl: 'http://router.local', models: ['first'] });
  await assert.rejects(f.run(live, env), /address policy/);
});
