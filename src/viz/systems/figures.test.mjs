import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const docs = fileURLToPath(new URL('../../content/docs/systems/', import.meta.url));
const modules = readdirSync(here).filter((name) => name.endsWith('-figures.ts')).sort();
const lessons = readdirSync(docs).filter((name) => /^0\d-.*\.mdx$/.test(name));

test('7 回すべてに図のデータがある', () => {
  assert.equal(lessons.length, 7);
  assert.equal(modules.length, 7);
});

for (const name of modules) {
  const { figures } = await import(new URL(name, import.meta.url));
  const page = lessons.find((lesson) => lesson.includes(name.replace('-figures.ts', '')));
  const source = readFileSync(docs + page, 'utf8');
  const used = [...source.matchAll(/\{f\.(\w+)\}/g)].map((match) => match[1]);

  test(`${name}: 定義した図を、本文で 1 回ずつ使う`, () => {
    assert.deepEqual([...used].sort(), Object.keys(figures).sort());
  });

  test(`${name}: 説明と箱の言葉が空でなく、狭い画面で並べられる数に収まる`, () => {
    for (const [key, figure] of Object.entries(figures)) {
      assert.ok(figure.summary.length > 10, `${key}: 図の要点が短すぎます`);
      for (const row of figure.rows) {
        assert.ok(row.length >= 1 && row.length <= 4, `${key}: 1 行に ${row.length} 個の箱があります`);
        for (const box of row) {
          assert.ok(box.label.trim(), `${key}: 名前のない箱があります`);
          assert.notEqual(box.detail, '', `${key}: 中身が空の箱があります`);
        }
      }
    }
  });

  test(`${name}: 段階で見る図は 3 段以上あり、どの段にも説明と注目する箱がある`, () => {
    const staged = Object.entries(figures).filter(([, figure]) => figure.steps);
    assert.ok(staged.length >= 1);
    assert.equal(new Set(staged.map(([, figure]) => figure.title)).size, staged.length);
    for (const [key, figure] of staged) {
      assert.ok(figure.steps.length >= 3, `${key}: 段が足りません`);
      const known = new Set(figure.rows.flat().map((box) => box.id));
      for (const step of figure.steps) {
        assert.ok(step.note.trim() && step.active.length > 0, `${key}: 説明か注目する箱がありません`);
        for (const id of step.active) assert.ok(known.has(id), `${key}: 図にない箱 ${id} に注目しています`);
      }
    }
  });
}
