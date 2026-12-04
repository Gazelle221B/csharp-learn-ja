import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maskCsharp } from './concept-code.mjs';

test('masks comments, strings and characters while retaining code and source positions', () => {
  const source = '// foreach\r\nvar text = "foreach"; /* await\nList<int> */\nchar c = \'x\'; foreach (var x in xs) {}';
  const { code, syntax } = maskCsharp(source);
  assert.equal(code.length, source.length);
  assert.equal(syntax.length, source.length);
  assert.match(syntax, /char c = ' {2};/);
  assert.deepEqual([...code.matchAll(/\r|\n/g)].map(match => match.index),
    [...source.matchAll(/\r|\n/g)].map(match => match.index));
  assert.equal([...code.matchAll(/\bforeach\b/g)].length, 1);
  assert.ok(code.includes('foreach (var x in xs) {}'));
  assert.ok(!code.includes('List<int>'));
  assert.ok(!code.includes('await'));
  assert.ok(!code.includes("'x'"));
});

test('keeps string introducers only in syntax and masks escaped verbatim text', () => {
  const source = 'var a = @"say ""foreach"""; var b = $"hello"; var c = @$"world";';
  const { code, syntax } = maskCsharp(source);
  assert.ok(!code.includes('"'));
  assert.ok(!code.includes('foreach'));
  assert.ok(syntax.includes('@"'));
  assert.ok(syntax.includes('$"'));
  assert.ok(syntax.includes('@$"'));
  assert.ok(!syntax.includes('foreach'));
});

test('ordinary literals handle escaped quotes and escaped backslashes', () => {
  const source = String.raw`var a = "say \"foreach\" \\"; await Work();`;
  const { code } = maskCsharp(source);
  assert.ok(!code.includes('foreach'));
  assert.ok(code.includes('await Work()'));
});

test('retains interpolation expressions, nested strings and object initializer expressions', () => {
  const source = 'var a = $"literal foreach {items.Select(x => x + "await").Count()} {new Box { Value = 3 }}";';
  const { code } = maskCsharp(source);
  assert.ok(code.includes('items.Select(x => x +'));
  assert.ok(code.includes('new Box { Value = 3 }'));
  assert.ok(!code.includes('foreach'));
  assert.ok(!code.includes('await'));
});

test('ignores escaped interpolation braces and literal format specifiers', () => {
  const source = 'var a = $"{{foreach}} {amount:foreach} {amount,10:N2} {value?.Length ?? 0}";';
  const { code } = maskCsharp(source);
  assert.ok(!code.includes('foreach'));
  assert.ok(!code.includes('N2'));
  assert.ok(code.includes('amount,10'));
  assert.ok(code.includes('value?.Length ?? 0'));
});

test('handles nested interpolated literals and ternary expressions', () => {
  const source = 'var a = $"{(ok ? $"{items.Sum()}" : "foreach")}";';
  const { code, syntax } = maskCsharp(source);
  assert.ok(code.includes('items.Sum()'));
  assert.ok(!code.includes('foreach'));
  assert.equal([...syntax.matchAll(/\$"/g)].length, 2);
});

test('masks comments and character literals inside interpolation expressions', () => {
  const source = `var a = $"{Call('}', /* foreach */ values.Sum())}";`;
  const { code } = maskCsharp(source);
  assert.ok(code.includes('Call('));
  assert.ok(code.includes('values.Sum()'));
  assert.ok(!code.includes('foreach'));
  assert.ok(!code.includes("'}'"));
});

test('handles escaped braces immediately around an interpolation expression', () => {
  const source = 'var a = $"{{{values.Sum()}}}";';
  const { code } = maskCsharp(source);
  assert.ok(code.includes('values.Sum()'));
  assert.ok(!code.includes('{'));
  assert.ok(!code.includes('}'));
});

test('masks raw literals with embedded quote and comment characters', () => {
  const source = 'var a = """\nforeach "await" // List<int>\n""";\nawait Work();';
  const { code, syntax } = maskCsharp(source);
  assert.ok(!code.includes('foreach'));
  assert.ok(!code.includes('List<int>'));
  assert.equal([...code.matchAll(/await/g)].length, 1);
  assert.ok(syntax.includes('"""'));
});

test('supports raw interpolation with multiple dollars and literal single braces', () => {
  const source = 'var a = $$"""{foreach} {{items.Where(x => x > 0).Count()}}""";';
  const { code, syntax } = maskCsharp(source);
  assert.ok(!code.includes('foreach'));
  assert.ok(code.includes('items.Where(x => x > 0).Count()'));
  assert.ok(syntax.includes('$$"""'));
});

test('supports multiline verbatim interpolation', () => {
  const source = 'var a = $@"foreach\n{values.Sum()} ""await""";';
  const { code, syntax } = maskCsharp(source);
  assert.ok(code.includes('values.Sum()'));
  assert.ok(!code.includes('foreach'));
  assert.ok(!code.includes('await'));
  assert.ok(syntax.includes('$@"'));
  assert.equal(code.indexOf('\n'), source.indexOf('\n'));
});

test('treats literal Unicode as UTF-16 offsets and tolerates unfinished snippets', () => {
  const source = 'var a = "😀 foreach";\n/* unfinished await';
  const result = maskCsharp(source);
  assert.equal(result.code.length, source.length);
  assert.equal(result.syntax.length, source.length);
  assert.ok(!result.code.includes('foreach'));
  assert.ok(!result.code.includes('await'));
  assert.equal(maskCsharp('var a = "unfinished').code.length, 19);
});
