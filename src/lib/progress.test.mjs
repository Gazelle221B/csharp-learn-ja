import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./progress.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
}).outputText;
const { onProgressChange, progressKey, readProgress, resetProgress, saveProgress } =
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
});
