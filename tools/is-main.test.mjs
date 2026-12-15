import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isMain } from './is-main.mjs';

test('CLI entry point detection respects native flags and handles Node without import.meta.main', () => {
  const file = fileURLToPath(import.meta.url);
  const meta = { url: import.meta.url };
  assert.equal(isMain({ ...meta, main: false }, file), false);
  assert.equal(isMain({ ...meta, main: true }, '-'), true);
  assert.equal(isMain(meta, file), true);
  assert.equal(isMain(meta, fileURLToPath(new URL('is-main.mjs', import.meta.url))), false);
  assert.equal(isMain(meta, '-'), false);
});

test('readability CLI runs directly and stays quiet on import', () => {
  for (const [args, expected] of [
    [['tools/verify-readability.mjs', '--help'], /--workshops/],
    [['--input-type=module', '-e', "import './tools/verify-readability.mjs'"], /^$/],
  ]) {
    const result = spawnSync(process.execPath, args, { cwd: new URL('../', import.meta.url), encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, expected);
  }
});
