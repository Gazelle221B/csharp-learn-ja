import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { completionPercent, countComplete, resumePage } from './progress-model.mjs';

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
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  });
  let updates = 0;
  onProgressChange(() => updates++);
  assert.deepEqual(readProgress(), { ...legacy, problems: {} });
  assert.equal(saveProgress('problems', 'sample', true), true);
  assert.equal(updates, 1);
  assert.deepEqual(readProgress(), { ...legacy, problems: { sample: true } });
  assert.equal(resetProgress(), true);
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
