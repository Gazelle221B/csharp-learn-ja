import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchKey } from './map-search.mjs';
import { paths, pathGroups, pathGroup } from './paths.mjs';

test('term search tolerates keyboard width, kana and whitespace without losing the # in C#', () => {
  assert.equal(searchKey('  Ｃ＃ 　ＳＱＬ'), 'c# sql');
  assert.equal(searchKey('ﾍﾞｸﾄﾙ'), searchKey('ベクトル'));
  assert.equal(searchKey('ぐらふ'), searchKey('グラフ'));
  assert.equal(searchKey('　'), '');
});

test('each path has one visible choice, a short description and an unambiguous home group', () => {
  assert.deepEqual(pathGroups.flatMap(({ slugs }) => slugs).sort(), paths.map(({ slug }) => slug).sort());
  for (const { slug, description } of paths) {
    assert.ok(pathGroup(slug), slug);
    assert.ok([...description].length <= 60, slug);
  }
  assert.equal(pathGroup('database'), 'applied');
  assert.equal(pathGroup('unity'), 'games');
  assert.equal(pathGroup('stale'), undefined);
});
