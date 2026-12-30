import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const cli = path.resolve('bin/env-example-drift.js');

async function fixture(example, env) {
  const dir = await mkdtemp(path.join(tmpdir(), 'env-example-drift-'));
  await writeFile(path.join(dir, '.env.example'), example);
  await writeFile(path.join(dir, '.env'), env);
  return dir;
}

test('prints help', () => {
  const result = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: env-example-drift/);
});

test('passes when keys match', async () => {
  const dir = await fixture('DATABASE_URL=\nPORT=3000\n', 'PORT=1234\nDATABASE_URL=x\n');
  const result = spawnSync(process.execPath, [cli], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /2 variables OK/);
});

test('fails when keys drift', async () => {
  const dir = await fixture('DATABASE_URL=\nPORT=3000\n', 'DATABASE_URL=x\nDEBUG=true\n');
  const result = spawnSync(process.execPath, [cli], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing in \.env: PORT/);
  assert.match(result.stderr, /Missing in \.env\.example: DEBUG/);
});

function run(dir, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' });
}

test('does not read names inside a quoted value of several lines', async () => {
  for (const quote of ['"', "'", '`']) {
    const dir = await fixture('KEY=\nPORT=\n', `KEY=${quote}-----BEGIN KEY-----\nbm90YWtleQ=\nexport INNER=1\n-----END KEY-----${quote} # note\nPORT=1\n`);
    const result = run(dir);
    assert.equal(result.stderr, '');
    assert.match(result.stdout, /2 variables OK/);
  }
});

test('finds the names after a quoted value', async () => {
  const values = ['"a \\" b"', '"C:\\dir\\"', '"never closed', '"closed" then more', "it's", '# "comment', '""'];
  for (const value of values) {
    const dir = await fixture('A=\n', `A=${value}\nB="x"\n`);
    assert.equal(run(dir).stderr, 'Missing in .env.example: B\n', value);
  }
});

test('reads names with dots, hyphens and leading digits', async () => {
  const dir = await fixture('app.name=\nmy-key=\n2FA_KEY=\nPORT=\n', 'PORT=1\n');
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'Missing in .env: 2FA_KEY, app.name, my-key\n');
});

test('reads a colon followed by a space', async () => {
  const dir = await fixture('PORT: 3000\nHOST:\nnot:this\n', '');
  assert.equal(run(dir).stderr, 'Missing in .env: HOST, PORT\n');
});

test('reads all line endings and a byte order mark', async () => {
  const dir = await fixture('\uFEFFA=1\r\nB=2\rC=3\n', 'D=1');
  assert.equal(run(dir).stderr, 'Missing in .env: A, B, C\nMissing in .env.example: D\n');
});

test('stops on a UTF-16 file', async () => {
  const dir = await fixture(Buffer.from('\uFEFFA=1\r\n', 'utf16le'), Buffer.from('\uFEFFB=1\r\n', 'utf16le'));
  const result = run(dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\.env(\.example)? is not UTF-8 text/);
});

test('names the option or path that is wrong', async () => {
  const dir = await fixture('A=\n', 'A=\n');
  for (const option of ['--example', '--env']) {
    for (const args of [[option], [option, '']]) {
      const result = run(dir, ...args);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `env-example-drift: ${option} needs a file name\n`);
    }
  }
  assert.equal(run(dir, '--env', '.').stderr, 'env-example-drift: . is a folder, not a file\n');
});
