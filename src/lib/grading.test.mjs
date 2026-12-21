import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combineVariantRuns, gradeOutput, joinVariantOutputs, normalizeOutput, parseVariants, variantSource } from './grading.mjs';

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

test('reads variants that run the same answer with different symbols', () => {
  assert.deepEqual(parseVariants('[{"label":"A","define":"TRIAL"},{"label":"B"}]'),
    [{ label: 'A', define: 'TRIAL' }, { label: 'B' }]);
  assert.throws(() => parseVariants('[{"label":"A"}]'), /2 件以上/);
  assert.throws(() => parseVariants('[{"label":"A","define":"TRI AL"},{"label":"B"}]'), /1 件目/);
  assert.throws(() => parseVariants('[{"label":"A"},{"label":""}]'), /2 件目/);
});

test('prepends #define only for variants that name a symbol', () => {
  assert.equal(variantSource('\uFEFFConsole.WriteLine(1);', { label: 'A', define: 'TRIAL' }), '#define TRIAL\nConsole.WriteLine(1);');
  assert.equal(variantSource('Console.WriteLine(1);', { label: 'B' }), 'Console.WriteLine(1);');
});

test('joins each output under its label and keeps empty output empty', () => {
  const variants = [{ label: 'A', define: 'X' }, { label: 'B' }];
  assert.equal(joinVariantOutputs(variants, ['1 \r\n', '2\n\n']), '[A]\n1\n\n[B]\n2');
  assert.equal(joinVariantOutputs(variants, ['', '\n']), '');
  assert.equal(joinVariantOutputs(variants, ['', '2']), '[A]\n\n\n[B]\n2');
});

test('combines runs and moves diagnostics back to the learner lines', () => {
  const variants = [{ label: 'A', define: 'X' }, { label: 'B' }];
  const warning = { severity: 'warning', id: 'CS0219', message: 'm', line: 3, column: 5 };
  const combined = combineVariantRuns(variants, [
    { ok: true, stdout: 'a', stderr: '', diagnostics: [{ ...warning, line: 4 }], timedOut: false, elapsedMs: 10 },
    { ok: false, stdout: 'b', stderr: 'boom\n', diagnostics: [warning], timedOut: true, elapsedMs: 5 },
  ]);
  assert.deepEqual(combined, {
    ok: false, stdout: '[A]\na\n\n[B]\nb', stderr: '[B]\nboom', diagnostics: [warning], timedOut: true, elapsedMs: 15,
  });
});
