import test from 'node:test';
import assert from 'node:assert/strict';
import { exclusion, starter, marker } from './rewrite-model.mjs';

test('段を上げると文単位で隠す範囲を増やし、最後は空にする', () => {
  const source = 'using System;\n// 合計\n\n{\n    int a = 1;\n    int b = 2;\n    Console.WriteLine(\n        a + b);\n}';
  const one = starter(source, 1);
  assert.equal(one, source.replace('Console.WriteLine(\n        a + b);', marker));
  const half = starter(source, 2);
  assert.equal(half.split(marker).length - 1, 2);
  assert.ok(half.startsWith('using System;\n// 合計\n\n{\n    '));
  assert.ok(half.endsWith('    ' + marker + '\n}'));
  assert.equal(starter(source, 3), '');
});

test('途中で改行した式やコメントを分断しない', () => {
  const source = '/* memo\n  sample();\n*/\nvar names = items\n    .Select(x => x.Name)\n    .ToArray();\nConsole.WriteLine(names.Length);';
  assert.equal(starter(source, 2), '/* memo\n  sample();\n*/\n' + marker + '\n' + marker);
  assert.equal(starter('Console.WriteLine(1);', 1), marker);
});

test('終わらない待機を止める文を残す', () => {
  const source = 'cts.CancelAfter(30);\nawait Task.Delay(Timeout.Infinite, cts.Token);\nConsole.WriteLine(1);';
  assert.match(starter(source, 2), /^cts\.CancelAfter\(30\);/);
});

test('導入、出力なし、実行のたびに変わる例を除き、固定した乱数の例は使える', () => {
  const source = 'Console.WriteLine(42);';
  assert.ok(exclusion(source, '42', true));
  assert.ok(exclusion(source, '\n', false));
  assert.ok(exclusion('int x = 1;', undefined, false));
  for (const expr of ['DateTime.Now', 'Random.Shared.Next()', 'new Random().Next()', 'Guid.NewGuid()']) {
    assert.ok(exclusion('Console.WriteLine(' + expr + ');', undefined, false));
  }
  assert.equal(exclusion('Console.WriteLine(new Random(42).Next());', undefined, false), '');
  assert.equal(exclusion(source, undefined, false), '');
});
