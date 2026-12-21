import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stepTitle, tierFamily, tierNextStep, tierPages, tierState, tierSteps, validateTiers } from './tier-model.mjs';

/** @type {import('./reading-order.mjs').ProgressColumns} */
const columns = {
  paths: [
    { id: 'get-started/01-a' }, { id: 'get-started/02-b' },
    { id: 'oop/01-c' },
    { id: 'oop-extra/01-d' },
  ],
  course: [{ id: 'course/week4' }, { id: 'course/week4/problem', key: 'week4-problem' }, { id: 'course/week6' }],
  unity: [{ id: 'unity/basics/01-clock' }, { id: 'unity/movement/01-sliding' }],
};

/** @type {import('../data/tiers.mjs').Tier[]} */
const list = [
  { slug: 'first', title: '最初', goal: '書ける。', steps: [
    { path: 'get-started' },
    { title: '道具の回', pages: ['course/week4', 'course/week6'] },
    { path: 'oop' },
  ] },
  { slug: 'second', title: '次', goal: '作れる。', requires: 'first', steps: [{ path: 'oop-extra' }] },
  { slug: 'unity-first', title: 'Unity', goal: '動かせる。', family: 'unity', steps: [{ path: 'unity/basics' }] },
];

test('a path step is a page-id prefix and keeps the reading order of the columns', () => {
  assert.deepEqual(tierPages(list[0], columns).map(({ id }) => id), [
    'get-started/01-a', 'get-started/02-b', 'course/week4', 'course/week6', 'oop/01-c',
  ]);
  // `oop` must not take the pages of `oop-extra`.
  assert.deepEqual(tierPages(list[1], columns).map(({ id }) => id), ['oop-extra/01-d']);
  // The prefix is read from the Unity column too, so a Unity course needs no new rule.
  assert.deepEqual(tierPages(list[2], columns).map(({ id }) => id), ['unity/basics/01-clock']);
  assert.deepEqual(tierSteps(list[0], columns).map(({ title, pages }) => [title, pages.length]), [
    ['はじめての C#', 2], ['道具の回', 2], ['オブジェクト指向', 1],
  ]);
  assert.equal(stepTitle({ path: 'unknown' }), 'unknown');
});

test('the family is C# unless a course says otherwise', () => {
  assert.equal(tierFamily(list[0]), 'csharp');
  assert.equal(tierFamily(list[2]), 'unity');
});

test('the state counts only completed pages and points at the first one left', () => {
  const pages = tierPages(list[0], columns);
  assert.deepEqual(tierState(pages, {}), { done: 0, total: 5, next: pages[0], complete: false });
  const progress = { modules: { 'get-started/01-a': true, 'course/week4': true } };
  assert.deepEqual(tierState(pages, progress), { done: 2, total: 5, next: pages[1], complete: false });
});

test('the course is complete only when every page is complete, and it is not stored', () => {
  const pages = tierPages(list[0], columns);
  const progress = { modules: Object.fromEntries(pages.map(({ id }) => [id, true])) };
  const before = JSON.stringify(progress);
  assert.deepEqual(tierState(pages, progress), { done: 5, total: 5, next: undefined, complete: true });
  assert.equal(JSON.stringify(progress), before);
  // Quiz results and problems do not change what the sidebar counts as done.
  assert.equal(tierState(pages, { ...progress, quizzes: { x: false } }).complete, true);
  assert.equal(tierState([], progress).complete, false);
});

test('old and odd records neither break nor finish a course', () => {
  const pages = tierPages(list[0], columns);
  assert.equal(tierState(pages, undefined).done, 0);
  assert.equal(tierState(pages, { modules: undefined }).done, 0);
  const odd = { modules: { 'get-started/01-a': 'true', 'get-started/02-b': 1, 'oop/01-c': false } };
  assert.equal(tierState(pages, odd).done, 0);
  // A page that left the course still sits in the record, but is not counted.
  const removed = { modules: { 'get-started/03-removed': true, 'get-started/01-a': true } };
  assert.deepEqual(tierState(pages, removed), { done: 1, total: 5, next: pages[1], complete: false });
  // A page added later makes a finished course one page short again.
  const finished = { modules: Object.fromEntries(pages.map(({ id }) => [id, true])) };
  const grown = [...pages, { id: 'oop/02-new' }];
  assert.deepEqual(tierState(grown, finished), { done: 5, total: 6, next: grown[5], complete: false });
});

test('the next step follows the same course, then the next course of the same family', () => {
  const inPath = tierNextStep('get-started/02-b', list);
  assert.equal(inPath?.tier.slug, 'first');
  assert.deepEqual(inPath?.step, { path: 'get-started' });
  assert.deepEqual(inPath?.next?.step, list[0].steps[1]);
  assert.equal(tierNextStep('course/week6', list)?.next?.step, list[0].steps[2]);
  const last = tierNextStep('oop/01-c', list);
  assert.equal(last?.next?.tier.slug, 'second');
  assert.deepEqual(last?.next?.step, { path: 'oop-extra' });
  // The last C# course does not lead into the Unity family.
  assert.equal(tierNextStep('oop-extra/01-d', list)?.next, undefined);
  assert.equal(tierNextStep('unity/basics/01-clock', list)?.next, undefined);
  assert.equal(tierNextStep('course/week4/problem', list), undefined);
  assert.equal(tierNextStep('missing/01', list), undefined);
});

test('the real courses link associate to professional to expert', () => {
  assert.equal(tierNextStep('practice/03-kakeibo')?.next?.tier.slug, 'professional');
  assert.equal(tierNextStep('design-lab/08-project')?.next?.tier.slug, 'expert');
  assert.deepEqual(tierNextStep('course/week7')?.next?.step, { path: 'advanced' });
  assert.equal(tierNextStep('missing-semester/12-beyond-code')?.next, undefined);
});

test('validation finds missing paths and pages, overlaps, and bad requires', () => {
  assert.deepEqual(validateTiers(list, columns), []);
  const broken = [
    { slug: 'a', title: 'A', goal: 'g', requires: 'b', steps: [
      { path: 'nowhere' },
      { title: '借りる', pages: ['course/week9'] },
      { path: 'get-started' },
    ] },
    { slug: 'b', title: 'B', goal: 'g', steps: [{ title: '重なり', pages: ['get-started/01-a'] }] },
    { slug: 'b', title: '', goal: '', steps: [] },
  ];
  assert.deepEqual(validateTiers(broken, columns), [
    'a の requires は、前に並ぶコースを指します: b',
    'a / nowhere: 回が見つかりません: nowhere',
    'a / 借りる: ページが見つかりません: course/week9',
    'get-started/01-a が2つの段に入っています: a / はじめての C# と b / 重なり',
    'コースの slug が重複しています: b',
    'b に title と goal が必要です。',
    'b に段がありません。',
  ]);
});
