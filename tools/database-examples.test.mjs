import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { runBlock, verifyDatabase } from './verify-database.mjs';

test('7 回の掲載 SQL を各回独立した空のデータベースで実行', () => {
  assert.equal(verifyDatabase().length, 7);
});

test('複数文の順序、NULL、空の結果、値に含まれる区切りを区別する', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  runBlock(db, `-- 値 {"$name":"一;二"}
SELECT $name, NULL;
-- → 一;二 NULL
SELECT 1 WHERE 0;
-- → 0 行`);
  assert.throws(() => runBlock(db, 'SELECT 1; SELECT 2;\n-- → 1\n-- → 2'), /掲載結果/);
  assert.throws(() => runBlock(db, 'VALUES (1), (2);\n-- → 2\n-- → 1'), /掲載結果/);
  assert.throws(() => runBlock(db, 'SELECT NULL;'), /掲載結果/);
});

test('実習のキー違反、文の失敗後の変更、明示的な取消を確認する', t => {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
  t.after(() => db.close());
  const page = readFileSync(new URL('../src/content/docs/database/01-keys.mdx', import.meta.url), 'utf8');
  const seed = page.split('```sql')[1].split('```')[0];
  runBlock(db, seed);
  assert.throws(() => db.exec('INSERT INTO Brew VALUES (15,8,30,NULL)'), /FOREIGN KEY/);
  assert.throws(() => db.exec('DELETE FROM Tea WHERE id=1'), /FOREIGN KEY/);
  db.exec('BEGIN; UPDATE Brew SET score=3 WHERE id=12');
  assert.throws(() => db.exec('INSERT INTO Brew VALUES (13,3,30,NULL)'), /UNIQUE/);
  const score = () => db.prepare('SELECT score FROM Brew WHERE id=12').get().score;
  assert.equal(score(), 3);
  db.exec('ROLLBACK');
  assert.equal(score(), null);
});
