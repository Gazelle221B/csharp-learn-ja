import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getProblemRunOptions, gradeProblemCase, parseProblemTests } from './problem-grading.mjs';

test('checks stdout and collected files with the same normalization', () => {
  const [testCase] = parseProblemTests(JSON.stringify([{
    name: '集計',
    stdin: '1\n',
    files: { 'data.csv': '1,2\n' },
    expected: '合計 3\n',
    expectedFiles: { 'out/result.txt': '3\n' },
  }]));
  assert.deepEqual(getProblemRunOptions(testCase), {
    files: testCase.files,
    collectFiles: ['out/result.txt'],
  });
  assert.deepEqual(gradeProblemCase(testCase, {
    ok: true,
    stdout: '合計 3 \r\n\r\n',
    files: { 'out/result.txt': '3 \r\n\r\n' },
  }), { passed: true, mismatches: [] });
});

test('returns line diffs and distinguishes a missing file from an empty one', () => {
  const result = gradeProblemCase(
    { name: '出力', expected: 'old', expectedFiles: { 'empty.txt': '', 'result.txt': 'old' } },
    { ok: true, stdout: 'new', files: { 'result.txt': 'new' } },
  );
  assert.equal(result.passed, false);
  assert.deepEqual(result.mismatches.map(({ name, actual }) => [name, actual]), [
    ['標準出力', 'new'], ['empty.txt', null], ['result.txt', 'new'],
  ]);
  for (const index of [0, 2]) {
    assert.deepEqual(result.mismatches[index].diff, [
      { kind: 'removed', text: 'old' }, { kind: 'added', text: 'new' },
    ]);
  }
});

test('a failed run cannot pass with matching output', () => {
  const testCase = { name: '空の出力', expected: '' };
  assert.equal(gradeProblemCase(testCase, { ok: false, stdout: '' }).passed, false);
  assert.throws(() => parseProblemTests('[]'));
  assert.throws(() => parseProblemTests('[{"name":"ファイル","expected":"","files":{"data":42}}]'));
});
