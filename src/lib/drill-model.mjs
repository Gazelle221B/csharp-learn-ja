import { addDays, reviewIntervals } from './review-model.mjs';

// This small record can also be read on the home page without loading the exercises.
// Bit i in help means the learner asked for help or made a mistake on question i.
/** @typedef {{sheets:number, solved:number, help:number, retry:boolean, level:number, due:string}} Sheet */
/** @typedef {{v:1, active:number, next:number, records:Record<number, Sheet>, days:Record<string, number>}} DrillBook */
export const stageTotal = 50;
export const sheetSize = 5;
export const variantCount = 4;
const finalLevel = reviewIntervals.length + 1;

/** @returns {DrillBook} */
export function blankBook() {
  return { v: 1, active: 0, next: 1, records: {}, days: {} };
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const object = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
/** @param {unknown} n @param {number} max @returns {n is number} */
const count = (n, max) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= max;
/** @param {unknown} n @returns {n is number} */
const validId = (n) => count(n, stageTotal) && n > 0;
/** @param {unknown} s @returns {s is string} */
const date = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;

/** @param {unknown} value @param {string} today @returns {DrillBook} */
export function readBook(value, today) {
  const book = blankBook();
  if (!object(value) || value.v !== 1 || !object(value.records)) return book;
  if (validId(value.active)) book.active = value.active;
  if (validId(value.next)) book.next = value.next;
  const latest = addDays(today, reviewIntervals[reviewIntervals.length - 1]);
  for (let id = 1; id <= stageTotal; id++) {
    const item = value.records[id];
    if (!object(item)) continue;
    const { sheets, solved, help, retry, level, due } = item;
    if (!count(sheets, Number.MAX_SAFE_INTEGER) || !count(solved, sheetSize - 1) ||
      !count(help, (1 << (solved + 1)) - 1) || typeof retry !== 'boolean' ||
      !count(level, finalLevel) || level > sheets || (retry && !sheets)) continue;
    const scheduled = level > 0 && level < finalLevel && !retry;
    if (scheduled ? !date(due) : due !== '') continue;
    book.records[id] = { sheets, solved, help, retry, level, due: String(due) > latest ? latest : String(due) };
  }
  if (object(value.days)) {
    for (let i = 0; i < 7; i++) {
      const key = addDays(today, -i);
      const number = value.days[key];
      if (count(number, Number.MAX_SAFE_INTEGER) && number) book.days[key] = number;
    }
  }
  return book;
}

/** @param {DrillBook} book @param {number} id @returns {Sheet} */
export function getRecord(book, id) {
  return book.records[id] ?? { sheets: 0, solved: 0, help: 0, retry: false, level: 0, due: '' };
}

/** n=0 is worked, 1..20 are practice, 21 is reserved for placement. @param {Sheet} item */
export function questionNumber(item) {
  return (item.sheets % variantCount) * sheetSize + item.solved + 1;
}

/** Keep case, leading zeroes and internal spaces: the text printed by C# matters.
 * @param {string} input @param {string} expected */
export function answerMatches(input, expected) {
  return input.trim().normalize('NFKC') === expected.normalize('NFKC');
}

/** @param {DrillBook} book @param {number} id @returns {DrillBook} */
export function beginSheet(book, id) {
  return validId(id) ? { ...book, active: id } : book;
}

/** @param {DrillBook} book @param {Sheet} record @returns {DrillBook} */
function replaceActive(book, record) {
  return { ...book, records: { ...book.records, [book.active]: record } };
}

/** @param {DrillBook} book */
export function markHelp(book) {
  const item = getRecord(book, book.active);
  if (!book.active || (item.help & (1 << item.solved))) return book;
  return replaceActive(book, { ...item, help: item.help | (1 << item.solved) });
}

/** Only a correct answer advances the position. A corrected sheet counts as work,
 * but not as an independent pass. Early practice cannot consume a future review.
 * @param {DrillBook} book @param {string} today @returns {DrillBook} */
export function solve(book, today) {
  const id = book.active;
  if (!id) return book;
  const item = getRecord(book, id);
  if (item.solved + 1 < sheetSize) return replaceActive(book, { ...item, solved: item.solved + 1 });
  const retry = item.help !== 0;
  let { level, due } = item;
  if (retry) {
    due = '';
  } else if (item.retry || level === 0 || (due && due <= today)) {
    level = item.retry ? 1 : level + 1;
    due = level < finalLevel ? addDays(today, reviewIntervals[level - 1]) : '';
  }
  const updated = replaceActive(book, { sheets: item.sheets + 1, solved: 0, help: 0, retry, level, due });
  updated.active = retry ? id : 0;
  if (!item.level && !retry) updated.next = id % stageTotal + 1;
  updated.days = { ...book.days, [today]: (book.days[today] ?? 0) + 1 };
  return readBook(updated, today);
}

/** Prefer unfinished work, then the oldest review, then the next new stage.
 * Practice started by hand never erases a different stage's partial sheet.
 * @param {DrillBook} book @param {string} today */
export function plan(book, today) {
  const ids = Array.from({ length: stageTotal }, (_, i) => i + 1);
  const due = ids.filter((id) => {
    const item = book.records[id];
    return item?.retry || (item?.due && item.due <= today);
  }).sort((a, b) => book.records[a].due.localeCompare(book.records[b].due));
  const passed = ids.filter((id) => book.records[id]?.level).length;
  const pending = ids.find((id) => book.records[id]?.solved || book.records[id]?.help);
  const upcoming = ids.map((id) => ((book.next + id - 2) % stageTotal) + 1).find((id) => !book.records[id]?.level);
  const active = getRecord(book, book.active);
  const ongoing = active.solved || active.help || active.retry ? book.active : 0;
  return { passed, due, id: ongoing || pending || due[0] || upcoming || stageTotal };
}
