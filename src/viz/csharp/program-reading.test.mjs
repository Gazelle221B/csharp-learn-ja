// 古い書き方を読む追補の図が、C# の例のコードと出力に合っていることを確かめます。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { programReadingDiagrams } from './program-reading-diagrams.ts';
import { boxCases, boxSteps, counts, fee, takeOut, traceProgram, withCount } from './program-reading-model.ts';

const read = (file) => readFileSync(new URL(`../../../code/${file}`, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const forms = ['entry-main', 'entry-short'].map((name) => ({
  name, code: read(`oop/09-namespaces/${name}.cs`), out: read(`oop/09-namespaces/${name}.out`).trimEnd(),
}));

test('例のとおり 4 枚でたどると、どちらの形も .out と同じ表示で終わる', () => {
  for (const { name, code, out } of forms) {
    assert.equal(withCount(code, 4), code, name);
    assert.deepEqual(traceProgram(code, 4).flatMap(({ output }) => output ?? []), [out], name);
  }
});

test('光る行は、説明している文の行と一致する', () => {
  const expected = ['int count =', 'Fee(count)', 'Fee(int sheets)', 'int paper =', 'return paper', 'Fee(count)', 'Console.WriteLine'];
  for (const { name, code } of forms) {
    const lines = code.split('\n');
    const steps = traceProgram(code, 6);
    assert.match(lines[steps[0].line - 1], name === 'entry-main' ? /static void Main\(/ : /int count =/);
    steps.slice(1).forEach((step, index) => assert.ok(lines[step.line - 1].includes(expected[index]), `${name} 段階 ${index + 2}`));
  }
});

test('どの枚数でも、渡した数と返した数が変数と表示に届く', () => {
  for (const { code } of forms) {
    for (const count of counts) {
      const steps = traceProgram(code, count);
      const total = count * 30 + 20;
      assert.equal(fee(count).total, total);
      assert.deepEqual(steps.flatMap(({ move }) => move ?? []), [{ to: 'fee', value: count }, { to: 'main', value: total }]);
      assert.deepEqual(steps.at(-1).main.vars, [['count', count], ['total', total]]);
      assert.equal(steps.at(-1).output, `${total} 円`);
      // 呼び出した行は、渡すときと戻ったときの 2 回通る。
      assert.equal(steps[2].line, steps[6].line);
      assert.equal(steps[2].main.state, 'waiting');
      assert.equal(steps[6].fee.state, 'done');
    }
  }
});

test('例の文が変わって行を探せないときは、黙って違う行を光らせない', () => {
  assert.throws(() => traceProgram('Console.WriteLine("別のコード");', 4), /たどる行が見つかりません/);
});

test('boxing.cs の値と、図の int の段階が一致する', () => {
  const [int] = boxCases.object.stored;
  const steps = boxSteps(int, boxCases.object.item, 'is int');
  const code = read('oop/08-generics/boxing.cs');
  for (const step of steps) assert.ok(code.includes(step.code), step.code);
  assert.equal(read('oop/08-generics/boxing.out'),
    `ticket は ${steps[2].source}、item の中は ${steps[2].inside.value}\n取り出した数は ${steps[3].inside.value}\n`);
});

test('入れた型と取り出す型の組み合わせは、C# の結果と同じ', () => {
  const results = (kind) => boxCases[kind].stored.map((stored) => boxCases[kind].takes.map((take) => takeOut(stored, take).result));
  // 取り出し方は is int / (int) / (long)
  assert.deepEqual(results('object'), [
    ['number は 7', 'number は 7', 'InvalidCastException'],
    ['if の中に入らない', 'InvalidCastException', 'number は 7'],
    ['if の中に入らない', 'InvalidCastException', 'InvalidCastException'],
  ]);
  // 取り出し方は (int?) / (int) / is int
  assert.deepEqual(results('nullable'), [
    ['number は 12', 'number は 12', 'number は 12'],
    ['number は値なし', 'NullReferenceException', 'if の中に入らない'],
  ]);
});

test('文字列と値なしには、入れ物を作らない', () => {
  const inside = (kind) => boxCases[kind].stored.map((stored) => boxSteps(stored, 'item', 'is int')[1].inside);
  assert.deepEqual(inside('object').map(({ boxed }) => boxed), [true, true, false]);
  assert.equal(inside('nullable')[0].type, 'int');
  assert.equal(inside('nullable')[1], null);
  assert.match(read('types/03-nullable/boxed-nullable.out'), /a の中: Int32\nb の中: 何もない/);
});

test('対応表の矢印は、すべて隣の段を結ぶ', () => {
  for (const [name, { rows, edges }] of Object.entries(programReadingDiagrams)) {
    const ids = rows.flat().map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, name);
    const rowOf = (id) => rows.findIndex((row) => row.some((node) => node.id === id));
    for (const [from, to] of edges) assert.equal(rowOf(to), rowOf(from) + 1, `${name}: ${from} → ${to}`);
  }
});
