// Export and import of the learning record (docs/SPEC.md の「進捗」が正本).
// Pure functions only: the page reads and writes localStorage and hands the strings here.
import { blankBook, readBook } from './drill-model.mjs';
import { isPageId, isQuizId, readReviewState, writeReviewState } from './review-model.mjs';

/** @typedef {import('./review-model.mjs').ReviewState} ReviewState */
/** @typedef {import('./drill-model.mjs').DrillBook} DrillBook */
/** @typedef {{ modules: Record<string, true>, exercises: Record<string, true>, quizzes: Record<string, number>, problems: Record<string, true> }} Progress */
/** @typedef {'alone' | 'helped'} ExerciseMode */
/**
 * @typedef {{
 *   progress: Progress,
 *   exerciseModes: Record<string, ExerciseMode>,
 *   rewrite: Record<string, string>,
 *   review: { v: 1, quizzes: ReviewState['quizzes'] },
 *   drill: DrillBook,
 *   lastPage?: string,
 *   problemCode: Record<string, string>,
 * }} BackupData
 */
/** @typedef {{ app: string, format: number, savedOn: string, data: BackupData }} Backup */
/** @typedef {'too-large' | 'not-json' | 'not-backup' | 'newer-format' | 'bad-format' | 'too-many'} BackupProblem */
/** @typedef {{ ok: true, data: BackupData, savedOn: string, skipped: number } | { ok: false, problem: BackupProblem, message: string }} BackupResult */

export const backupApp = 'csharp-learn-ja';
/** Raise this and add one step to `migrations` whenever a saved shape changes. */
export const backupFormat = 1;
export const maxBackupBytes = 1024 * 1024;
/** Upper bound for the entries of one group (pages, exercises, …). The site has a few thousand at most. */
export const maxEntries = 10000;
/** Upper bound for the draft code of one problem, in characters. */
export const maxCodeLength = 100000;

const problemCodePrefix = 'cslearn:problem-code:';

/** Every key the site stores, and where it goes in the file. `prefix` keys end with an id.
 * @type {{ key: string, field: keyof BackupData, prefix?: true }[]}
 */
export const includedKeys = [
  { key: 'cslearn:v1', field: 'progress' },
  { key: 'cslearn:exercise-mode:v1', field: 'exerciseModes' },
  { key: 'cslearn:rewrite:v1', field: 'rewrite' },
  { key: 'cslearn:review:v1', field: 'review' },
  { key: 'cslearn:drill:v1', field: 'drill' },
  { key: 'cslearn:last', field: 'lastPage' },
  { key: problemCodePrefix, field: 'problemCode', prefix: true },
];

/** Names that never go in the file, with the reason. The signals are names of events, not saved records.
 * @type {{ key: string, reason: string }[]}
 */
export const excludedKeys = [
  { key: 'cslearn:ai:v1', reason: 'AI の接続先とモデル名。端末ごとに決める' },
  { key: 'cslearn:ai:key:v1', reason: 'AI のキー。人に渡すと使われてしまう' },
  { key: 'starlight-theme', reason: '明暗の選択。端末ごとに決める' },
  { key: 'cslearn:return', reason: '戻る札。タブを閉じると消える' },
  { key: 'cslearn:progress', reason: '合図の名前。記録ではない' },
  { key: 'cslearn:reset', reason: '合図の名前。記録ではない' },
  { key: 'cslearn:review', reason: '合図の名前。記録ではない' },
];

/** Plain words for each problem, shown as they are. */
export const backupMessages = {
  'too-large': 'ファイルが大きすぎます（1MB まで）。このサイトで保存したファイルを選んでください。',
  'not-json': 'このファイルは読めませんでした。このサイトで保存したファイルを選んでください。',
  'not-backup': 'このサイトの記録のファイルではありません。',
  'newer-format': 'このファイルは、新しい版のサイトで保存されています。ページを読み込み直してから試してください。',
  'bad-format': 'ファイルの中身が壊れています。保存し直したファイルを選んでください。',
  'too-many': 'ファイルの中身が多すぎます。このサイトで保存したファイルを選んでください。',
};

const alone = '自分で書けた';
const helped = '見本を見て書けた';
// Exercise and problem ids, and page ids used as problem ids: plain path segments only.
const idPattern = /^[A-Za-z0-9][\w.-]*(?:\/[A-Za-z0-9][\w.-]*)*$/;
// A "自分で書く" result: the sample file and the level (1 to 3).
const rewritePattern = /^[A-Za-z0-9][\w.-]*(?:\/[A-Za-z0-9][\w.-]*)*\.cs#[1-3]$/;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
/** @param {unknown} value @returns {value is string} */
const isId = (value) => typeof value === 'string' && value.length <= 200 && idPattern.test(value);

/** @returns {BackupData} */
export function emptyData() {
  return {
    progress: { modules: {}, exercises: {}, quizzes: {}, problems: {} },
    exerciseModes: {},
    rewrite: {},
    review: { v: 1, quizzes: {} },
    drill: blankBook(),
    problemCode: {},
  };
}

/** The file name the browser saves. @param {string} today */
export const backupFileName = (today) => `cslearn-kiroku-${today}.json`;

class TooMany extends Error {}

/** Keep entries whose id and value pass, and count the rest.
 * @template T
 * @param {unknown} value
 * @param {(key: string) => boolean} keyOk
 * @param {(item: unknown) => item is T} valueOk
 * @param {{ skipped: number }} tally
 * @returns {Record<string, T>}
 */
function entries(value, keyOk, valueOk, tally) {
  /** @type {Record<string, T>} */
  const kept = {};
  if (value === undefined) return kept;
  if (!isRecord(value)) {
    tally.skipped++;
    return kept;
  }
  const list = Object.entries(value);
  if (list.length > maxEntries) throw new TooMany();
  for (const [key, item] of list) {
    if (keyOk(key) && valueOk(item)) kept[key] = item;
    else tally.skipped++;
  }
  return kept;
}

/** @param {unknown} v @returns {v is true} */
const isTrue = (v) => v === true;
/** @param {unknown} v @returns {v is number} */
const isScore = (v) => Number.isInteger(v) && Number(v) >= 0 && Number(v) <= 1000;
/** @param {unknown} v @returns {v is ExerciseMode} */
const isMode = (v) => v === 'alone' || v === 'helped';
/** @param {unknown} v @returns {v is string} */
const isRewriteResult = (v) => v === alone || v === helped;
/** @param {unknown} v @returns {v is string} */
const isCode = (v) => typeof v === 'string' && v.length <= maxCodeLength;
/** @param {string} key */
const isRewriteKey = (key) => key.length <= 240 && rewritePattern.test(key);

/** @param {unknown} value @returns {number} */
function reviewCount(value) {
  if (!isRecord(value) || !isRecord(value.quizzes)) return 0;
  return Object.values(value.quizzes).reduce((sum, quiz) => sum + (isRecord(quiz) && isRecord(quiz.items) ? Object.keys(quiz.items).length : 0), 0);
}

/** Keep only well-formed records. Review and drill go through the readers the site already uses.
 * Throws TooMany when a group is larger than any real record.
 * @param {unknown} value @param {string} today @returns {{ data: BackupData, skipped: number }}
 */
function clean(value, today) {
  const tally = { skipped: 0 };
  const data = emptyData();
  if (!isRecord(value)) return { data, skipped: 1 };
  let progress = value.progress ?? {};
  if (!isRecord(progress)) {
    tally.skipped++;
    progress = {};
  }
  data.progress = {
    modules: entries(progress.modules, isPageId, isTrue, tally),
    exercises: entries(progress.exercises, isId, isTrue, tally),
    quizzes: entries(progress.quizzes, isQuizId, isScore, tally),
    problems: entries(progress.problems, isId, isTrue, tally),
  };
  data.exerciseModes = entries(value.exerciseModes, isId, isMode, tally);
  data.rewrite = entries(value.rewrite, isRewriteKey, isRewriteResult, tally);
  data.problemCode = entries(value.problemCode, isId, isCode, tally);
  if (isRecord(value.review) && isRecord(value.review.quizzes) && Object.keys(value.review.quizzes).length > maxEntries) throw new TooMany();
  if (value.review !== undefined) {
    data.review = writeReviewState(readReviewState(value.review, today));
    tally.skipped += reviewCount(value.review) - reviewCount(data.review);
  }
  if (value.drill !== undefined) {
    data.drill = readBook(value.drill, today);
    if (!isRecord(value.drill) || value.drill.v !== 1 || !isRecord(value.drill.records)) tally.skipped++;
    else tally.skipped += Object.keys(value.drill.records).length - Object.keys(data.drill.records).length;
  }
  if (isPageId(value.lastPage)) data.lastPage = value.lastPage;
  else if (value.lastPage !== undefined && value.lastPage !== null) tally.skipped++;
  return { data, skipped: Math.max(0, tally.skipped) };
}

/** Turns what the site stores into the file's `data`. `stored` holds [key, saved text] for every key
 * of the site's storage (others are ignored); broken text reads as no record, as on the pages.
 * @param {Iterable<[string, string | null]>} stored @param {string} today @returns {BackupData}
 */
export function dataFromStorage(stored, today) {
  /** @type {Record<string, unknown>} */
  const raw = {};
  /** @type {Record<string, string>} */
  const problemCode = {};
  for (const [key, text] of stored) {
    if (text === null) continue;
    if (key.startsWith(problemCodePrefix)) {
      problemCode[key.slice(problemCodePrefix.length)] = text;
      continue;
    }
    const entry = includedKeys.find((item) => !item.prefix && item.key === key);
    if (!entry) continue;
    if (entry.field === 'lastPage') {
      raw.lastPage = text;
      continue;
    }
    try { raw[entry.field] = JSON.parse(text); } catch { /* Same as the pages: unreadable means not saved. */ }
  }
  raw.problemCode = problemCode;
  try {
    return clean(raw, today).data;
  } catch {
    return emptyData();
  }
}

/** The [key, text] pairs to write back. `null` means there is nothing to write for that key:
 * skip it rather than remove it, so an import never takes anything away.
 * @param {BackupData} data @returns {[string, string | null][]}
 */
export function storageEntries(data) {
  /** @type {(value: Record<string, unknown>) => boolean} */
  const empty = (value) => Object.keys(value).length === 0;
  const { modules, exercises, quizzes, problems } = data.progress;
  /** @type {[string, string | null][]} */
  const list = [
    ['cslearn:v1', [modules, exercises, quizzes, problems].every(empty) ? null : JSON.stringify(data.progress)],
    ['cslearn:exercise-mode:v1', empty(data.exerciseModes) ? null : JSON.stringify(data.exerciseModes)],
    ['cslearn:rewrite:v1', empty(data.rewrite) ? null : JSON.stringify(data.rewrite)],
    ['cslearn:review:v1', empty(data.review.quizzes) ? null : JSON.stringify(data.review)],
    ['cslearn:drill:v1', JSON.stringify(data.drill) === JSON.stringify(emptyData().drill) ? null : JSON.stringify(data.drill)],
    ['cslearn:last', data.lastPage ?? null],
  ];
  for (const [id, code] of Object.entries(data.problemCode)) list.push([problemCodePrefix + id, code]);
  return list;
}

/** The whole file. Only the day is written, never the time.
 * @param {BackupData} data @param {string} today @returns {Backup}
 */
export function buildBackup(data, today) {
  return { app: backupApp, format: backupFormat, savedOn: today, data: clean(data, today).data };
}

/** Steps from one format to the next: `migrations[1]` turns a format 1 file into format 2. None yet.
 * @type {Record<number, (backup: Record<string, unknown>) => Record<string, unknown>>}
 */
export const migrations = {};

/** Bring an older file up to the current format, one step at a time.
 * `steps` and `target` are there for the tests; the site always uses the defaults.
 * @param {Record<string, unknown>} backup
 * @param {Record<number, (backup: Record<string, unknown>) => Record<string, unknown>>} [steps]
 * @param {number} [target]
 */
export function migrateBackup(backup, steps = migrations, target = backupFormat) {
  let current = backup;
  for (let format = Number(current.format); format < target; format++) {
    const step = steps[format];
    if (!step) throw new Error(`format ${format} から上げる変換がありません`);
    current = { ...step(current), format: format + 1 };
  }
  return current;
}

/** @param {BackupProblem} problem @returns {BackupResult} */
const fail = (problem) => ({ ok: false, problem, message: backupMessages[problem] });

/** Check a parsed file. Everything is checked before anything is written.
 * @param {unknown} value @param {string} today @returns {BackupResult}
 */
export function readBackup(value, today) {
  if (!isRecord(value) || value.app !== backupApp) return fail('not-backup');
  const { format } = value;
  if (!Number.isInteger(format) || Number(format) < 1) return fail('bad-format');
  if (Number(format) > backupFormat) return fail('newer-format');
  let current;
  try {
    current = migrateBackup(value);
  } catch {
    return fail('bad-format');
  }
  if (!isRecord(current.data)) return fail('bad-format');
  const savedOn = typeof current.savedOn === 'string' && dayPattern.test(current.savedOn) ? current.savedOn : '';
  try {
    const { data, skipped } = clean(current.data, today);
    return { ok: true, data, savedOn, skipped };
  } catch (error) {
    if (error instanceof TooMany) return fail('too-many');
    throw error;
  }
}

/** Check the text of a chosen file: size first, then the contents.
 * @param {string} text @param {string} today @returns {BackupResult}
 */
export function parseBackup(text, today) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > maxBackupBytes) return fail('too-large');
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return fail('not-json');
  }
  return readBackup(value, today);
}

/** @template T @param {Record<string, T>} local @param {Record<string, T>} incoming @param {(a: T, b: T) => T} pick */
function mergeMap(local, incoming, pick) {
  /** @type {Record<string, T>} */
  const merged = { ...incoming, ...local };
  for (const [key, value] of Object.entries(incoming)) {
    if (Object.hasOwn(local, key)) merged[key] = pick(local[key], value);
  }
  return merged;
}

/** Fewer correct answers in a row means more reviews to come; on a tie the earlier day.
 * @param {{ stage: number, due: string }} a @param {{ stage: number, due: string }} b
 */
const moreReview = (a, b) => (a.stage !== b.stage ? (a.stage < b.stage ? a : b) : (a.due <= b.due ? a : b));

/** @param {DrillBook} book */
function drillScore(book) {
  const records = Object.values(book.records);
  return [records.filter((item) => item.level).length, records.reduce((sum, item) => sum + item.sheets, 0)];
}

/** Combine this device's record with a file's. Nothing this device has is lost.
 * Both arguments must already be checked (dataFromStorage, readBackup).
 * @param {BackupData} local @param {BackupData} incoming @returns {BackupData}
 */
export function mergeBackup(local, incoming) {
  /** @param {true} a */
  const done = (a) => a;
  /** @type {BackupData['review']['quizzes']} */
  const quizzes = { ...incoming.review.quizzes, ...local.review.quizzes };
  for (const [quiz, theirs] of Object.entries(incoming.review.quizzes)) {
    const ours = local.review.quizzes[quiz];
    if (!ours) continue;
    const page = ours.page ?? theirs.page;
    quizzes[quiz] = { ...(page ? { page } : {}), items: mergeMap(ours.items, theirs.items, moreReview) };
  }
  const [ourPassed, ourSheets] = drillScore(local.drill);
  const [theirPassed, theirSheets] = drillScore(incoming.drill);
  const drill = theirPassed > ourPassed || (theirPassed === ourPassed && theirSheets > ourSheets) ? incoming.drill : local.drill;
  const lastPage = local.lastPage ?? incoming.lastPage;
  return {
    progress: {
      modules: mergeMap(local.progress.modules, incoming.progress.modules, done),
      exercises: mergeMap(local.progress.exercises, incoming.progress.exercises, done),
      quizzes: mergeMap(local.progress.quizzes, incoming.progress.quizzes, Math.max),
      problems: mergeMap(local.progress.problems, incoming.progress.problems, done),
    },
    exerciseModes: mergeMap(local.exerciseModes, incoming.exerciseModes, (a, b) => (a === 'alone' || b === 'alone' ? 'alone' : a)),
    rewrite: mergeMap(local.rewrite, incoming.rewrite, (a, b) => (a === alone || b === alone ? alone : a)),
    review: { v: 1, quizzes },
    drill,
    ...(lastPage ? { lastPage } : {}),
    problemCode: mergeMap(local.problemCode, incoming.problemCode, (a) => a),
  };
}

/** Counts to show before the reader decides to import. @param {BackupData} data */
export function backupSummary(data) {
  const { modules, exercises, quizzes, problems } = data.progress;
  return {
    pages: Object.keys(modules).length,
    exercises: Object.keys(exercises).length,
    quizzes: Object.keys(quizzes).length,
    problems: Object.keys(problems).length,
    reviews: Object.keys(data.review.quizzes).length,
    drillPassed: drillScore(data.drill)[0],
    drafts: Object.keys(data.problemCode).length,
  };
}
