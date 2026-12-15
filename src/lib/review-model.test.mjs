import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import {
  addDays, dueItems, dueKeys, isPageId, localDay, nextReview, pageIdFromPath, questionKeys, quizPages,
  readReviewState, recordAnswer, reviewHash, reviewIntervals, syncPages, syncQuiz, writeReviewState,
} from './review-model.mjs';

const today = '2026-12-15';
const empty = { quizzes: {} };
/** @param {object} state @param {string} key @param {boolean} correct @param {string} [day] */
const answer = (state, key, correct, day = today, quiz = 'gs-01-quiz') =>
  recordAnswer(state, { quiz, page: 'get-started/01-what-is-csharp', key, correct, today: day });

test('question keys are stable, ignore spacing, and stay unique inside one quiz', () => {
  const [first, second, again, third] = questionKeys(['A は何？', 'B は何？', ' A  は何？ ', 'A は何？']);
  assert.match(first, /^q[0-9a-z]{1,7}$/);
  assert.notEqual(first, second);
  assert.equal(again, `${first}-2`);
  assert.equal(third, `${first}-3`);
  assert.deepEqual(questionKeys(['B は何？']), [second]);
  assert.equal(questionKeys(['A は何？'])[0], first, 'Adding or reordering questions keeps the key');
});

test('calendar days roll over months, years and leap days in local time', () => {
  assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.deepEqual(reviewIntervals, [1, 3, 7]);
});

test('a wrong answer is due today and right answers wait 1, 3 and then 7 days before finishing', () => {
  let state = answer(empty, 'qa', false);
  assert.deepEqual(state.quizzes['gs-01-quiz'].items.qa, { stage: 0, due: today });
  state = answer(state, 'qa', true);
  assert.deepEqual(state.quizzes['gs-01-quiz'].items.qa, { stage: 1, due: '2026-12-16' });
  state = answer(state, 'qa', true, '2026-12-16');
  assert.deepEqual(state.quizzes['gs-01-quiz'].items.qa, { stage: 2, due: '2026-12-19' });
  state = answer(state, 'qa', true, '2026-12-20');
  assert.deepEqual(state.quizzes['gs-01-quiz'].items.qa, { stage: 3, due: '2026-12-27' });
  state = answer(state, 'qa', true, '2026-12-27');
  assert.deepEqual(state.quizzes['gs-01-quiz'].items.qa, { stage: 4, due: '2026-12-27' }, 'A completed question keeps its marker');
  assert.deepEqual(answer(empty, 'qb', true).quizzes['gs-01-quiz'].items.qb, { stage: 1, due: '2026-12-16' });
});

test('answering again before the due day does not skip ahead, but a miss always comes back today', () => {
  const once = answer(empty, 'qa', true);
  assert.equal(answer(once, 'qa', true), once, 'Same-day repeats leave the schedule as it was');
  assert.equal(answer(once, 'qa', true, '2026-12-14'), once, 'A tab with an older day changes nothing');
  assert.deepEqual(answer(once, 'qa', false).quizzes['gs-01-quiz'].items.qa, { stage: 0, due: today });
  assert.equal(recordAnswer(once, { quiz: '../x', key: 'qa', correct: false, today }), once);
  assert.equal(recordAnswer(once, { quiz: 'gs-01-quiz', key: 'what is C#?', correct: false, today }), once);
  assert.equal(recordAnswer(once, { quiz: 'gs-01-quiz', key: 'qa', correct: false, today: 'tomorrow' }), once);
});

test('the saved form holds ids, stages and days but no question text, choices or answers', () => {
  const [key] = questionKeys(['秘密の問題文 `Console.WriteLine`']);
  const saved = JSON.stringify(writeReviewState(answer(empty, key, false)));
  assert.deepEqual(JSON.parse(saved), {
    v: 1, quizzes: { 'gs-01-quiz': { page: 'get-started/01-what-is-csharp', items: { [key]: { stage: 0, due: today } } } },
  });
  assert.doesNotMatch(saved, /秘密|Console|WriteLine/);
});

test('broken, old or tampered data reads as no schedule without throwing', () => {
  for (const value of [null, '{broken', 42, [], { quizzes: {} }, { v: 2, quizzes: { a: {} } },
    { v: 1, quizzes: [] }, { v: 1, quizzes: { 'gs-01-quiz': { items: [] } } }]) {
    assert.deepEqual(readReviewState(value, today), empty);
  }
  const state = readReviewState(JSON.parse(JSON.stringify({ v: 1, quizzes: {
    'gs-01-quiz': { page: '//evil.example/x', items: {
      qok: { stage: 2, due: '2026-12-14' },
      qfar: { stage: 1, due: '2031-01-01' },
      qbad: { stage: 9, due: today },
      qdate: { stage: 1, due: '2026-02-30' },
      'not a key': { stage: 0, due: today },
      qtype: { stage: '1', due: today },
    } },
    'Bad Quiz': { page: 'about', items: { qa: { stage: 0, due: today } } },
  } }).replace('"Bad Quiz"', '"__proto__":{"items":{"qa":{"stage":0,"due":"2026-12-15"}}},"Bad Quiz"')), today);
  assert.deepEqual(state, { quizzes: { 'gs-01-quiz': { items: {
    qok: { stage: 2, due: '2026-12-14' },
    qfar: { stage: 1, due: '2026-12-22' },
  } } } }, 'Invalid pages and items are dropped and far-future days are pulled in');
});

test('wrong answers come first, then the longest waiting, and the current quiz can be skipped', () => {
  let state = answer(empty, 'q1', true, '2026-12-10', 'first-quiz');
  state = answer(state, 'q2', true, '2026-12-13', 'second-quiz');
  state = answer(state, 'q3', false, today, 'third-quiz');
  state = answer(state, 'q4', true, today, 'third-quiz');
  assert.deepEqual(dueItems(state, today).map(({ quiz, key }) => `${quiz}/${key}`),
    ['third-quiz/q3', 'first-quiz/q1', 'second-quiz/q2']);
  assert.deepEqual(dueKeys(state, 'third-quiz', today), ['q3']);
  assert.deepEqual(nextReview(state, today), { quiz: 'third-quiz', page: 'get-started/01-what-is-csharp', count: 3 });
  assert.deepEqual(nextReview(state, today, { skip: 'third-quiz' }),
    { quiz: 'first-quiz', page: 'get-started/01-what-is-csharp', count: 2 });
  assert.equal(nextReview(state, '2026-12-09'), undefined);
  assert.equal(nextReview(empty, today), undefined, 'A first-time reader is never offered a review');
});

test('the build list decides which quizzes count and where their links go', () => {
  let state = answer(empty, 'q1', false, today, 'kept-quiz');
  state = answer(state, 'q2', false, today, 'removed-quiz');
  const pages = { 'kept-quiz': 'functions/02-moved' };
  assert.deepEqual(nextReview(state, today, { pages }), { quiz: 'kept-quiz', page: 'functions/02-moved', count: 1 });
  const { state: synced, changed } = syncPages(state, pages);
  assert.equal(changed, true);
  assert.deepEqual(Object.keys(synced.quizzes), ['kept-quiz']);
  assert.equal(synced.quizzes['kept-quiz'].page, 'functions/02-moved');
  assert.deepEqual(syncPages(synced, pages), { state: synced, changed: false });
});

test('an edited quiz forgets questions it no longer has', () => {
  let state = answer(empty, 'qold', false);
  state = answer(state, 'qkept', false);
  const { state: synced, changed } = syncQuiz(state, 'gs-01-quiz', ['qkept', 'qnew'], 'get-started/01-what-is-csharp');
  assert.equal(changed, true);
  assert.deepEqual(Object.keys(synced.quizzes['gs-01-quiz'].items), ['qkept']);
  assert.deepEqual(syncQuiz(synced, 'gs-01-quiz', ['qkept'], 'get-started/01-what-is-csharp'), { state: synced, changed: false });
  assert.deepEqual(syncQuiz(synced, 'gs-01-quiz', [], '').state, empty);
  assert.deepEqual(syncQuiz(empty, 'other-quiz', ['qa']), { state: empty, changed: false });
});

test('page ids come only from plain paths under the site base', () => {
  assert.equal(pageIdFromPath('/csharp-learn-ja/get-started/01-what-is-csharp/', '/csharp-learn-ja/'), 'get-started/01-what-is-csharp');
  assert.equal(pageIdFromPath('/csharp-learn-ja/about/index.html', '/csharp-learn-ja'), 'about');
  assert.equal(pageIdFromPath('/about/', '/'), 'about');
  assert.equal(pageIdFromPath('/other-site/about/', '/csharp-learn-ja/'), '');
  assert.equal(pageIdFromPath('/csharp-learn-ja//evil.example/', '/csharp-learn-ja/'), '');
  assert.equal(pageIdFromPath('/csharp-learn-ja/%E0%A4%A/', '/csharp-learn-ja/'), '');
  for (const bad of ['', '/x', 'x/../y', 'x//y', 'https://evil.example', 'x?y', 'x#y']) assert.equal(isPageId(bad), false, bad);
  assert.equal(reviewHash('gs-01-quiz'), '#review-gs-01-quiz');
});

test('every knowledge check in the material is found with a unique id for the home review link', () => {
  const root = fileURLToPath(new URL('../content/docs/', import.meta.url));
  const entries = readdirSync(root, { recursive: true }).filter((file) => String(file).endsWith('.mdx')).map((file) => ({
    id: String(file).replaceAll(path.sep, '/').replace(/\.mdx$/, '').replace(/(^|\/)index$/, ''),
    body: readFileSync(path.join(root, String(file)), 'utf8'),
  }));
  const tags = entries.reduce((total, { body }) => total + (body.match(/<Quiz\b/g)?.length ?? 0), 0);
  const pages = quizPages(entries);
  assert.ok(tags > 0);
  assert.equal(Object.keys(pages).length, tags, 'Each <Quiz> needs its own id="…" written first');
  assert.ok(Object.values(pages).every(isPageId));
  assert.equal(pages['gs-01-quiz'], 'get-started/01-what-is-csharp');
});

// review-store.ts and progress.ts run in the browser; load them here with in-memory storage.
const transpile = (file) => ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
}).outputText;
const progressURL = `data:text/javascript,${encodeURIComponent(transpile('./progress.ts'))}`;
const storeSource = transpile('./review-store.ts')
  .replace(`'./progress'`, JSON.stringify(progressURL))
  .replace(`'./review-model.mjs'`, JSON.stringify(new URL('./review-model.mjs', import.meta.url).href));
const { progressKey, resetProgress, reviewKey } = await import(progressURL);
const { onReviewChange, readReview, recordReview, saveReview } =
  await import(`data:text/javascript,${encodeURIComponent(storeSource)}`);

function setupBrowser(t, storage) {
  const globals = { localStorage: storage, window: new EventTarget(), document: new EventTarget() };
  globals.window.setInterval = () => 0;
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  return globals;
}

const memory = (values = new Map()) => ({
  values,
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key),
});

test('answers are saved beside cslearn:v1 without touching it, and a reset clears both', (t) => {
  const legacy = JSON.stringify({ modules: { first: true }, quizzes: { 'gs-01-quiz': 3 } });
  const storage = memory(new Map([[progressKey, legacy], [reviewKey, '{broken']]));
  const { window } = setupBrowser(t, storage);
  let updates = 0;
  onReviewChange(() => updates++);
  assert.notEqual(reviewKey, progressKey);
  assert.deepEqual(readReview(), empty, 'Broken data reads as no schedule');
  assert.equal(recordReview({ quiz: 'gs-01-quiz', page: 'get-started/01-what-is-csharp', key: 'qa', correct: false }), true);
  assert.equal(updates, 1);
  assert.equal(storage.values.get(progressKey), legacy);
  assert.deepEqual(dueKeys(readReview(), 'gs-01-quiz', localDay()), ['qa']);
  assert.equal(recordReview({ quiz: 'gs-01-quiz', key: 'qa', correct: true }), true);
  assert.equal(recordReview({ quiz: 'gs-01-quiz', key: 'qa', correct: true }), true, 'A same-day repeat needs no write');
  assert.equal(updates, 2);
  window.dispatchEvent(Object.assign(new Event('storage'), { key: reviewKey }));
  assert.equal(updates, 3, 'Another tab’s change is picked up');
  assert.equal(resetProgress(), true);
  assert.equal(storage.values.has(reviewKey), false);
  assert.equal(storage.values.has(progressKey), false);
  assert.equal(updates, 4);
  assert.equal(saveReview(empty), true);
  assert.equal(storage.values.has(reviewKey), false, 'An empty schedule leaves no key behind');
});

test('unavailable storage keeps quizzes working and reports that nothing was saved', (t) => {
  const unavailable = () => { throw new Error('Storage unavailable'); };
  setupBrowser(t, { getItem: unavailable, setItem: unavailable, removeItem: unavailable });
  assert.deepEqual(readReview(), empty);
  assert.equal(recordReview({ quiz: 'gs-01-quiz', key: 'qa', correct: false }), false);
  assert.equal(saveReview(empty), false);
});

test('returning to the page and a visible midnight refresh the schedule without answering', (t) => {
  const { window } = setupBrowser(t, memory());
  let tick;
  window.setInterval = (callback, delay) => { tick = callback; assert.equal(delay, 60_000); return 0; };
  let changes = 0;
  onReviewChange(() => changes++);
  window.dispatchEvent(new Event('focus'));
  assert.equal(changes, 1);
  tick();
  assert.equal(changes, 1, 'The same calendar day needs no refresh');
  const RealDate = globalThis.Date;
  const tomorrow = new RealDate();
  tomorrow.setDate(tomorrow.getDate() + 1);
  globalThis.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [tomorrow.getTime()])); } };
  t.after(() => { globalThis.Date = RealDate; });
  tick();
  assert.equal(changes, 2, 'A new calendar day refreshes an open page');
  tick();
  assert.equal(changes, 2);
});

test('only an item that is still due may be updated by an open review', () => {
  const key = 'qabc';
  const quiz = 'gs-01-quiz';
  const tomorrow = answer(empty, key, true);
  const due = answer(empty, key, false);
  for (const correct of [false, true]) {
    const attempt = { quiz, key, correct, today, dueOnly: true };
    assert.equal(recordAnswer(empty, attempt), empty);
    assert.equal(recordAnswer(tomorrow, attempt), tomorrow);
    assert.deepEqual(recordAnswer(due, attempt), answer(due, key, correct));
  }
});

test('finished schedules survive repeats, storage, edits and misses without counting as due', () => {
  const due = { quizzes: { 'gs-01-quiz': { page: 'get-started/01-what-is-csharp', items: { qa: { stage: 3, due: today } } } } };
  const finished = answer(due, 'qa', true);
  assert.deepEqual(finished.quizzes['gs-01-quiz'].items.qa, { stage: 4, due: today });
  assert.equal(answer(finished, 'qa', true), finished, 'Retry and ordinary tabs keep completion');
  for (const correct of [true, false]) {
    assert.equal(recordAnswer(finished, { quiz: 'gs-01-quiz', key: 'qa', correct, today, dueOnly: true }), finished,
      'A stale review tab cannot overwrite completion');
  }
  assert.deepEqual(dueKeys(finished, 'gs-01-quiz', '2027-01-01'), []);
  assert.deepEqual(dueItems(finished, '2027-01-01'), []);
  assert.equal(nextReview(finished, '2027-01-01'), undefined);
  const restored = readReviewState(writeReviewState(finished), today);
  assert.deepEqual(restored, finished);
  assert.deepEqual(answer(restored, 'qa', false).quizzes['gs-01-quiz'].items.qa, { stage: 0, due: today });
  assert.deepEqual(syncQuiz(restored, 'gs-01-quiz', ['qb']).state, empty);
  assert.equal(answer(empty, 'qa', true).quizzes['gs-01-quiz'].items.qa.stage, 1, 'Reset starts fresh');
  assert.deepEqual(readReviewState(writeReviewState(due), today), due, 'Existing v1 schedules still load');
});
