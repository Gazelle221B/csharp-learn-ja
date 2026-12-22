import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tierGuidance } from './tier-guidance.mjs';

/** @type {import('./reading-order.mjs').ProgressColumns} */
const columns = {
  paths: [
    { id: 'get-started/01-a' }, { id: 'get-started/02-b' },
    { id: 'oop/01-c' },
    { id: 'oop-extra/01-d' }, { id: 'oop-extra/02-e' },
    { id: 'simulation/01-f' },
  ],
  course: [{ id: 'course/week4' }, { id: 'course/week4/problem', key: 'week4-problem' }, { id: 'course/week6' }, { id: 'course/week7' }],
  unity: [{ id: 'unity/basics/01-clock' }],
};

/** @type {import('../data/tiers.mjs').Tier[]} */
const list = [
  { slug: 'first', title: '最初コース', goal: '書ける。', steps: [
    { path: 'get-started' },
    { title: '道具の回', pages: ['course/week4', 'course/week6'] },
    { path: 'oop' },
  ] },
  { slug: 'second', title: '次コース', goal: '作れる。', requires: 'first', steps: [
    { title: '準備', pages: ['course/week7'] },
    { path: 'oop-extra' },
  ] },
];
const titles = { 'course/week4': '第4週', 'course/week6': '第6週', 'course/week7': '第7週' };
const titleOf = (/** @type {string} */ id) => titles[/** @type {keyof typeof titles} */ (id)] ?? id;
const line = (/** @type {string} */ id) => {
  const found = tierGuidance(id, columns, titleOf, list);
  return found && `${found.before}[${found.target.label}→${found.target.id}]${found.after}`;
};

test('the last lesson of a path names the next step, and a borrowed step by its first page', () => {
  assert.equal(line('get-started/02-b'), '最初コースの次: [道具の回「第4週」→course/week4]');
  assert.equal(line('oop-extra/01-d'), undefined, 'a lesson in the middle of a path has no line');
  assert.equal(line('get-started/01-a'), undefined);
});

test('after the last step of a course the line names the next course, and the last course has none', () => {
  assert.equal(line('oop/01-c'), '最初コースの次: [次コース→second]');
  assert.equal(line('oop-extra/02-e'), undefined);
});

test('a borrowed lecture speaks only to readers of the course', () => {
  assert.equal(line('course/week4'), '最初コースで読んでいる人は、次は[第6週→course/week6]へ。');
  assert.equal(line('course/week6'), '最初コースで読んでいる人は、次は[オブジェクト指向「oop/01-c」→oop/01-c]へ。');
  assert.equal(line('course/week7'), '次コースで読んでいる人は、次は[oop-extra「oop-extra/01-d」→oop-extra/01-d]へ。');
  assert.equal(tierGuidance('course/week6', columns, titleOf, list)?.borrowed, true);
});

test('pages outside every course get no line', () => {
  for (const id of ['simulation/01-f', 'unity/basics/01-clock', 'course/week4/problem', 'get-started', 'missing/01']) {
    assert.equal(tierGuidance(id, columns, titleOf, list), undefined, id);
  }
});

test('the real courses: every path ends with a line, borrowed lectures speak to their course, the last page is quiet', async () => {
  const { loadEntries } = await import('../../tools/check-tiers.mjs');
  const { buildProgressColumns } = await import('./reading-order.mjs');
  const { tiers } = await import('../data/tiers.mjs');
  const { stepPages } = await import('./tier-model.mjs');
  const entries = loadEntries();
  const real = buildProgressColumns(entries, ({ id }) => id);
  const ids = new Set(entries.map(({ id }) => id));
  const names = new Map(entries.map(({ id, data }) => [id, data.title]));
  const name = (/** @type {string} */ id) => names.get(id) ?? id;
  const found = (/** @type {string} */ id) => tierGuidance(id, real, name, tiers);
  const steps = tiers.flatMap((tier) => tier.steps);
  for (const step of steps.filter((item) => 'path' in item)) {
    const pages = stepPages(step, real);
    for (const { id } of pages.slice(0, -1)) assert.equal(found(id), undefined, id);
  }
  const lines = steps.flatMap((step) => stepPages(step, real)).map(({ id }) => [id, found(id)])
    .filter(([, guidance]) => guidance);
  for (const [id, guidance] of lines) assert.ok(ids.has(guidance.target.id), `${id} → ${guidance.target.id}`);
  const text = Object.fromEntries(lines.map(([id, guidance]) => [id, `${guidance.before}${guidance.target.label}${guidance.after}`]));
  assert.equal(text['get-started/07-type-conversion'], `アソシエイトコースの次: 制御フローと構造化「${name('control-flow/01-if')}」`);
  assert.equal(text['async-and-resources/03-async-streams-and-cancellation'], `アソシエイトコースの次: 道具の回「${name('course/week4')}」`);
  assert.equal(text['course/week4'], `アソシエイトコースで読んでいる人は、次は${name('course/week6')}へ。`);
  assert.equal(text['course/week6'], `アソシエイトコースで読んでいる人は、次は総合演習「${name('practice/01-janken')}」へ。`);
  assert.equal(text['practice/03-kakeibo'], 'アソシエイトコースの次: プロフェッショナルコース');
  assert.equal(text['design-lab/08-project'], 'プロフェッショナルコースの次: エキスパートコース');
  assert.equal(text['course/week7'], `エキスパートコースで読んでいる人は、次は発展「${name('advanced/01-span')}」へ。`);
  assert.equal(text['missing-semester/12-beyond-code'], undefined);
  // No label runs two opening quotes together, even when the lesson title has its own 「」.
  for (const [id, guidance] of lines) assert.doesNotMatch(guidance.target.label, /「「|」」/, id);
  // The Unity courses: a series end names the next series by its own name, the last series of a
  // course names the next Unity course, and the very last Unity page is quiet.
  const seriesEnd = (/** @type {string} */ path) => text[stepPages({ path }, real).at(-1)?.id ?? ''];
  const seriesStart = (/** @type {string} */ path) => name(stepPages({ path }, real)[0].id);
  assert.equal(seriesEnd('unity/basics'), `Unity アソシエイトコースの次: Movement「${seriesStart('unity/movement')}」`);
  assert.equal(seriesEnd('unity/object-management'), 'Unity アソシエイトコースの次: Unity プロフェッショナルコース');
  assert.equal(seriesEnd('unity/procedural-meshes'), `Unity プロフェッショナルコースの次: 疑似乱数ノイズ「${seriesStart('unity/pseudorandom-noise')}」`);
  assert.equal(seriesEnd('unity/tower-defense'), 'Unity プロフェッショナルコースの次: Unity エキスパートコース');
  assert.equal(seriesEnd('unity/flow'), `Unity エキスパートコースの次: Custom SRP「${seriesStart('unity/custom-srp')}」`);
  assert.equal(seriesEnd('unity/advanced-rendering'), undefined);
  for (const [id, guidance] of lines) {
    // A Unity series is named by its name, never by its page id.
    assert.doesNotMatch(guidance.target.label, /unity\//, id);
  }
  // A line at the end of every path step but the last of each family, and on every borrowed lecture.
  const ends = (/** @type {string} */ family) => tiers.filter((tier) => (tier.family ?? 'csharp') === family)
    .flatMap((tier) => tier.steps).filter((item) => 'path' in item)
    .map((step) => stepPages(step, real).at(-1)?.id).slice(0, -1);
  const borrowed = steps.flatMap((item) => ('pages' in item ? item.pages : []));
  assert.equal(ends('unity').length, 14);
  assert.deepEqual(lines.map(([id]) => id).sort(), [...ends('csharp'), ...ends('unity'), ...borrowed].sort());
});
