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

const PNG = Buffer.concat([
  Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4b30000000049454e44ae426082', 'hex'),
  Buffer.alloc(512),
]);

// Fake rembg that truncates its output before reading its input, like the real CLI.
const FAKE_REMBG = `#!/usr/bin/env node
const fs = require('node:fs');
const [, , , input, output] = process.argv;
fs.closeSync(fs.openSync(output, 'w'));
const src = fs.readFileSync(input);
if (src.length === 0) process.exit(1);
fs.writeFileSync(output, src);
`;

test('rembg in-place cutouts keep the source image intact', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestalt-rembg-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const bin = path.join(root, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'rembg'), FAKE_REMBG, { mode: 0o755 });
  const img = path.join(root, 'subject.png');
  fs.writeFileSync(img, PNG);
  const { stdout } = await exec(process.execPath, [cli, '--cutout', img, '--out', img], {
    cwd: root,
    env: { HOME: root, PATH: `${bin}${path.delimiter}${process.env.PATH}` },
    timeout: 30000,
  });
  assert.match(stdout, /method=rembg/);
  assert.deepEqual(fs.readFileSync(img), PNG);
  assert.deepEqual(fs.readdirSync(root).filter((n) => n.includes('.rembg-')), []);
});
