import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { completionPercent, countComplete, progressColumnLabels, resumePage } from './progress-model.mjs';

const source = readFileSync(new URL('./progress.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
}).outputText;
const { onProgressChange, progressKey, readLastPage, readProgress, rememberPage, resetProgress, saveProgress } =
  await import(`data:text/javascript,${encodeURIComponent(js)}`);

function setupStorage(t, storage) {
  for (const [key, value] of Object.entries({ localStorage: storage, window: new EventTarget() })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
}

test('old progress loads and clearing a problem preserves the other categories', (t) => {
  const legacy = { modules: { first: true }, exercises: { practice: true }, quizzes: { quick: 3 } };
  const values = new Map([[progressKey, JSON.stringify(legacy)]]);
  setupStorage(t, {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  });
  let updates = 0;
  onProgressChange(() => updates++);
  assert.deepEqual(readProgress(), { ...legacy, problems: {} });
  assert.equal(saveProgress('problems', 'sample', true), true);
  assert.equal(updates, 1);
  assert.deepEqual(readProgress(), { ...legacy, problems: { sample: true } });
  rememberPage('database/01-keys');
  assert.equal(readLastPage(), 'database/01-keys');
  assert.equal(resetProgress(), true);
  assert.equal(readLastPage(), null);
  assert.equal(updates, 2);
  assert.deepEqual(readProgress(), { modules: {}, exercises: {}, quizzes: {}, problems: {} });
});

test('unavailable storage falls back to empty progress', (t) => {
  const unavailable = () => { throw new Error('Storage unavailable'); };
  setupStorage(t, { getItem: unavailable, setItem: unavailable, removeItem: unavailable });
  assert.deepEqual(readProgress(), { modules: {}, exercises: {}, quizzes: {}, problems: {} });
  assert.equal(saveProgress('problems', 'sample', true), false);
  assert.equal(readLastPage(), null);
  assert.doesNotThrow(() => rememberPage('course/week0'));
});

test('counts, percentages, and resume use old progress and each column’s completion keys', (t) => {
  const stored = new Map([[progressKey, JSON.stringify({
    modules: { first: true, lecture: true, ignored: true, ship: 'true' },
    exercises: { problem: true },
    quizzes: { ship: 5 },
  })]]);
  setupStorage(t, {
    getItem: (key) => stored.get(key),
    setItem: (key, value) => stored.set(key, value),
  });
  const columns = {
    paths: [{ id: 'first' }, { id: 'second' }, { id: 'third' }],
    course: [{ id: 'lecture' }, { id: 'problem-page', key: 'problem' }],
    unity: [{ id: 'ship' }],
  };
  assert.deepEqual(Object.values(columns).map((pages) => countComplete(pages, readProgress())), [1, 1, 0]);
  assert.equal(completionPercent(columns.paths, readProgress()), 33);
  assert.equal(completionPercent(columns.course, readProgress()), 50);
  assert.equal(completionPercent([], readProgress()), 0);
  assert.deepEqual(resumePage(columns, {}, null), { id: 'first', label: 'はじめての C# から始める' });
  assert.deepEqual(resumePage(columns, readProgress(), readLastPage()), { id: 'second', label: '続きから' });
  rememberPage('lecture');
  assert.equal(readLastPage(), 'lecture');
  assert.deepEqual(resumePage(columns, readProgress(), readLastPage()), { id: 'problem-page', label: '続きから' });
  saveProgress('problems', 'problem', true);
  assert.equal(completionPercent(columns.course, readProgress()), 100);
  assert.equal(resumePage(columns, readProgress(), readLastPage()).id, undefined);
});

test('resuming an elective stays in that subject and offers a choice after the last lesson', () => {
  const paths = ['get-started/01', 'algorithms/01', 'database/01', 'database/02'].map((id) => ({ id }));
  const columns = { paths, course: [], unity: [] };
  const modules = { 'database/01': true };
  assert.equal(resumePage(columns, { modules }, 'database/01').id, 'database/02');
  assert.equal(resumePage(columns, { modules }, 'algorithms/01').id, 'algorithms/01');
  assert.equal(resumePage(columns, { modules }, 'database/stale').id, 'get-started/01');
  const done = { ...modules, 'database/02': true };
  const choose = { group: 'applied', label: '次のテーマを選ぶ' };
  assert.deepEqual(resumePage(columns, { modules: done }, 'database/02'), choose);
  assert.deepEqual(resumePage(columns, { modules: { 'get-started/01': true } }, 'get-started/01'), choose);
  const complete = Object.fromEntries(paths.map(({ id }) => [id, true]));
  assert.equal(resumePage(columns, { modules: complete }, 'database/02').label, '学習パスはすべて完了しました');
});

test('a finished game topic points to the next choice instead of opening an unrelated lesson', () => {
  const paths = ['get-started/01', 'geometry/01', 'shared-worlds/01'].map((id) => ({ id }));
  const columns = { paths, course: [], unity: [] };
  assert.equal(resumePage(columns, { modules: { 'geometry/01': true } }, 'geometry/01').group, 'games');
  const modules = { 'geometry/01': true, 'shared-worlds/01': true };
  assert.equal(resumePage(columns, { modules }, 'geometry/01').group, 'basics');
});

test('the course column is called 入門コース so it is not mistaken for the three courses', () => {
  assert.deepEqual(progressColumnLabels, { paths: '学習パス', course: '入門コース', unity: 'Unity' });
  const columns = { paths: [], course: [{ id: 'course/week0' }], unity: [] };
  assert.equal(resumePage(columns, { modules: { 'course/week0': true } }, 'course/week0').label, '入門コースはすべて完了しました');
});
