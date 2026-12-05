import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCourseExamples, readCourseExamples } from './course-examples.mjs';

const courseDir = fileURLToPath(new URL('../content/docs/course/', import.meta.url));

function listProblemPages() {
  const problems = [];
  for (let w = 0; w <= 9; w += 1) {
    const weekDir = join(courseDir, `week${w}`);
    for (const file of readdirSync(weekDir).filter((f) => f !== 'index.mdx' && f.endsWith('.mdx')).sort()) {
      problems.push({
        rel: `course/week${w}/${file}`,
        abs: join(weekDir, file),
      });
    }
  }
  return problems;
}

function countExamplesInMarkdown(source) {
  const normalized = source.replace(/\r\n?/g, '\n');
  const section = normalized.match(/(?:^|\n)## 実行例[ \t]*\n([\s\S]*?)(?=\n## |$)/)?.[1] ?? '';
  const headings = section.match(/^###\s+例\d+/gm);
  if (headings && headings.length > 0) return headings.length;
  // Without ### 例N headings, every example has exactly one output heading line.
  const outputs = section.match(/^(?:\*\*)?(?:出力|期待される出力|標準出力)(?:\*\*)?[ \t]*$/gm);
  return outputs ? outputs.length : 0;
}

test('all 46 course problem pages parse execution examples matching page counts', () => {
  const problems = listProblemPages();
  assert.equal(problems.length, 46);

  for (const { rel, abs } of problems) {
    const source = readFileSync(abs, 'utf8');
    const vizMatch = source.match(/<Viz\b[\s\S]*?\/>/);
    assert.ok(vizMatch, `${rel}: <Viz> tag required`);
    const fromMatch = vizMatch[0].match(/\bfrom="([^"]+)"/);
    assert.ok(fromMatch, `${rel}: <Viz> must set from="..."`);
    assert.equal(fromMatch[1], rel, `${rel}: <Viz from> must reference its own page`);

    const examples = readCourseExamples(fromMatch[1]);
    const expectedCount = countExamplesInMarkdown(source);
    assert.equal(
      examples.length,
      expectedCount,
      `${rel}: parsed example count (${examples.length}) must match ## 実行例 count (${expectedCount})`,
    );
    assert.ok(examples.length >= 2, `${rel}: should have at least 2 examples`);
    for (const ex of examples) {
      assert.ok(ex.label, `${rel}: label required`);
      assert.ok(ex.outputLines.length >= 1, `${rel} ${ex.label}: outputLines required`);
      if (!ex.inputMissing && !ex.inputEmpty) {
        assert.ok(ex.inputLines.length >= 1, `${rel} ${ex.label}: inputLines required`);
      }
    }
  }
});

test('problem page <Viz> props contain no formulas, comparison expressions, or hand-copied example arrays', () => {
  const problems = listProblemPages();
  // Disallow arithmetic/comparison expressions inside problem Viz props.
  const formulaPatterns = [
    /[×÷＋＝]/,
    /(?:^|[^\w-])(?:==|!=|>=|<=)(?:[^\w-]|$)/,
    /\d\s*[<>]\s*\d/,
    /\d\s*[-+*/]\s*\d+\s*[=＝]/,
  ];
  const forbiddenProps = [
    /\bpartsByExample\b/,
    /\bturnsByExample\b/,
    /\bactiveRowsByExample\b/,
  ];

  for (const { rel, abs } of problems) {
    const source = readFileSync(abs, 'utf8');
    const vizBlock = source.match(/<Viz\b[\s\S]*?\/>/)?.[0] ?? '';
    const propsBlock = vizBlock.match(/props=\{\{([\s\S]*?)\}\}/)?.[1] ?? '';
    assert.ok(propsBlock.length > 0, `${rel}: <Viz> props required`);

    for (const pattern of formulaPatterns) {
      assert.equal(
        pattern.test(propsBlock),
        false,
        `${rel}: formula or comparison expression found in <Viz> props (${pattern}):\n${propsBlock}`,
      );
    }
    for (const prop of forbiddenProps) {
      assert.equal(
        prop.test(propsBlock),
        false,
        `${rel}: hand-copied per-example prop (${prop}) must not be used in <Viz> props`,
      );
    }
  }
});

test('preserves spaces, empty lines, and file inputs/outputs verbatim', () => {
  const umbrella = readCourseExamples('course/week0/umbrella-tag.mdx');
  assert.deepEqual(umbrella[0].inputLines, ['  ひなた  ']);
  assert.deepEqual(umbrella[0].outputLines, ['持ち主の名前を入力してください。', 'かさ札[ひなた]']);

  const snackVotes = readCourseExamples('course/week2/snack-votes.mdx');
  assert.deepEqual(snackVotes[1].inputLines, ['  ラムネ  ', 'クッキー', '', 'おわり']);

  const labelCheck = readCourseExamples('course/week5/label-check.mdx');
  assert.deepEqual(labelCheck[2].inputLines, ['', '']);
  assert.deepEqual(labelCheck[2].outputLines, ['OK']);

  const stepSummary = readCourseExamples('course/week9/step-summary.mdx');
  assert.deepEqual(stepSummary[1].inputLines, ['']);
  assert.deepEqual(stepSummary[1].outputLines, ['記録なし']);

  const noticeCopy = readCourseExamples('course/week6/notice-copy.mdx');
  assert.equal(noticeCopy[0].inputFileName, 'notes.txt');
  assert.deepEqual(noticeCopy[0].inputLines, [' 受付は入口です ', ' ごみは持ち帰りましょう']);
  assert.equal(noticeCopy[0].outputFileName, 'notice.txt');
  assert.deepEqual(noticeCopy[0].outputFileLines, ['受付は入口です', 'ごみは持ち帰りましょう']);
  assert.equal(noticeCopy[1].inputEmpty, true);
  assert.equal(noticeCopy[1].outputFileEmpty, true);
  assert.equal(noticeCopy[2].inputMissing, true);
});

test('parseCourseExamples and readCourseExamples throw on missing or unreadable examples', () => {
  assert.throws(() => parseCourseExamples('# title\n\n## 問題\ntext\n'));
  assert.throws(() => parseCourseExamples('## 実行例\n\n本文のみ\n\n## ヒント\n'));
  assert.throws(() => readCourseExamples('course/week0/does-not-exist.mdx'));
  // An unclosed fence must not swallow the rest of the page as example text.
  assert.throws(() => parseCourseExamples('## 実行例\n\n### 例1\n\n入力\n\n```text\n3\n'), /閉じていません/);
});

test('a closing fence needs only backticks and at least the opening length', () => {
  const source = '## 実行例\n\n### 例1\n\n入力\n\n````text\n```\n3\n````\n\n出力\n\n```text\nok\n```\n';
  const [example] = parseCourseExamples(source);
  assert.deepEqual(example.inputLines, ['```', '3']);
});
