import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEntries } from '../../tools/check-tiers.mjs';
import { readingOrder } from './reading-order.mjs';
import { exerciseHash, exercisePages, hasHelped, nextRetry } from './retry-model.mjs';

const entries = loadEntries();
const list = exercisePages(entries);

test('every <Exercise in the MDX files is collected once, with its page and title', () => {
  const written = entries.reduce((sum, { body }) => sum + body.split('<Exercise').length - 1, 0);
  assert.ok(written > 0);
  assert.equal(list.length, written);
  assert.equal(new Set(list.map(({ id }) => id)).size, written, 'ids are unique in the whole site');
  for (const { id, page, title } of list) {
    assert.match(id, /^[a-z0-9-]+$/);
    // The title is shown as it is written, so it must hold nothing MDX would turn into another character.
    assert.ok(title.trim() && !title.includes('&'), `${id}: ${title}`);
    assert.ok(entries.find((entry) => entry.id === page).body.includes(`id="${id}"`), `${id} is on ${page}`);
  }
});

test('the list follows the reading order through paths, courses and Unity, then the other pages', () => {
  const order = readingOrder(entries).map(({ id }) => id);
  const places = list.map(({ page }) => (order.includes(page) ? order.indexOf(page) : order.length));
  assert.deepEqual(places, places.toSorted((a, b) => a - b));
  assert.ok(list.some(({ page }) => page.startsWith('unity/')));
  assert.deepEqual(list.at(-1), { id: 'about-total', page: 'about', title: '合計を表示する' });
});

test('exercises of one page keep the order they are written in, even with > inside the hints', () => {
  const body = '<Exercise id="b" title="二つ目 > 一つ目" hints={["a > b"]}>x</Exercise>\n<Exercise\n  id="a"\n  title="次"\n>y</Exercise>';
  assert.deepEqual(exercisePages([
    { id: 'course/week1', body: '<Exercise id="c" title="週" />', data: {} },
    { id: 'get-started/01', body, data: {} },
    { id: 'get-started/02', data: {} },
  ]), [
    { id: 'b', page: 'get-started/01', title: '二つ目 > 一つ目' },
    { id: 'a', page: 'get-started/01', title: '次' },
    { id: 'c', page: 'course/week1', title: '週' },
  ]);
});

const small = ['x', 'y', 'z'].map((id) => ({ id, page: `get-started/${id}`, title: id }));

test('the next exercise is the first one in reading order that needed its answer', () => {
  assert.deepEqual(nextRetry(small, { z: 'helped', y: 'helped', x: 'alone' }), { next: small[1], count: 2 });
  assert.deepEqual(nextRetry(small, { z: 'helped', y: 'helped' }, 'y'), { next: small[2], count: 1 });
  assert.equal(nextRetry(small, { y: 'helped' }, 'y'), undefined);
  assert.equal(nextRetry(small, { x: 'alone' }), undefined);
});

test('ids no longer on the site and broken values are ignored', () => {
  assert.equal(nextRetry(small, { removed: 'helped', x: true, y: null, z: ['helped'] }), undefined);
  assert.equal(nextRetry([{ id: 'constructor', page: 'a', title: 'a' }], {}), undefined);
  assert.equal(hasHelped({ x: 'alone', y: 1 }), false);
  assert.equal(hasHelped({}), false);
  assert.equal(hasHelped({ x: 'alone', y: 'helped' }), true);
});

test('the link leads to the mark on the exercise', () => {
  assert.equal(exerciseHash('gs-05-ex1'), '#exercise-gs-05-ex1');
});
