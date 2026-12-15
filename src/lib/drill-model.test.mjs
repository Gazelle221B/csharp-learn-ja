import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from './review-model.mjs';
import {
  answerMatches, beginSheet, blankBook, getRecord, markHelp, plan, questionNumber,
  readBook, solve, stageTotal,
} from './drill-model.mjs';

const day = '2028-02-28';
function finish(book, id, date = day) {
  book = beginSheet(book, id);
  do { book = solve(book, date); } while (getRecord(book, id).solved);
  return book;
}

test('出力は文字を区別し、スマホの全角入力や前後の改行は吸収する', () => {
  assert.ok(answerMatches('　３２\n', '32'));
  assert.ok(answerMatches('Ｔｒｕｅ', 'True'));
  assert.ok(!answerMatches('', '0'));
  assert.ok(!answerMatches('false', 'False'));
  assert.ok(!answerMatches('02', '2'));
  assert.ok(!answerMatches('2.0', '2'));
  assert.ok(!answerMatches('1 2', '12'));
});

test('1問ごとに再開できる。見本と開始位置チェックを本番に混ぜない', () => {
  let book = blankBook();
  assert.equal(plan(book, day).id, 1);
  book = beginSheet(book, 12);
  const visited = [];
  for (let n = 1; n <= 20; n++) {
    const q = questionNumber(getRecord(book, 12));
    visited.push(q);
    book = readBook(JSON.parse(JSON.stringify(solve(book, day))), day);
    if (n % 5) assert.equal(plan(book, day).id, 12);
    else book = beginSheet(book, 12);
  }
  assert.deepEqual(visited, Array.from({ length: 20 }, (_, i) => i + 1));
  assert.equal(questionNumber(getRecord(book, 12)), 1);
  assert.equal(getRecord(book, 12).level, 1);
  assert.equal(book.days[day], 4);
});

test('ヒントや誤答を何度記録しても1問。解き直すと5問終了、別の組で自力正解して進む', () => {
  const original = beginSheet(blankBook(), 3);
  let book = markHelp(markHelp(original));
  assert.equal(getRecord(original, 3).help, 0);
  assert.equal(getRecord(book, 3).solved, 0);
  book = markHelp(solve(book, day));
  assert.equal(getRecord(book, 3).help, 3);
  book = finish(book, 3);
  assert.equal(plan(book, day).passed, 0);
  assert.equal(plan(book, day).id, 3);
  assert.equal(questionNumber(getRecord(book, 3)), 6);
  assert.ok(getRecord(book, 3).retry);
  book = finish(book, 3);
  assert.equal(plan(book, day).passed, 1);
  assert.equal(plan(book, day).id, 4);
  assert.equal(getRecord(book, 3).due, '2028-02-29');
});

test('途中で段階を移っても、解きかけとヒントを段階ごとに保つ', () => {
  let book = markHelp(solve(beginSheet(blankBook(), 5), day));
  book = finish(book, 20);
  assert.equal(getRecord(book, 5).solved, 1);
  assert.equal(getRecord(book, 5).help, 2);
  assert.equal(getRecord(book, 20).help, 0);
  assert.equal(plan(beginSheet(book, 5), day).id, 5);
  assert.equal(plan(book, day).passed, 1);
});

test('翌日・3日後・7日後の復習を先取りや同日連打で消さない', () => {
  let book = finish(blankBook(), 6);
  for (const [delta, level] of [[1, 1], [4, 2], [11, 3]]) {
    const date = addDays(day, delta);
    book = finish(book, 6, addDays(date, -1));
    assert.equal(getRecord(book, 6).level, level);
    assert.equal(getRecord(book, 6).due, date);
    assert.deepEqual(plan(book, date).due, [6]);
    book = finish(book, 6, date);
    assert.equal(plan(book, date).id, 7);
  }
  assert.equal(getRecord(book, 6).level, 4);
  assert.equal(plan(finish(book, 6, addDays(day, 20)), addDays(day, 30)).due.length, 0);
  assert.equal(book.days[day], undefined);
});

test('後日つまずいたら、自力での合格数を保ち、もう一度練習して翌日から確かめ直す', () => {
  let book = finish(blankBook(), 4);
  book = finish(markHelp(beginSheet(book, 4)), 4, addDays(day, 1));
  assert.equal(plan(book, addDays(day, 1)).passed, 1);
  assert.equal(plan(book, addDays(day, 1)).id, 4);
  book = finish(book, 4, addDays(day, 1));
  assert.equal(getRecord(book, 4).level, 1);
  assert.equal(getRecord(book, 4).due, addDays(day, 2));
  assert.equal(plan(book, addDays(day, 1)).id, 5);
});

test('途中から始めても未学習の段階に戻れ、全段階終了時も復習できる', () => {
  let book = finish(blankBook(), stageTotal);
  assert.equal(plan(book, day).id, 1);
  for (let id = 1; id < stageTotal; id++) book = finish(book, id);
  assert.equal(plan(book, day).passed, stageTotal);
  assert.equal(plan(book, addDays(day, 1)).due.length, stageTotal);
  assert.ok(plan(book, day).id >= 1 && plan(book, day).id <= stageTotal);
});

test('破損や異なる版は無視し、正常な段階だけを読み直す', () => {
  for (const v of [null, [], false, 8, {}, { v: 2 }, { v: 1, records: null }]) {
    assert.deepEqual(readBook(v, day), blankBook());
  }
  const data = finish(blankBook(), 1);
  const record = data.records[1];
  data.records[2] = { ...record, solved: 5 };
  data.records[3] = { ...record, help: 31 };
  data.records[4] = { ...record, due: '2028-11-31' };
  data.records[5] = { ...record, level: 8 };
  data.records[6] = { ...record, sheets: -1 };
  data.records[7] = { ...record, retry: 'false' };
  data.records[8] = { ...record, due: '2099-10-01' };
  data.records[500] = record;
  data.active = -1;
  data.next = '1';
  data.days['2027-04-01'] = 100;
  data.days['2028-02-30'] = 100;
  data.extra = '<img src=x>';
  const book = readBook(data, day);
  assert.deepEqual(Object.keys(book.records), ['1', '8']);
  assert.deepEqual(book.records[1], record);
  assert.equal(book.records[8].due, addDays(day, 7));
  assert.equal(book.extra, undefined);
  assert.deepEqual(book.days, { [day]: 1 });
  assert.equal(book.active, 0);
  assert.equal(book.next, 1);
});

test('始めただけの組で期限が来た復習を追い越さない。解きかけなら続きから', () => {
  const tomorrow = addDays(day, 1);
  const book = beginSheet(finish(blankBook(), 6), 30);
  assert.equal(plan(book, tomorrow).id, 6);
  assert.equal(plan(solve(book, tomorrow), tomorrow).id, 30);
  assert.equal(plan(markHelp(book), tomorrow).id, 30);
});
