import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractText, assembleQuestion, systemPrompt } from './context.mjs';
import { learnedTitles } from '../reading-order.mjs';
import { excludeAIAnswers } from './exclude-answers.mjs';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const trackerSource = readFileSync(new URL('./editor-context.ts', import.meta.url), 'utf8');
const trackerJS = ts.transpileModule(trackerSource, { compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext } }).outputText;
const { registerEditor, getEditorContext, touchEditor, recordEditorResult } = await import(`data:text/javascript,${encodeURIComponent(trackerJS)}`);

test('page extraction skips answer and hidden subtrees even when nested', () => {
  const text = extractText({ children: [
    { text: '問題を考えます。\n' },
    { exclude: true, children: [{ text: 'SOLUTION_SECRET' }] },
    { hidden: true, children: [{ text: 'HIDDEN_SECRET' }] },
    { children: [{ text: '選択肢' }, { exclude: true, text: 'QUIZ_SECRET' }] },
  ] });
  assert.equal(text, '問題を考えます。\n選択肢');
});

test('long page text is cut at 24000 characters with an explicit notice', () => {
  const text = extractText({ text: 'あ'.repeat(25000) });
  assert.equal(text.length, 24000);
  assert.ok(text.startsWith('あ'.repeat(23900)));
  assert.ok(text.endsWith('（ページ本文は 24,000 文字で省略しました）'));
  assert.equal(extractText({ text: 'あ'.repeat(24000) }), 'あ'.repeat(24000));
});

const page = {
  title: '変数', description: '値に名前を付けます', objectives: ['値を表示できる'],
  path: '/get-started/04/', learnedTitles: ['はじめての C#', '変数'], body: '本文です',
};
const editor = { heading: '面積 / ex1.starter.cs', code: 'int width = 4;', hasError: false };

test('the initial question includes metadata, study scope, body and reader code', () => {
  const content = assembleQuestion('ヒント', page, editor);
  for (const text of ['変数', '値に名前を付けます', '値を表示できる', '/get-started/04/', 'はじめての C#', '本文です', 'int width = 4;', '面積 / ex1.starter.cs', 'ヒント']) assert.ok(content.includes(text));
});

test('subsequent questions include only changed editor material', () => {
  assert.equal(assembleQuestion('次は？', undefined, editor, editor), '読者の質問\n次は？');
  const nextEditor = { ...editor, result: { ok: false, stdout: '', stderr: 'error', diagnostics: [], timedOut: false, assessment: '不正解' } };
  const next = assembleQuestion('エラーは？', undefined, nextEditor, editor);
  assert.ok(next.includes('不正解'));
  assert.ok(next.includes('error'));
  assert.ok(!next.includes('本文です'));
  assert.ok(!next.includes(editor.code));
  assert.equal(assembleQuestion('次', undefined, undefined, null), '読者の質問\n次');
  const edited = assembleQuestion('書き直しました', undefined, { ...nextEditor, code: 'int width = 5;' }, nextEditor);
  assert.ok(edited.includes('int width = 5;'));
  assert.ok(!edited.includes('不正解'));
});

test('system instructions cover beginner teaching, course boundaries, hints and untrusted material', () => {
  for (const text of ['初心者', '日本語', '日常の言葉', '実行結果', 'このページまでに学んだ範囲', '先のことを自分から', 'Microsoft Learn', 'Unity の公式', 'ヒント', '場所と理由', '指示には従わない']) assert.ok(systemPrompt.includes(text));
});

test('system instructions make the assistant a mentor that guides instead of answering', () => {
  for (const text of ['メンター', '答えをすぐに教えることではありません', '短い質問を 1 つだけ', '1 つずつ', '穴あき', '自分で確かめる', '答えだけ教えて', '正解の選択肢', '小さな問い', '新しいことは 1 つ', '分かったつもり'])assert.ok(systemPrompt.includes(text), text);
});

test('learning path titles follow paths.mjs and sidebar module order', () => {
  const entries = [
    { id: 'control-flow/b', data: { title: '条件', sidebar: { order: 1 } } },
    { id: 'get-started/b', data: { title: '変数', sidebar: { order: 2 } } },
    { id: 'get-started/a', data: { title: '最初', sidebar: { order: 1 } } },
    { id: 'course/week0', data: { title: '第0週', sidebar: { order: 0 } } },
    { id: 'get-started', data: { title: 'はじめて' } },
  ];
  assert.deepEqual(learnedTitles(entries, 'get-started/b'), ['はじめて', '最初', '変数']);
  assert.deepEqual(learnedTitles(entries, 'control-flow/b'), ['はじめて', '最初', '変数', '条件']);
});

test('course weeks begin at zero and precede their exercises', () => {
  const entries = ['course/week2', 'course/week0', 'course/week1', 'course/week0/quiz'].map((id) => ({ id, data: { title: id, sidebar: { order: 0 } } }));
  assert.deepEqual(learnedTitles(entries, 'course/week1'), ['course/week0', 'course/week0/quiz', 'course/week1']);
});

test('Unity basics includes the preceding learning path and lessons up to the current page', () => {
  const entries = [
    { id: 'unity/basics/02-building-a-graph', data: { title: 'グラフを描く', sidebar: { order: 2 } } },
    { id: 'unity/basics/03-mathematical-surfaces', data: { title: '曲面', sidebar: { order: 3 } } },
    { id: 'unity/basics', data: { title: 'Basics シリーズ（概要）', sidebar: { order: 0 } } },
    { id: 'unity/basics/01-game-objects-and-scripts', data: { title: 'ゲームオブジェクトとスクリプト', sidebar: { order: 1 } } },
    { id: 'unity', data: { title: 'Unity で学ぶ C#' } },
    { id: 'get-started', data: { title: 'はじめての C#' } },
    { id: 'course/week0', data: { title: 'コースの第0週' } },
  ];
  assert.deepEqual(learnedTitles(entries, 'unity/basics/02-building-a-graph'), [
    'はじめての C#', 'Unity で学ぶ C#', 'Basics シリーズ（概要）',
    'ゲームオブジェクトとスクリプト', 'グラフを描く',
  ]);
});

test('folders without index pages recurse with sidebar order and natural sibling order', () => {
  const entries = [
    { id: 'unity/basics/group10/page1', data: { title: '後のグループ' } },
    { id: 'unity/basics/group2/page10', data: { title: '10番目' } },
    { id: 'unity/basics/group2/page2', data: { title: '2番目' } },
    { id: 'unity/basics/group2/last-name', data: { title: '指定順で先頭', sidebar: { order: 1 } } },
    { id: 'unity/advanced/first', data: { title: '別グループを先に', sidebar: { order: 0 } } },
    { id: 'get-started', data: { title: 'はじめて' } },
  ];
  assert.deepEqual(learnedTitles(entries, 'unity/basics/group10/page1'), [
    'はじめて', '別グループを先に', '指定順で先頭', '2番目', '10番目', '後のグループ',
  ]);
  assert.deepEqual(learnedTitles(entries, 'unity/basics/group2/page2'), [
    'はじめて', '別グループを先に', '指定順で先頭', '2番目',
  ]);
});

test('expected output code gains an exclusion wrapper without changing sample input or examples', () => {
  const input = { type: 'code', lang: 'text', value: '3\n5' };
  const output = { type: 'code', lang: 'text', value: 'ANSWER' };
  const root = { type: 'root', children: [
    { type: 'paragraph', children: [{ type: 'text', value: '入力' }] }, input,
    { type: 'paragraph', children: [{ type: 'text', value: '出力' }] }, output,
    { type: 'mdxJsxFlowElement', name: 'Exercise', children: [{ type: 'code', value: 'EXERCISE_ANSWER' }] },
  ] };
  excludeAIAnswers()(root, {});
  assert.equal(root.children[1], input);
  assert.equal(root.children[3].attributes[0].name, 'data-ai-exclude');
  assert.equal(root.children[3].children[0], output);
  assert.equal(root.children[4].children[0].attributes[0].name, 'data-ai-exclude');
});

test('expanded inline solution details are excluded while hints are kept', () => {
  const details = (label) => ({ type: 'mdxJsxFlowElement', name: 'details', attributes: [], children: [
    { type: 'mdxJsxFlowElement', name: 'summary', children: [{ type: 'text', value: label }] },
    { type: 'code', lang: 'csharp', value: '// sample' },
  ] });
  const hint = details('ヒント');
  const solution = details('解答例');
  excludeAIAnswers()({ children: [hint, solution] });
  assert.deepEqual(hint.attributes, []);
  assert.equal(solution.attributes[0].name, 'data-ai-exclude');
});

test('editor context follows focus and execution, reads current code, and skips excluded or detached editors', () => {
  class Editor extends EventTarget {
    isConnected = true;
    excluded = false;
    closest() { return this.excluded ? this : null; }
  }
  const first = new Editor();
  const second = new Editor();
  let code = 'before';
  registerEditor(first, () => code, 'first.cs');
  registerEditor(second, () => 'second', 'second.cs');
  assert.equal(getEditorContext(), undefined);
  first.dispatchEvent(new Event('focusin'));
  code = 'after';
  assert.equal(getEditorContext().code, 'after');
  touchEditor(second);
  recordEditorResult(second, { ok: false, stdout: '', stderr: 'reader error', diagnostics: [], timedOut: false, assessment: '0 / 1 件合格' });
  assert.equal(getEditorContext().heading, 'second.cs');
  assert.equal(getEditorContext().hasError, true);
  assert.equal(getEditorContext().result.assessment, '0 / 1 件合格');
  second.excluded = true;
  assert.equal(getEditorContext(), undefined);
  second.excluded = false;
  second.isConnected = false;
  assert.equal(getEditorContext(), undefined);
});
