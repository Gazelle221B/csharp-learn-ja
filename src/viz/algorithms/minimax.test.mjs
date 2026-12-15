import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fold, initial, prune } from './minimax-model.ts';
import { figures } from './minimax-figures.ts';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').trimEnd().replaceAll('\r', '');
const out = name => read('../../../code/algorithms/12-minimax/' + name + '.out');

test('後手がA、Bの順で返し、最後だけ先手が選ぶ', () => {
  assert.deepEqual([0, 1, 2, 3].map(step => Object.values(fold(initial, step))), [
    [undefined, undefined, undefined, ''], [5, undefined, undefined, ''],
    [5, 3, undefined, ''], [5, 3, 5, 'A'],
  ]);
  const { a, b, best } = fold(initial, 3);
  assert.equal('A ' + a + '点 / B ' + b + '点\n先手 ' + best + '点', out('pair'));
  assert.equal(String(best), out('tree'));
  const result = prune(initial);
  assert.equal((result.cut ? 'Bの2枚目を省く' : 'Bの2枚目も読む') +
    '\n先手 ' + result.best + '点', out('cut'));
  assert.equal(fold([5, 7, 5, 9], 3).move, 'A・B');
  assert.equal(fold([-2, 4, -1, 0], 3).move, 'B');
});

test('図の全28,561通りで根の点を保存し、同点なら先に調べたAを残す', () => {
  for (let n = 0; n < 13 ** 4; n++) {
    const cards = Array.from({ length: 4 }, (_, i) => Math.floor(n / 13 ** i) % 13);
    const full = fold(cards, 3);
    const result = prune(cards);
    assert.equal(result.best, full.best);
    assert.equal(result.move, full.move === 'A・B' ? 'A' : full.move);
    assert.equal(result.cut, cards[2] <= full.a);
    if (result.cut) {
      assert.equal(result.b, undefined);
      assert.ok(full.b <= result.beta);
    } else {
      assert.equal(result.b, full.b);
    }
  }
});

test('省略した枝には触れず、等しい上限を確定値にしない', () => {
  const cards = [7, 5, 5];
  Object.defineProperty(cards, 3, { get() { throw new Error('4枚目を読んだ'); } });
  assert.equal(prune(cards).seen, 3);
  assert.equal(prune([7, 5, 11, 3]).seen, 4);
  assert.equal(fold([7, 5, 5, 1], 3).move, 'A');
  assert.equal(fold([7, 5, 5, 9], 3).move, 'A・B');
});

test('演習の入力から出力を再計算する', () => {
  const rows = [[8, 1, 9], [4, 6], [7, 4, 5], [3]];
  const scores = rows.map(row => Math.min(...row));
  const best = Math.max(...scores);
  const moves = scores.flatMap((score, i) => score === best ? [i] : []);
  assert.equal(best + '点\n' + moves.join(' '), out('ex1'));
  const cases = [initial, [7, 5, 11, 3], [7, 5, 5, 1], [2, 4, 8, 6], [7, 5, 9, 5]];
  assert.equal(cases.map(cards => {
    const { move, best, seen } = prune(cards);
    return move + ' ' + best + '点 ' + seen + '枚';
  }).join('\n'), out('ex2'));
});

test('本文の全図に要約があり、段階図の参照先と表示値がそろう', () => {
  const page = read('../../content/docs/algorithms/12-minimax.mdx');
  const refs = [...page.matchAll(/(?:diagram|props)=\{f\.(\w+)\}/g)];
  assert.deepEqual(refs.map(m => m[1]).sort(), Object.keys(figures).sort());
  for (const fig of Object.values(figures)) {
    assert.ok(fig.summary);
    const ids = fig.rows.flat().map(node => node.id);
    for (const edge of fig.edges) assert.ok(edge.every(id => ids.includes(id)));
    for (const step of fig.steps ?? []) {
      assert.ok(step.note && step.active.length && step.active.every(id => ids.includes(id)));
      assert.deepEqual(Object.keys(step.values), ids);
    }
  }
  assert.equal(figures.calls.steps.at(-1).values.r3c0, out('tree'));
  assert.deepEqual([...page.matchAll(/```text\n([\s\S]+?)\n```/g)].map(m => m[1]),
    [out('ex1'), out('ex2')]);
});
