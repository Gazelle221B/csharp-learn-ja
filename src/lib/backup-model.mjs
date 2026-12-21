// Export and import of the learning record (docs/SPEC.md の「進捗」が正本).
// Pure functions only: the page reads and writes localStorage and hands the strings here.
import { blankBook, readBook } from './drill-model.mjs';
import { addDays, isPageId, isQuizId, readReviewState, writeReviewState } from './review-model.mjs';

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
/** @typedef {'too-large' | 'not-json' | 'not-backup' | 'newer-format' | 'bad-format' | 'too-many' | 'local-unreadable'} BackupProblem */
/** @typedef {{ ok: true, data: BackupData, savedOn: string, skipped: number } | { ok: false, problem: BackupProblem, message: string }} BackupResult */
/** @typedef {'too-large' | 'too-many' | 'drill-count' | 'local-unreadable'} ExportProblem */
/** @typedef {{ problem: 'long-draft', message: string, drafts: string[] }} ExportNotice */
/**
 * `text` is exactly what the page writes to the file. `notice` says what was left out of it, if anything.
 * @typedef {{ ok: true, backup: Backup, text: string, notice?: ExportNotice } | { ok: false, problem: ExportProblem, message: string }} ExportResult
 */
/** @typedef {'device' | 'file'} DrillSide */

export const backupApp = 'csharp-learn-ja';
/** Raise this and add one step to `migrations` whenever a saved shape changes. */
export const backupFormat = 1;
export const maxBackupBytes = 1024 * 1024;
/** Upper bound for the entries of one group in a file (pages, exercises, …). The site has a few thousand at most. */
export const maxEntries = 10000;
/** Upper bound for the draft code of one problem in a file, in characters. */
export const maxCodeLength = 100000;
/** Upper bound for a count of the daily drill in a file (finished sheets of a stage, sheets of a day).
 * Far above any real record, and small enough that adding them up and finishing one more sheet stay exact. */
export const maxCount = 1000000;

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

/** Plain words for each problem when reading, shown as they are. */
export const backupMessages = {
  'too-large': 'ファイルが大きすぎます（1MB まで）。このサイトで保存したファイルを選んでください。',
  'not-json': 'このファイルは読めませんでした。このサイトで保存したファイルを選んでください。',
  'not-backup': 'このサイトの記録のファイルではありません。',
  'newer-format': 'このファイルは、新しい版のサイトで保存されています。ページを読み込み直してから試してください。',
  'bad-format': 'ファイルの中身が壊れています。保存し直したファイルを選んでください。',
  'too-many': 'ファイルの中身が多すぎます。このサイトで保存したファイルを選んでください。',
  'local-unreadable': 'この端末の記録を読めなかったので、読み込みをやめました（何も書き換えていません）。',
};

/** Plain words for saving. Saving uses the same checks as reading, so a saved file always reads back. */
export const exportMessages = {
  'long-draft': '10万字を超える書きかけのコードは、ファイルに入れていません（この端末には残っています）。',
  'too-large': '記録が 1MB を超えてファイルに入らないので、長い書きかけのコードを減らしてから保存し直してください。',
  'too-many': '記録の数が1つのまとまりで 10000 個を超えたので、ファイルに保存できません。',
  'drill-count': '毎日5問の組数が 100万を超えたので、ファイルに保存できません。',
  'local-unreadable': 'この端末の記録に壊れて読めないところがあるので、ファイルに保存できません。',
};

/** Shown before the reader decides to import. */
export const importGuide = '読み込むと、ファイルの記録をこの端末の記録に足します。この端末の記録は、毎日5問を除いて減りません。毎日5問は、進んでいる方の記録にそろえます。';

/** Which daily drill record an import keeps (see `backupSummary`). */
export const drillMessages = {
  file: '毎日5問は、進んでいるファイルの記録にそろえます（この端末の解きかけの組と日ごとの数は、ファイルのものに替わります）。',
  device: '毎日5問は、進んでいるこの端末の記録をそのまま残します。',
};

const alone = '自分で書けた';
const helped = '見本を見て書けた';
// Exercise and problem ids, and page ids used as problem ids: plain path segments only.
const idPattern = /^[A-Za-z0-9][\w.-]*(?:\/[A-Za-z0-9][\w.-]*)*$/;
// A "自分で書く" result: the sample file and the level (1 to 3).
const rewritePattern = /^[A-Za-z0-9][\w.-]*(?:\/[A-Za-z0-9][\w.-]*)*\.cs#[1-3]$/;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
// The one key that would change an object's prototype. No id pattern lets it through; this keeps it so.
// Other names such as `constructor` are ordinary ids: every lookup uses Object.hasOwn.
const reservedKey = '__proto__';

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
/** @param {unknown} value @returns {value is string} */
const isId = (value) => typeof value === 'string' && value.length <= 200 && idPattern.test(value);
/** A real calendar day, checked as the review record does. @param {unknown} value @returns {value is string} */
const isDay = (value) => typeof value === 'string' && dayPattern.test(value) && addDays(value, 0) === value;
/** @param {string} text */
const byteLength = (text) => new TextEncoder().encode(text).length;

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

/** Thrown by `dataFromStorage` when a key holds text that is not JSON. Such a key is not "no record":
 * writing to it would replace what is there, so the page stops and shows a message
 * (`backupMessages['local-unreadable']` when importing, `exportMessages['local-unreadable']` when saving).
 */
export class LocalUnreadable extends Error {
  /** @param {string[]} keys */
  constructor(keys) {
    super(backupMessages['local-unreadable']);
    /** @type {'local-unreadable'} */
    this.problem = 'local-unreadable';
    /** The keys whose saved text could not be read. */
    this.keys = keys;
  }
}

/** `strict` is for a file from outside: it has upper bounds. This device's own record has none,
 * so nothing saved here is ever turned into "no record" for being large.
 * @typedef {{ skipped: number, strict: boolean }} Tally
 */

/** In a file, refuse a group larger than any real record. @param {unknown} value @param {Tally} tally */
function limit(value, tally) {
  if (!tally.strict) return;
  const size = Array.isArray(value) ? value.length : isRecord(value) ? Object.keys(value).length : 0;
  if (size > maxEntries) throw new TooMany();
}

/** Keep entries whose id and value pass, and count the rest.
 * @template T
 * @param {unknown} value
 * @param {(key: string) => boolean} keyOk
 * @param {(item: unknown) => item is T} valueOk
 * @param {Tally} tally
 * @returns {Record<string, T>}
 */
function entries(value, keyOk, valueOk, tally) {
  /** @type {Record<string, T>} */
  const kept = {};
  if (value === undefined) return kept;
  limit(value, tally);
  if (!isRecord(value)) {
    tally.skipped++;
    return kept;
  }
  for (const [key, item] of Object.entries(value)) {
    if (key !== reservedKey && keyOk(key) && valueOk(item)) kept[key] = item;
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
const isText = (v) => typeof v === 'string';
/** @param {unknown} v @returns {v is string} */
const isCode = (v) => isText(v) && v.length <= maxCodeLength;
/** @param {unknown} v */
const isDayCount = (v) => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= maxCount;
/** @param {string} key */
const isRewriteKey = (key) => key.length <= 240 && rewritePattern.test(key);

/** Read the review record through the site's reader, and count what it left out: each dropped
 * question, a quiz with no questions, and a page id that is not a page of the site.
 * @param {unknown} value @param {string} today @param {Tally} tally @returns {BackupData['review']}
 */
function cleanReview(value, today, tally) {
  // Sizes come first, so a broken shape elsewhere cannot let a huge group through.
  if (isRecord(value)) {
    limit(value.quizzes, tally);
    if (isRecord(value.quizzes)) for (const saved of Object.values(value.quizzes)) if (isRecord(saved)) limit(saved.items, tally);
  }
  if (!isRecord(value) || value.v !== 1 || !isRecord(value.quizzes)) {
    tally.skipped++;
    return emptyData().review;
  }
  const review = writeReviewState(readReviewState(value, today));
  for (const [quiz, saved] of Object.entries(value.quizzes)) {
    const kept = Object.hasOwn(review.quizzes, quiz) ? review.quizzes[quiz] : undefined;
    const given = isRecord(saved) && isRecord(saved.items) ? Object.keys(saved.items).length : 0;
    // A bad page and bad questions in one quiz are counted each.
    if (isRecord(saved) && saved.page !== undefined && !isPageId(saved.page)) tally.skipped++;
    if (!kept) tally.skipped += Math.max(1, given);
    else tally.skipped += given - Object.keys(kept.items).length;
  }
  return review;
}

/** Read the daily drill record through the site's reader. In a file, counts above `maxCount` are
 * refused first, so the sums stay exact and finishing one more sheet stays inside what `readBook` accepts.
 * @param {unknown} value @param {string} today @param {Tally} tally @returns {DrillBook}
 */
function cleanDrill(value, today, tally) {
  // Sizes come first, so a broken shape elsewhere cannot let a huge group through.
  if (isRecord(value)) {
    limit(value.records, tally);
    limit(value.days, tally);
  }
  if (!isRecord(value) || value.v !== 1 || !isRecord(value.records)) {
    tally.skipped++;
    return blankBook();
  }
  /** @type {Record<string, unknown>} */
  const days = {};
  if (isRecord(value.days)) {
    for (const [day, count] of Object.entries(value.days)) {
      // Days older than a week are dropped by readBook as usual; only broken ones count.
      if (isDay(day) && (!tally.strict || isDayCount(count))) days[day] = count;
      else tally.skipped++;
    }
  } else if (value.days !== undefined) tally.skipped++;
  /** @param {unknown} item */
  const inRange = (item) => !tally.strict || !isRecord(item) || typeof item.sheets !== 'number' || item.sheets <= maxCount;
  const records = Object.fromEntries(Object.entries(value.records).filter(([, item]) => inRange(item)));
  const book = readBook({ ...value, records, days }, today);
  // A file saved where the date is already one day ahead (another time zone) keeps that day.
  const tomorrow = addDays(today, 1);
  const ahead = days[tomorrow];
  if (typeof ahead === 'number' && Number.isInteger(ahead) && ahead > 0 && ahead <= maxCount) book.days[tomorrow] = ahead;
  tally.skipped += Object.keys(value.records).length - Object.keys(book.records).length;
  // A wrong stage number falls back to the default, and is still counted.
  if (value.active !== undefined && value.active !== book.active) tally.skipped++;
  if (value.next !== undefined && value.next !== book.next) tally.skipped++;
  return book;
}

/** Keep only well-formed records. Review and drill go through the readers the site already uses.
 * With `strict` (a file from outside), throws TooMany when a group is larger than any real record.
 * @param {unknown} value @param {string} today @param {boolean} strict
 * @returns {{ data: BackupData, skipped: number }}
 */
function clean(value, today, strict) {
  /** @type {Tally} */
  const tally = { skipped: 0, strict };
  const data = emptyData();
  if (!isRecord(value)) return { data, skipped: 1 };
  /** @type {Record<string, unknown>} */
  let progress = {};
  if (isRecord(value.progress)) progress = value.progress;
  else if (value.progress !== undefined) tally.skipped++;
  data.progress = {
    modules: entries(progress.modules, isPageId, isTrue, tally),
    exercises: entries(progress.exercises, isId, isTrue, tally),
    quizzes: entries(progress.quizzes, isQuizId, isScore, tally),
    problems: entries(progress.problems, isId, isTrue, tally),
  };
  data.exerciseModes = entries(value.exerciseModes, isId, isMode, tally);
  data.rewrite = entries(value.rewrite, isRewriteKey, isRewriteResult, tally);
  data.problemCode = entries(value.problemCode, isId, strict ? isCode : isText, tally);
  if (value.review !== undefined) data.review = cleanReview(value.review, today, tally);
  if (value.drill !== undefined) data.drill = cleanDrill(value.drill, today, tally);
  if (isPageId(value.lastPage)) data.lastPage = value.lastPage;
  else if (value.lastPage !== undefined && value.lastPage !== null) tally.skipped++;
  return { data, skipped: tally.skipped };
}

/** Turns what the site stores into the file's `data`. `stored` holds [key, saved text] for every key
 * of the site's storage (others are ignored). A missing key is no record. Text that is not JSON
 * (cut off halfway, for example) is not "no record": writing there would replace it, so this throws
 * `LocalUnreadable`, whatever the key. JSON with ill-formed entries reads as the pages read it.
 * This device's record has no upper bounds: a long draft or many entries are kept as they are.
 * Whenever this throws (also when storage refuses to be read), the page must stop before writing and
 * show `backupMessages['local-unreadable']` (`exportMessages['local-unreadable']` when saving).
 * @param {Iterable<[string, string | null]>} stored @param {string} today @returns {BackupData}
 */
export function dataFromStorage(stored, today) {
  /** @type {Record<string, unknown>} */
  const raw = {};
  /** @type {Record<string, string>} */
  const problemCode = {};
  /** @type {string[]} */
  const unreadable = [];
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
    try {
      raw[entry.field] = JSON.parse(text);
    } catch {
      unreadable.push(key);
    }
  }
  if (unreadable.length) throw new LocalUnreadable(unreadable);
  raw.problemCode = problemCode;
  return clean(raw, today, false).data;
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

/** @param {ExportProblem} problem @returns {ExportResult} */
const exportFail = (problem) => ({ ok: false, problem, message: exportMessages[problem] });

/** A daily drill count a file cannot hold (finished sheets of a stage, sheets of a day). @param {DrillBook} book */
const drillOverCount = (book) => Object.values(book.records).some((item) => item.sheets > maxCount)
  || Object.values(book.days).some((count) => count > maxCount);

/** The whole file and its text. Only the day is written, never the time. The text passes the same
 * checks as reading (entries per group, counts, size in bytes), so the reader can always load what was saved.
 * A draft too long for a file is left out and named in `notice`; it stays on this device.
 * Anything else a file cannot hold stops the saving with a sentence to show: nothing is dropped silently.
 * @param {BackupData} data @param {string} today @returns {ExportResult}
 */
export function buildBackup(data, today) {
  if (drillOverCount(data.drill)) return exportFail('drill-count');
  const drafts = Object.keys(data.problemCode).filter((id) => !isCode(data.problemCode[id]));
  const problemCode = Object.fromEntries(Object.entries(data.problemCode).filter(([id]) => !drafts.includes(id)));
  let checked;
  try {
    checked = clean({ ...data, problemCode }, today, true).data;
  } catch (error) {
    if (error instanceof TooMany) return exportFail('too-many');
    throw error;
  }
  /** @type {Backup} */
  const backup = { app: backupApp, format: backupFormat, savedOn: today, data: checked };
  const text = JSON.stringify(backup);
  if (byteLength(text) > maxBackupBytes) return exportFail('too-large');
  if (!drafts.length) return { ok: true, backup, text };
  return { ok: true, backup, text, notice: { problem: 'long-draft', message: exportMessages['long-draft'], drafts } };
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
  const savedOn = isDay(current.savedOn) ? current.savedOn : '';
  try {
    const { data, skipped } = clean(current.data, today, true);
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
  if (typeof text !== 'string' || byteLength(text) > maxBackupBytes) return fail('too-large');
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

/** The daily drill is taken whole from the side that is further ahead: more passed stages, then more
 * finished sheets, else this device. Mixing two half-done sheets would break them.
 * @param {DrillBook} local @param {DrillBook} incoming @returns {DrillSide}
 */
export function drillSide(local, incoming) {
  const [ourPassed, ourSheets] = drillScore(local);
  const [theirPassed, theirSheets] = drillScore(incoming);
  return theirPassed > ourPassed || (theirPassed === ourPassed && theirSheets > ourSheets) ? 'file' : 'device';
}

/** Combine this device's record with a file's. Apart from the daily drill (see `drillSide`),
 * nothing this device has is lost. Both arguments must already be checked (dataFromStorage, readBackup).
 * @param {BackupData} local @param {BackupData} incoming @returns {BackupData}
 */
export function mergeBackup(local, incoming) {
  /** @param {true} a */
  const done = (a) => a;
  /** @type {BackupData['review']['quizzes']} */
  const quizzes = { ...incoming.review.quizzes, ...local.review.quizzes };
  for (const [quiz, theirs] of Object.entries(incoming.review.quizzes)) {
    if (!Object.hasOwn(local.review.quizzes, quiz)) continue;
    const ours = local.review.quizzes[quiz];
    const page = ours.page ?? theirs.page;
    quizzes[quiz] = { ...(page ? { page } : {}), items: mergeMap(ours.items, theirs.items, moreReview) };
  }
  const drill = drillSide(local.drill, incoming.drill) === 'file' ? incoming.drill : local.drill;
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

/** Counts to show before the reader decides to import. With `local` (this device's record), it also
 * says which daily drill record the import keeps, with the sentence to show (`drillMessages`).
 * @param {BackupData} data @param {BackupData} [local]
 */
export function backupSummary(data, local) {
  const { modules, exercises, quizzes, problems } = data.progress;
  const counts = {
    pages: Object.keys(modules).length,
    exercises: Object.keys(exercises).length,
    quizzes: Object.keys(quizzes).length,
    problems: Object.keys(problems).length,
    reviews: Object.keys(data.review.quizzes).length,
    drillPassed: drillScore(data.drill)[0],
    drafts: Object.keys(data.problemCode).length,
  };
  if (!local) return counts;
  const drill = drillSide(local.drill, data.drill);
  return { ...counts, drill, drillMessage: drillMessages[drill] };
}
