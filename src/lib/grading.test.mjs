import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  combineVariantRuns, gradeOutput, joinVariantOutputs, normalizeOutput, parseVariants, restoreVariantLines, timedOutLabels,
  variantSource,
} from './grading.mjs';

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

test('combines runs, moves diagnostics back to the learner lines and merges the same diagnostic', () => {
  const variants = [{ label: 'A', define: 'X' }, { label: 'B' }];
  const warning = { severity: 'warning', id: 'CS0219', message: 'm', line: 3, column: 5 };
  const combined = combineVariantRuns(variants, [
    { ok: true, stdout: 'a', stderr: '', diagnostics: [{ ...warning, line: 4 }], timedOut: false, elapsedMs: 10 },
    { ok: false, stdout: 'b', stderr: 'boom\n', diagnostics: [warning], timedOut: false, elapsedMs: 5 },
  ]);
  assert.deepEqual(combined, {
    ok: false, stdout: '[A]\na\n\n[B]\nb', stderr: '[B]\nboom', diagnostics: [{ ...warning, message: '[A・B] m' }],
    timedOut: false, elapsedMs: 15,
  });
});

test('names the run of a compile error that only one run has', () => {
  const variants = [{ label: 'TRIAL あり', define: 'TRIAL' }, { label: 'TRIAL なし' }];
  const error = { severity: 'error', id: 'CS0103', message: "The name 'x' does not exist", line: 12, column: 9 };
  const combined = combineVariantRuns(variants, [
    { ok: false, stdout: '', stderr: '', diagnostics: [{ ...error, line: 13 }], timedOut: false },
    { ok: true, stdout: 'b', stderr: '', diagnostics: [], timedOut: false },
  ]);
  assert.deepEqual(combined.diagnostics, [{ ...error, message: "[TRIAL あり] The name 'x' does not exist" }]);
  assert.equal(combined.stdout, '[TRIAL あり]\n\n\n[TRIAL なし]\nb');
});

test('names the run that timed out', () => {
  const variants = [{ label: 'TRIAL あり', define: 'TRIAL' }, { label: 'TRIAL なし' }];
  const results = [
    { ok: true, stdout: 'a', stderr: '', diagnostics: [], timedOut: false },
    { ok: false, stdout: '', stderr: '', diagnostics: [], timedOut: true },
  ];
  const combined = combineVariantRuns(variants, results);
  assert.equal(combined.timedOut, true);
  assert.equal(combined.stderr, '[TRIAL なし]\n実行時間の上限に達しました。');
  assert.deepEqual(timedOutLabels(variants, results), ['TRIAL なし']);
  assert.deepEqual(timedOutLabels(variants, [results[0], results[0]]), []);
});

test('moves the line of an exception back to the learner line', () => {
  const variants = [{ label: 'TRIAL あり', define: 'TRIAL' }, { label: 'TRIAL なし' }];
  const trace = (line) => `System.InvalidOperationException: x\n  at Order() in Program.cs:line ${line}\n  at Program.cs:line 6`;
  const combined = combineVariantRuns(variants, [
    { ok: false, stdout: '', stderr: trace(13), diagnostics: [], timedOut: false },
    { ok: false, stdout: '', stderr: trace(12), diagnostics: [], timedOut: false },
  ]);
  assert.equal(combined.stderr, `[TRIAL あり]\n${trace(12).replace('line 6', 'line 5')}\n\n[TRIAL なし]\n${trace(12)}`);
});

test('moves line numbers in build logs and stack traces only for variants that added a line', () => {
  const trial = { label: 'A', define: 'TRIAL' };
  const log = 'G:\\code\\ex1.cs(3,5): error CS0103: x\n   at Program.<Main>$(String[] args) in G:\\code\\ex1.cs:line 13\n';
  assert.equal(restoreVariantLines(log, trial, 'ex1.cs'),
    'G:\\code\\ex1.cs(2,5): error CS0103: x\n   at Program.<Main>$(String[] args) in G:\\code\\ex1.cs:line 12\n');
  assert.equal(restoreVariantLines(log, { label: 'B' }, 'ex1.cs'), log);
  // ほかのファイルの名前や、行番号でない数は変えない
  assert.equal(restoreVariantLines('myex1.cs(3,5) ex2.cs(3,5) 13 行', trial, 'ex1.cs'), 'myex1.cs(3,5) ex2.cs(3,5) 13 行');
  assert.equal(restoreVariantLines('in Program.cs:line 1', trial), 'in Program.cs:line 1');
});
