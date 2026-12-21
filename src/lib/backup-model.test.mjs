import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  backupApp, backupFileName, backupFormat, backupMessages, backupSummary, buildBackup, dataFromStorage, drillMessages,
  drillSide, emptyData, exportMessages, importGuide, maxCodeLength, maxCount,
  excludedKeys, includedKeys, maxBackupBytes, maxEntries, mergeBackup, migrateBackup, parseBackup, readBackup,
  storageEntries,
} from './backup-model.mjs';
import { beginSheet, sheetSize, solve } from './drill-model.mjs';

const today = '2026-12-21';
const fixtureText = readFileSync(new URL('./fixtures/backup-v1.json', import.meta.url), 'utf8');
const fixture = JSON.parse(fixtureText);

/** @param {Partial<import('./backup-model.mjs').BackupData>} parts */
const data = (parts) => ({ ...emptyData(), ...parts });
/** @param {Record<string, unknown>} progress */
const progress = (progress) => ({ modules: {}, exercises: {}, quizzes: {}, problems: {}, ...progress });

function read(text) {
  const result = parseBackup(text, today);
  assert.equal(result.ok, true, result.ok ? '' : result.message);
  return result;
}

test('a format 1 file saved earlier still reads in full', () => {
  const result = read(fixtureText);
  assert.equal(result.savedOn, '2026-12-21');
  assert.equal(result.skipped, 0);
  assert.deepEqual(result.data, fixture.data);
});

test('saving and reading back gives the same record', () => {
  const stored = new Map(storageEntries(fixture.data).filter(([, text]) => text !== null));
  stored.set('cslearn:ai:key:v1', 'secret');
  stored.set('starlight-theme', 'dark');
  stored.set('cslearn:return', '{"stack":[]}');
  const local = dataFromStorage(stored, today);
  const built = buildBackup(local, today);
  assert.equal(built.ok, true);
  if (!built.ok) return;
  const { backup } = built;
  assert.equal(built.notice, undefined);
  assert.deepEqual(Object.keys(backup), ['app', 'format', 'savedOn', 'data']);
  assert.equal(backup.app, backupApp);
  assert.equal(backup.format, backupFormat);
  assert.equal(backup.savedOn, today);
  const { text } = built;
  assert.doesNotMatch(text, /secret|dark|stack/);
  const { data: back } = read(text);
  assert.deepEqual(back, fixture.data);
  const left = new Set(excludedKeys.map((item) => item.key));
  // Compare values, not text: key order inside the saved JSON does not matter.
  const plainText = (key) => key === 'cslearn:last' || key.startsWith('cslearn:problem-code:');
  const values = (list) => new Map(list.filter(([, t]) => t !== null).map(([key, t]) => [key, plainText(key) ? t : JSON.parse(t)]));
  assert.deepEqual(values(storageEntries(back)), values([...stored].filter(([key]) => !left.has(key))));
  assert.equal(backupFileName(today), 'cslearn-kiroku-2026-12-21.json');
});

test('an empty device writes nothing and saves an empty record', () => {
  const local = dataFromStorage([], today);
  assert.deepEqual(local, emptyData());
  assert.ok(storageEntries(local).every(([, text]) => text === null));
  const built = buildBackup(local, today);
  assert.equal(built.ok, true);
  if (built.ok) assert.deepEqual(read(built.text).data, emptyData());
});

test('broken text in storage reads as no record, as on the pages', () => {
  const local = dataFromStorage([['cslearn:v1', '{broken'], ['cslearn:last', 'javascript:alert(1)'], ['cslearn:review:v1', '[]']], today);
  assert.deepEqual(local, emptyData());
});

test('completed pages, exercises and problems: done on either side counts as done', () => {
  const local = data({ progress: progress({ modules: { 'a/one': true }, exercises: { x: true } }) });
  const file = data({ progress: progress({ modules: { 'a/two': true }, exercises: { x: true, y: true }, problems: { p: true } }) });
  assert.deepEqual(mergeBackup(local, file).progress, progress({
    modules: { 'a/one': true, 'a/two': true }, exercises: { x: true, y: true }, problems: { p: true },
  }));
});

test('knowledge check scores: the larger one', () => {
  const local = data({ progress: progress({ quizzes: { a: 3, b: 1 } }) });
  const file = data({ progress: progress({ quizzes: { a: 2, b: 4, c: 0 } }) });
  assert.deepEqual(mergeBackup(local, file).progress.quizzes, { a: 3, b: 4, c: 0 });
});

test('exercise and "自分で書く" results: 自分で書けた wins', () => {
  const local = data({ exerciseModes: { a: 'helped', b: 'alone' }, rewrite: { 'x/a.cs#1': '見本を見て書けた', 'x/a.cs#2': '自分で書けた' } });
  const file = data({ exerciseModes: { a: 'alone', b: 'helped', c: 'helped' }, rewrite: { 'x/a.cs#1': '自分で書けた', 'x/a.cs#2': '見本を見て書けた', 'x/a.cs#3': '見本を見て書けた' } });
  const merged = mergeBackup(local, file);
  assert.deepEqual(merged.exerciseModes, { a: 'alone', b: 'alone', c: 'helped' });
  assert.deepEqual(merged.rewrite, { 'x/a.cs#1': '自分で書けた', 'x/a.cs#2': '自分で書けた', 'x/a.cs#3': '見本を見て書けた' });
});

test('review schedule: one side kept as it is, a lower stage wins, then the earlier day', () => {
  const local = data({ review: { v: 1, quizzes: {
    q1: { page: 'a/one', items: { qa: { stage: 2, due: '2026-12-24' }, qb: { stage: 1, due: '2026-12-22' }, qc: { stage: 1, due: '2026-12-22' } } },
    q2: { items: { qa: { stage: 4, due: '2026-12-01' } } },
  } } });
  const file = data({ review: { v: 1, quizzes: {
    q1: { page: 'a/moved', items: { qa: { stage: 0, due: '2026-12-21' }, qb: { stage: 1, due: '2026-12-21' }, qc: { stage: 2, due: '2026-12-21' }, qd: { stage: 3, due: '2026-12-28' } } },
    q3: { page: 'b/two', items: { qa: { stage: 1, due: '2026-12-22' } } },
  } } });
  assert.deepEqual(mergeBackup(local, file).review, { v: 1, quizzes: {
    q1: { page: 'a/one', items: {
      qa: { stage: 0, due: '2026-12-21' }, qb: { stage: 1, due: '2026-12-21' }, qc: { stage: 1, due: '2026-12-22' }, qd: { stage: 3, due: '2026-12-28' },
    } },
    q2: { items: { qa: { stage: 4, due: '2026-12-01' } } },
    q3: { page: 'b/two', items: { qa: { stage: 1, due: '2026-12-22' } } },
  } });
});

test('daily drill: the whole book with more passed stages, then more finished sheets, else this device', () => {
  const sheet = (sheets, level) => ({ sheets, solved: 0, help: 0, retry: false, level, due: level ? '2026-12-22' : '' });
  const book = (records, active = 0) => ({ v: 1, active, next: 1, records, days: {} });
  const two = book({ 1: sheet(1, 1), 2: sheet(1, 1) });
  const oneMany = book({ 1: sheet(9, 1) }, 1);
  const oneFew = book({ 1: sheet(2, 1) });
  assert.equal(mergeBackup(data({ drill: oneMany }), data({ drill: two })).drill, two);
  assert.equal(mergeBackup(data({ drill: two }), data({ drill: oneMany })).drill, two);
  assert.equal(mergeBackup(data({ drill: oneFew }), data({ drill: oneMany })).drill, oneMany);
  assert.equal(mergeBackup(data({ drill: oneMany }), data({ drill: book({ 1: sheet(9, 1) }) })).drill, oneMany);
});

test('resume page: this device first, otherwise the file', () => {
  assert.equal(mergeBackup(data({ lastPage: 'a/one' }), data({ lastPage: 'b/two' })).lastPage, 'a/one');
  assert.equal(mergeBackup(data({}), data({ lastPage: 'b/two' })).lastPage, 'b/two');
  assert.equal('lastPage' in mergeBackup(data({}), data({})), false);
});

test('draft code: only for problems this device has no draft for', () => {
  const merged = mergeBackup(data({ problemCode: { a: 'mine' } }), data({ problemCode: { a: 'theirs', b: 'new' } }));
  assert.deepEqual(merged.problemCode, { a: 'mine', b: 'new' });
});

test('importing never takes anything away from this device', () => {
  const local = read(fixtureText).data;
  assert.deepEqual(mergeBackup(local, emptyData()), local);
  assert.deepEqual(mergeBackup(local, local), local);
  // A file that disagrees on everything: lower scores, weaker results, other drafts.
  const other = data({
    progress: progress({ quizzes: { 'vars-quiz': 1 } }),
    exerciseModes: { 'vars-1': 'helped' },
    rewrite: { 'get-started/04-variables-and-types/declare.cs#1': '見本を見て書けた' },
    lastPage: 'b/two',
    problemCode: { 'course-w1-book-cover': 'other' },
  });
  const merged = mergeBackup(local, other);
  for (const group of /** @type {const} */ (['modules', 'exercises', 'problems'])) {
    for (const id of Object.keys(local.progress[group])) assert.equal(merged.progress[group][id], true, id);
  }
  for (const [id, score] of Object.entries(local.progress.quizzes)) assert.ok(merged.progress.quizzes[id] >= score);
  assert.deepEqual(merged.exerciseModes, local.exerciseModes);
  assert.deepEqual(merged.rewrite, local.rewrite);
  assert.deepEqual(merged.review, local.review);
  assert.deepEqual(merged.drill, local.drill);
  assert.equal(merged.lastPage, local.lastPage);
  assert.deepEqual(merged.problemCode, local.problemCode);
});

test('a file from another site, a broken file or a too large file is refused', () => {
  const problem = (text) => {
    const result = parseBackup(text, today);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.message, backupMessages[result.problem]);
    return result.ok ? '' : result.problem;
  };
  assert.equal(problem('{not json'), 'not-json');
  assert.equal(problem('[]'), 'not-backup');
  assert.equal(problem(JSON.stringify({ ...fixture, app: 'other-site' })), 'not-backup');
  assert.equal(problem(JSON.stringify({ ...fixture, format: '1' })), 'bad-format');
  assert.equal(problem(JSON.stringify({ ...fixture, format: 1.5 })), 'bad-format');
  assert.equal(problem(JSON.stringify({ ...fixture, format: 0 })), 'bad-format');
  assert.equal(problem(JSON.stringify({ ...fixture, data: [] })), 'bad-format');
  assert.equal(problem(JSON.stringify({ ...fixture, data: 'x'.repeat(maxBackupBytes) })), 'too-large');
  // Size is counted in bytes, so Japanese text cannot slip past the limit.
  assert.equal(problem(JSON.stringify({ ...fixture, note: 'あ'.repeat(maxBackupBytes / 3 + 1) })), 'too-large');
});

test('a file from a newer site is not read', () => {
  const result = parseBackup(JSON.stringify({ ...fixture, format: backupFormat + 1 }), today);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.problem, 'newer-format');
    assert.match(result.message, /ページを読み込み直してから試してください/);
  }
});

test('more entries than the site could ever have are refused', () => {
  const modules = Object.fromEntries(Array.from({ length: maxEntries + 1 }, (_, i) => [`p/${i}`, true]));
  const result = parseBackup(JSON.stringify({ ...fixture, data: { progress: { modules } } }), today);
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.problem, 'too-many');
  const quizzes = Object.fromEntries(Array.from({ length: maxEntries + 1 }, (_, i) => [`q${i}`, { items: {} }]));
  const review = parseBackup(JSON.stringify({ ...fixture, data: { review: { v: 1, quizzes } } }), today);
  assert.equal(review.ok, false);
  if (!review.ok) assert.equal(review.problem, 'too-many');
});

test('ill-formed entries are left out and counted; links stay inside the site', () => {
  const result = read(JSON.stringify({ ...fixture, data: {
    progress: { modules: { 'https://evil.example': true, 'a/one': true, 'a/two': 'yes' }, exercises: { '<b>': true }, quizzes: { q: -1, r: 2 }, problems: [] },
    exerciseModes: { a: 'cheated' },
    rewrite: { 'x/a.cs#4': '自分で書けた', 'x/a.cs#1': '<img>' },
    review: { v: 1, quizzes: { q1: { page: 'javascript:alert(1)', items: { qa: { stage: 9, due: today }, qb: { stage: 1, due: today } } } } },
    drill: { v: 1, active: 0, next: 1, records: { 1: { sheets: 'x' } }, days: {} },
    lastPage: '../../etc',
    problemCode: { a: 42, b: 'ok' },
  } }));
  assert.deepEqual(result.data, data({
    progress: progress({ modules: { 'a/one': true }, quizzes: { r: 2 } }),
    review: { v: 1, quizzes: { q1: { items: { qb: { stage: 1, due: today } } } } },
    problemCode: { b: 'ok' },
  }));
  // 12 entries, and the review page that is not a page of the site.
  assert.equal(result.skipped, 13);
});

test('a missing date or a stray field in the file is not a problem', () => {
  const { savedOn, ...rest } = fixture;
  const result = read(JSON.stringify({ ...rest, extra: 1, data: { ...fixture.data, extra: 1 } }));
  assert.equal(result.savedOn, '');
  assert.deepEqual(result.data, fixture.data);
});

test('older files pass every conversion in order', () => {
  // The site is at format 1 today, so the steps are tried with a pretend chain up to format 3.
  const seen = (n) => (b) => ({ ...b, data: { seen: [...b.data.seen, n] } });
  const steps = { 1: seen(1), 2: seen(2) };
  assert.deepEqual(migrateBackup({ format: 1, data: { seen: [] } }, steps, 3), { format: 3, data: { seen: [1, 2] } });
  assert.deepEqual(migrateBackup({ format: 2, data: { seen: [] } }, steps, 3), { format: 3, data: { seen: [2] } });
  assert.throws(() => migrateBackup({ format: 1, data: { seen: [] } }, { 1: seen(1) }, 3));
  // Today a format 1 file needs no conversion at all.
  assert.deepEqual(migrateBackup({ format: 1, data: {} }), { format: 1, data: {} });
  assert.equal(readBackup({ ...fixture, format: 1 }, today).ok, true);
});

test('the summary counts what the file holds', () => {
  assert.deepEqual(backupSummary(read(fixtureText).data), {
    pages: 2, exercises: 2, quizzes: 1, problems: 1, reviews: 1, drillPassed: 2, drafts: 1,
  });
});

// Every name the site keeps in the browser must be on one of the two lists, so a new record
// is never silently left out of the file. Listed names must still be in use, too.
test('every cslearn: key in the source is either saved or left out on purpose', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  /** @type {string[]} */
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(?:ts|tsx|js|mjs|astro|mdx)$/.test(entry.name) && !/\.test\.mjs$/.test(entry.name) && entry.name !== 'backup-model.mjs') files.push(path);
    }
  };
  walk(root);
  const found = new Map();
  for (const file of files) {
    for (const [, key] of readFileSync(file, 'utf8').matchAll(/['"`](cslearn:[\w:.-]*|starlight-theme)['"`$]/g)) {
      if (!found.has(key)) found.set(key, file);
    }
  }
  const listed = new Set([...includedKeys.map((item) => item.key), ...excludedKeys.map((item) => item.key)]);
  for (const [key, file] of found) assert.ok(listed.has(key), `${key} (${file}) を backup-model.mjs の includedKeys か excludedKeys に載せてください`);
  for (const key of listed) assert.ok(found.has(key), `${key} はもうソースにありません。一覧から外してください`);
  assert.equal(includedKeys.filter((item) => excludedKeys.some((other) => other.key === item.key)).length, 0);
});

// Cases from the review of #127: saving and reading files must never take this device's record away.

/** A file holding `parts` as its data. @param {Record<string, unknown>} parts */
const fileWith = (parts) => JSON.stringify({ app: backupApp, format: backupFormat, savedOn: today, data: parts });

/** Import `text` into `stored` the way the page does: read both sides, merge, write what is not null.
 * @param {Map<string, string>} stored @param {string} text */
function importInto(stored, text) {
  const merged = mergeBackup(dataFromStorage(stored, today), read(text).data);
  for (const [key, value] of storageEntries(merged)) if (value !== null) stored.set(key, value);
}

test('a draft too long for a file stays on this device and is named, never dropped silently', () => {
  const long = 'x'.repeat(maxCodeLength + 1);
  const stored = new Map([['cslearn:problem-code:a', long], ['cslearn:problem-code:b', 'short']]);
  const local = dataFromStorage(stored, today);
  assert.equal(local.problemCode.a, long);
  const built = buildBackup(local, today);
  assert.equal(built.ok, true);
  if (!built.ok) return;
  assert.deepEqual(built.backup.data.problemCode, { b: 'short' });
  assert.deepEqual(built.notice, { problem: 'long-draft', message: exportMessages['long-draft'], drafts: ['a'] });
  // A short draft for the same problem in a file does not replace the long one here.
  importInto(stored, fileWith({ problemCode: { a: 'short from the file', c: 'new' } }));
  assert.equal(stored.get('cslearn:problem-code:a'), long);
  assert.equal(stored.get('cslearn:problem-code:c'), 'new');
});

test('a record over 1MB is refused when saving, so every saved file reads back', () => {
  const big = 'あ'.repeat(90000);
  assert.deepEqual(buildBackup(data({ problemCode: { a: big, b: big, c: big, d: big } }), today),
    { ok: false, problem: 'too-large', message: exportMessages['too-large'] });
  const three = buildBackup(data({ problemCode: { a: big, b: big, c: big } }), today);
  assert.equal(three.ok, true);
  if (three.ok) assert.deepEqual(read(three.text).data.problemCode, { a: big, b: big, c: big });
});

test('reading files again and again never turns this device\'s record into nothing', () => {
  const modules = (from, count) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`p/${from + i}`, true]));
  /** @type {Map<string, string>} */
  const stored = new Map();
  importInto(stored, fileWith({ progress: { modules: modules(0, 6000) } }));
  importInto(stored, fileWith({ progress: { modules: modules(6000, 6000) } }));
  assert.equal(Object.keys(dataFromStorage(stored, today).progress.modules).length, 12000);
  importInto(stored, fileWith({ progress: { modules: modules(12000, 1) } }));
  assert.equal(Object.keys(JSON.parse(stored.get('cslearn:v1') ?? '{}').modules).length, 12001);
  // Too many for one file: saving says so instead of writing a file that could not be read.
  assert.deepEqual(buildBackup(dataFromStorage(stored, today), today), { ok: false, problem: 'too-many', message: exportMessages['too-many'] });
});

test('when this device\'s record cannot be read, the import stops instead of starting from nothing', () => {
  const refusing = { *[Symbol.iterator]() { yield /** @type {[string, string]} */ (['cslearn:v1', '{}']); throw new Error('SecurityError'); } };
  assert.throws(() => dataFromStorage(refusing, today), /SecurityError/);
  assert.match(backupMessages['local-unreadable'], /読み込みをやめました/);
});

test('ids such as constructor are ordinary ids, and __proto__ is never taken in', () => {
  const quiz = (stage) => ({ items: { qa: { stage, due: today } } });
  const local = data({ review: { v: 1, quizzes: { other: quiz(1), prototype: quiz(2) } } });
  const file = read(fileWith({
    progress: { modules: { constructor: true }, quizzes: { constructor: 2 } },
    review: { v: 1, quizzes: { constructor: quiz(0), prototype: quiz(1) } },
  })).data;
  const merged = mergeBackup(local, file);
  assert.deepEqual(merged.review.quizzes.constructor, quiz(0));
  assert.deepEqual(merged.review.quizzes.prototype, quiz(1));
  assert.deepEqual(merged.review.quizzes.other, quiz(1));
  assert.equal(merged.progress.modules.constructor, true);
  assert.equal(merged.progress.quizzes.constructor, 2);
  const proto = read('{"app":"csharp-learn-ja","format":1,"data":{"progress":{"modules":{"__proto__":true}},'
    + '"review":{"v":1,"quizzes":{"__proto__":{"items":{"qa":{"stage":1,"due":"2026-12-21"}}}}}}}');
  assert.equal(proto.skipped, 2);
  assert.equal(Object.getPrototypeOf(proto.data.progress.modules), Object.prototype);
  assert.deepEqual(Object.keys(proto.data.review.quizzes), []);
});

test('the limit of 10000 also holds inside the review and the daily drill', () => {
  const many = (make) => Object.fromEntries(Array.from({ length: maxEntries + 1 }, (_, i) => make(i)));
  const problem = (parts) => {
    const result = parseBackup(fileWith(parts), today);
    return result.ok ? 'ok' : result.problem;
  };
  assert.equal(problem({ review: { v: 1, quizzes: { q: { items: many((i) => [`q${i.toString(36)}`, { stage: 1, due: today }]) } } } }), 'too-many');
  assert.equal(problem({ drill: { v: 1, active: 0, next: 1, records: many((i) => [String(i + 1), {}]), days: {} } }), 'too-many');
  assert.equal(problem({ drill: { v: 1, active: 0, next: 1, records: {}, days: many((i) => [`d${i}`, 1]) } }), 'too-many');
});

test('drill counts beyond any real record are refused, so finishing one more sheet stays in range', () => {
  const sheet = (sheets) => ({ sheets, solved: 0, help: 0, retry: false, level: 1, due: '2026-12-22' });
  const result = read(fileWith({ drill: {
    v: 1, active: 0, next: 1,
    records: { 1: sheet(Number.MAX_SAFE_INTEGER), 2: sheet(Number.MAX_SAFE_INTEGER - 1), 3: sheet(maxCount) },
    days: { [today]: Number.MAX_SAFE_INTEGER, '2026-12-20': maxCount },
  } }));
  assert.deepEqual(Object.keys(result.data.drill.records), ['3']);
  assert.deepEqual(result.data.drill.days, { '2026-12-20': maxCount });
  assert.equal(result.skipped, 3);
  let book = beginSheet(result.data.drill, 3);
  for (let i = 0; i < sheetSize; i++) book = solve(book, today);
  assert.equal(book.records[3].sheets, maxCount + 1);
  // The comparison of finished sheets stays exact at the largest accepted counts.
  const near = (sheets) => ({ ...emptyData().drill, records: { 1: sheet(sheets) } });
  assert.equal(drillSide(near(maxCount - 1), near(maxCount)), 'file');
  assert.equal(drillSide(near(maxCount), near(maxCount - 1)), 'device');
});

test('every ill-formed part is counted, including empty or broken review and drill parts', () => {
  const skipped = (parts) => read(fileWith(parts)).skipped;
  assert.equal(skipped({ progress: null }), 1);
  assert.equal(skipped({ review: { v: 1, quizzes: { q1: { items: {} } } } }), 1);
  assert.equal(skipped({ review: { v: 1, quizzes: { q1: { page: '../x', items: { qa: { stage: 1, due: today } } } } } }), 1);
  assert.equal(skipped({ review: { v: 2, quizzes: {} } }), 1);
  assert.equal(skipped({ drill: [] }), 1);
  const days = { '2026-12-20': -1, '2026-12-19': 'x', '2026-02-31': 1, someday: 1, '2026-12-21': 2 };
  const result = read(fileWith({ drill: { v: 1, active: 0, next: 1, records: {}, days } }));
  assert.equal(result.skipped, 4);
  assert.deepEqual(result.data.drill.days, { '2026-12-21': 2 });
});

test('a saved day that is not on the calendar reads as no day', () => {
  assert.equal(read(JSON.stringify({ ...fixture, savedOn: '2026-02-31' })).savedOn, '');
  assert.equal(read(JSON.stringify({ ...fixture, savedOn: '2024-02-29' })).savedOn, '2024-02-29');
});

test('before importing, the summary says which daily drill record is kept', () => {
  const file = read(fixtureText).data;
  const ahead = backupSummary(file, emptyData());
  assert.equal(ahead.drill, 'file');
  assert.equal(ahead.drillMessage, drillMessages.file);
  assert.deepEqual(mergeBackup(emptyData(), file).drill, file.drill);
  const behind = backupSummary(emptyData(), file);
  assert.equal(behind.drill, 'device');
  assert.equal(behind.drillMessage, drillMessages.device);
  assert.match(importGuide, /毎日5問を除いて減りません/);
});
