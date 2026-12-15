import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isMain } from './is-main.mjs';
import { DatabaseSync } from 'node:sqlite';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';

const docs = new URL('../src/content/docs/database/', import.meta.url);
const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
const lessons = [
  '01-keys', '02-query', '03-join', '04-group',
  '05-update', '06-index', '07-evolve',
];

function* sqlBlocks(node) {
  if (node.type === 'code' && node.lang?.toLowerCase() === 'sql') yield node;
  for (const child of node.children ?? []) yield* sqlBlocks(child);
}

// 結果の各行は SQL の末尾に「-- → 」で載せる。空の結果にも印を付ける。
// 一つの枠に複数の文があるときは、SQLite が読み取った長さずつ進める。
export function runBlock(db, source) {
  let sql = source.trim();
  while (sql) {
    const bind = sql.match(/^-- 値 (.+)\n/);
    if (bind) sql = sql.slice(bind[0].length);
    const stmt = db.prepare(sql);
    assert.ok(stmt.sourceSQL.length > 0, '実行する SQL 文がありません');
    sql = sql.slice(stmt.sourceSQL.length).trim();
    const args = bind ? [JSON.parse(bind[1])] : [];
    if (!stmt.columns().length) {
      stmt.run(...args);
      continue;
    }
    stmt.setReturnArrays(true);
    const rows = stmt.all(...args);
    // 計画の選択や説明文は SQLite の版や統計で変わり得る。
    if (/^EXPLAIN QUERY PLAN\b/i.test(stmt.sourceSQL)) {
      assert.ok(rows.length && rows.every(row =>
        row.length === 4 && typeof row[3] === 'string' && row[3].length > 0));
      continue;
    }
    const expected = [];
    while (sql.startsWith('-- → ')) {
      const [line] = sql.split('\n', 1);
      expected.push(line.slice('-- → '.length));
      sql = sql.slice(line.length).trim();
    }
    const actual = [];
    if (!rows.length) actual.push('0 行');
    for (const row of rows)
      actual.push(row.map(value => value === null ? 'NULL' : String(value)).join(' '));
    assert.deepEqual(actual, expected, '掲載結果と実行結果が異なります\n' + stmt.sourceSQL +
      '\n実際の結果\n' + actual.join('\n'));
  }
}

export function verifyDatabase() {
  let seed;
  return lessons.map(slug => {
    const page = readFileSync(new URL(slug + '.mdx', docs), 'utf8');
    const blocks = [...sqlBlocks(processor.parse(page))];
    assert.ok(blocks.length >= 2, slug + ' の準備と実習の SQL が必要です');
    seed ??= blocks[0].value;
    assert.equal(blocks[0].value, seed, slug + ' の初期データが異なります');
    const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
    try {
      for (const [index, block] of blocks.entries()) {
        try {
          runBlock(db, block.value);
          if (index === 0) {
            assert.equal(db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
            assert.equal(db.prepare('SELECT COUNT(*) AS n FROM Tea').get().n, 3);
            assert.equal(db.prepare('SELECT COUNT(*) AS n FROM Brew').get().n, 4);
          }
        } catch (error) {
          throw new Error(`${slug}.mdx:${block.position.start.line} ${error.message}`, { cause: error });
        }
      }
      assert.equal(db.isTransaction, false, slug + ' の処理が未確定です');
      assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
      return { slug, blocks: blocks.length };
    } finally {
      db.close();
    }
  });
}

if (isMain(import.meta)) {
  for (const { slug, blocks } of verifyDatabase())
    console.log(`${slug} SQLite 検証成功 ${blocks} 枠`);
}
