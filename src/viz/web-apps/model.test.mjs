import test from 'node:test';
import assert from 'node:assert/strict';
import { basket, arrivals } from './model.mjs';

test('個数の両端を越えず、表示する合計は選択した個数から求める', () => {
  assert.deepEqual(basket(0, -1), { count: 0, total: 0 });
  assert.deepEqual(basket(1, 1), { count: 2, total: 360 });
  assert.deepEqual(basket(3, 1), { count: 3, total: 540 });
  assert.deepEqual(basket(3, -1), { count: 2, total: 360 });
});

test('最新の選択は日曜。土曜が先に届いても採用しない', () => {
  assert.deepEqual(arrivals([]), { unguarded: '取得中', latest: '取得中' });
  assert.deepEqual(arrivals([1]), { unguarded: '土曜', latest: '取得中' });
  assert.deepEqual(arrivals([1, 2]), { unguarded: '日曜', latest: '日曜' });
});

test('古い返事が最後に届くと無条件の画面だけが戻る', () => {
  assert.deepEqual(arrivals([2]), { unguarded: '日曜', latest: '日曜' });
  assert.deepEqual(arrivals([2, 1]), { unguarded: '土曜', latest: '日曜' });
});
