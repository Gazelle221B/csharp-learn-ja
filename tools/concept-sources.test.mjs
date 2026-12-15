import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLesson } from './concept-sources.mjs';

test('collects C# fences, inline code, linked labels and both exercise files', () => {
  const source = [
    '---', 'title: はじめて', 'sidebar:', '  order: 3', '---',
    'import { Run, Exercise } from "./components";', '',
    '[インスタンス](../objects/) と `foreach`。', '',
    '```csharp', 'foreach (var item in items) { }', '```', '',
    '```text', 'class is expected output', '```', '',
    '<Run src="lesson/demo.cs" />', '',
    '<Exercise starter="lesson/start.cs" solution="lesson/end.cs">',
    '```cs', 'int[] a = [];', '```', '</Exercise>',
  ].join('\r\n');
  const result = parseLesson(source, 'lesson.mdx');
  assert.equal(result.title, 'はじめて');
  assert.equal(result.order, 3);
  assert.deepEqual(result.code.map(({ text, line, kind }) => ({ text, line, kind })), [
    { text: 'foreach', line: 8, kind: 'inline' },
    { text: 'foreach (var item in items) { }', line: 11, kind: 'fence' },
    { text: 'int[] a = [];', line: 22, kind: 'fence' },
  ]);
  assert.deepEqual(result.references, [
    { path: 'lesson/demo.cs', kind: 'run', line: 18 },
    { path: 'lesson/start.cs', kind: 'starter', line: 20 },
    { path: 'lesson/end.cs', kind: 'solution', line: 20 },
  ]);
  assert.deepEqual(result.prose.find(({ link }) => link), {
    file: 'lesson.mdx', line: 8, kind: 'text', text: 'インスタンス', link: '../objects/',
  });
  assert.ok(result.prose.every(({ text }) => !text.includes('../objects/')));
});

test('reads quiz questions, choices, explanations and hints without evaluating expressions', () => {
  const source = [
    '<Quiz questions={[',
    '  { q: "`if` は何？", choices: ["`foreach`", "`Console.WriteLine(\\\"x\\\");`"], answer: 0, explain: "前半\\n`await` を使います。" },',
    '  { q: "次の問題", choices: ["甲", "乙"], answer: 0, explain: "解説" }',
    ']} />', '',
    '<Problem starter={"lesson/start.cs"} solution="lesson/end.cs" hints={["`List<int>` を使います。"]} />',
  ].join('\n');
  const result = parseLesson(source, 'quiz.mdx');
  assert.equal(result.quizCount, 1);
  assert.equal(result.quizQuestions, 2);
  assert.deepEqual(result.quizPrompts.map(({ text, line }) => [text, line]), [['`if` は何？', 2], ['次の問題', 3]]);
  assert.deepEqual(result.code.map(({ text, line, kind }) => ({ text, line, kind })), [
    { text: 'if', line: 2, kind: 'quiz' },
    { text: 'foreach', line: 2, kind: 'quiz' },
    { text: 'Console.WriteLine("x");', line: 2, kind: 'quiz' },
    { text: 'await', line: 2, kind: 'quiz' },
    { text: 'List<int>', line: 6, kind: 'hint' },
  ]);
  assert.ok(result.prose.some(({ text }) => text === '前半\n`await` を使います。'));
});

test('does not silently ignore dynamic quiz or file reference attributes', () => {
  for (const source of [
    '<Quiz questions={getQuestions()} />',
    '<Quiz questions={[{q: "q", choices: [getChoice()], explain: "e"}]} />',
    '<Run src={getPath()} />',
    '<Run />',
    '<Exercise starter="start.cs" solution="end.cs" hints={getHints()} />',
  ]) {
    assert.throws(() => parseLesson(source, 'dynamic.mdx'), /dynamic\.mdx:1:/);
  }
});

test('resolves reference links and reads display attributes without treating URLs as code', () => {
  const source = [
    '[デリゲート][later]', '', '[later]: ../delegates/', '',
    '<Viz caption="コンポーネントと `GameObject`" />',
  ].join('\n');
  const result = parseLesson(source, 'links.mdx');
  assert.equal(result.prose[0].link, '../delegates/');
  assert.deepEqual(result.code.map(({ text }) => text), ['GameObject']);
});

test('finds the Unity C# files displayed as raw imports', () => {
  const source = [
    'import { Code } from "@astrojs/starlight/components";',
    'import sphere from "../../../../../unity/Assets/Movement/Sphere.cs?raw";', '',
    '<Code code={sphere} lang="csharp" />',
  ].join('\n');
  const result = parseLesson(source, 'src/content/docs/unity/movement/lesson.mdx');
  assert.deepEqual(result.references, [
    { path: '../../../../../unity/Assets/Movement/Sphere.cs', kind: 'unity-example', line: 2 },
  ]);
});
