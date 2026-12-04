import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeOutput, normalizeOutput } from './grading.mjs';

test('normalizes line endings, trailing whitespace and final blank lines', () => {
  assert.equal(normalizeOutput('  甲 \t\r\n\t\r乙  \r\n \r\n'), '  甲\n\n乙');
  assert.equal(normalizeOutput('\t\r\n  \n'), '');
  assert.deepEqual(gradeOutput('42\n', '42 \r\n\r\n'), { correct: true, diff: [] });
});

test('keeps leading whitespace and interior blank lines significant', () => {
  assert.equal(gradeOutput('  42', '42').correct, false);
  assert.equal(gradeOutput('a\n\nb', 'a\nb').correct, false);
  assert.equal(gradeOutput('a  b', 'a b').correct, false);
});

test('aligns common lines on either side of a change', () => {
  assert.deepEqual(gradeOutput('first\nold\nlast', 'first\nnew\nextra\nlast'), {
    correct: false,
    diff: [
      { kind: 'equal', text: 'first' },
      { kind: 'removed', text: 'old' },
      { kind: 'added', text: 'new' },
      { kind: 'added', text: 'extra' },
      { kind: 'equal', text: 'last' },
    ],
  });
});

test('handles missing or unexpected output', () => {
  assert.deepEqual(gradeOutput('42', '').diff, [{ kind: 'removed', text: '42' }]);
  assert.deepEqual(gradeOutput('', '42').diff, [{ kind: 'added', text: '42' }]);
});

test('bounds the work for large outputs while retaining both sets of lines', () => {
  const expected = 'old\n'.repeat(1100);
  const actual = 'new\n'.repeat(1100);
  const result = gradeOutput(expected, actual);
  assert.equal(result.correct, false);
  assert.equal(result.diff.length, 2200);
  assert.deepEqual(result.diff[0], { kind: 'removed', text: 'old' });
  assert.deepEqual(result.diff.at(-1), { kind: 'added', text: 'new' });
});
