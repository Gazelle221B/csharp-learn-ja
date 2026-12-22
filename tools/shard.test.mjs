import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parseShard, selectTasks, takeShard } from './shard.mjs';

test('分けた検査を全部集めると、抜けも重なりもなく元に戻る', () => {
  const tasks = Array.from({ length: 100 }, (_, index) => index);
  for (const total of [1, 2, 6, 7]) {
    const all = Array.from({ length: total }, (_, index) => takeShard(tasks, { index: index + 1, total })).flat();
    assert.deepEqual(all.sort((a, b) => a - b), tasks);
  }
});

test('指定が無ければ全部、形の違う指定や空になる分け方はエラー', () => {
  assert.deepEqual(parseShard([]), { index: 1, total: 1 });
  assert.deepEqual(parseShard(['--shard', '2/6']), { index: 2, total: 6 });
  for (const wrong of [undefined, '', '0/6', '7/6', '2', 'a/b']) assert.throws(() => parseShard(['--shard', wrong]), /--shard/);
  assert.throws(() => takeShard([1, 2], { index: 1, total: 3 }), /分けられません/);
});

test('--only は名前の一部で選び、当てはまらなければ選べる名前を知らせる', () => {
  const tasks = ['tiers 320 dark', 'tiers 375 dark', 'flow 375 dark'].map((name) => ({ name }));
  assert.equal(selectTasks(tasks, []).length, 3);
  assert.equal(selectTasks(tasks, ['--only', 'tiers']).length, 2);
  assert.deepEqual(selectTasks(tasks, ['--only', 'tiers 375']), [tasks[1]]);
  for (const wrong of [undefined, ' ', 'なし']) assert.throws(() => selectTasks(tasks, ['--only', wrong]), /tiers, flow/);
});

test('CI は verify:nav のすべての組を動かす', async () => {
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const shards = [...workflow.matchAll(/verify:nav -- --shard (\d+)\/(\d+)/g)].map(([, index, total]) => [Number(index), Number(total)]);
  assert.ok(shards.length > 0);
  assert.deepEqual(shards, shards.map((_, index) => [index + 1, shards.length]));
});
