import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trace } from './trace.mjs';

test('枝分かれした二つの列を交差させず、最後に合流する', () => {
  const model = trace('茶葉', '件数を合わせる', [
    ['記録を配る', ['全件', '4']],
    ['茶葉別', ['煎茶', '11,13,14'], ['紅茶', '12']],
    ['数える', ['煎茶', '3'], ['紅茶', '1']],
    ['合計する', ['合計', '4']],
  ]);
  assert.deepEqual(model.edges, [
    ['r0-0','r1-0'], ['r0-0','r1-1'],
    ['r1-0','r2-0'], ['r1-1','r2-1'],
    ['r2-0','r3-0'], ['r2-1','r3-0'],
  ]);
  assert.deepEqual(model.steps[0].active, ['r0-0']);
  assert.deepEqual(model.steps.at(-1), {
    note: '合計する', active: ['r2-0', 'r2-1', 'r3-0'],
  });
  assert.equal(model.rows[1][1].detail, '12');
});
