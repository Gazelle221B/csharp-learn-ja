// Spaced review for knowledge checks. Only ids, a stage and a due day are kept:
// never question text, code, correct answers or the choice the reader picked.

/** Stage 4 records completion; its day is retained but never counted as due.
 * @typedef {{ stage: number, due: string }} ReviewItem */
/** @typedef {{ page?: string, items: Record<string, ReviewItem> }} ReviewQuiz */
/** @typedef {{ quizzes: Record<string, ReviewQuiz> }} ReviewState */
/** @typedef {{ quiz: string, page?: string, key: string, stage: number, due: string }} DueItem */

/** Days until the next review after each correct answer; one more correct answer finishes it. */
export const reviewIntervals = [1, 3, 7];
const lastStage = reviewIntervals.length;
const quizPattern = /^[a-z0-9][a-z0-9-]{0,99}$/;
const keyPattern = /^q[0-9a-z]{1,7}(?:-[1-9][0-9]?)?$/;
const pagePattern = /^[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_-]*)*$/i;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

/** @param {unknown} value @returns {value is string} */
export const isQuizId = (value) => typeof value === 'string' && quizPattern.test(value);

/** A page id becomes a link inside the site, so it may only hold plain path segments.
 * @param {unknown} value @returns {value is string}
 */
export const isPageId = (value) => typeof value === 'string' && value.length <= 200 && pagePattern.test(value);

/** @param {string} text */
function hash(text) {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 0x01000193);
  return (value >>> 0).toString(36);
}

/** Stable keys from the question texts, so reordering or adding questions keeps old schedules.
 * @param {string[]} texts
 */
export function questionKeys(texts) {
  /** @type {Map<string, number>} */
  const seen = new Map();
  return texts.map((text) => {
    const key = 'q' + hash(String(text).replace(/\s+/g, ' ').trim());
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    return count === 1 ? key : `${key}-${count}`;
  });
}

/** @param {number} value */
const pad = (value) => String(value).padStart(2, '0');

/** The reader's own calendar day, so "tomorrow" starts at their midnight. @param {Date} [date] */
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** @param {string} day @param {number} days */
export function addDays(day, days) {
  const [year, month, date] = day.split('-').map(Number);
  return localDay(new Date(year, month - 1, date + days));
}

/** @param {unknown} value @returns {value is string} */
const isDay = (value) => typeof value === 'string' && dayPattern.test(value) && addDays(value, 0) === value;

/** Keep only well-formed entries; anything else is treated as never saved.
 * @param {unknown} value @param {string} today @returns {ReviewState}
 */
export function readReviewState(value, today) {
  /** @type {Record<string, ReviewQuiz>} */
  const quizzes = {};
  if (!isRecord(value) || value.v !== 1 || !isRecord(value.quizzes)) return { quizzes };
  // A clock that was set ahead must not hide a question for months.
  const latest = addDays(today, reviewIntervals[lastStage - 1]);
  for (const [quiz, saved] of Object.entries(value.quizzes)) {
    if (!isQuizId(quiz) || !isRecord(saved) || !isRecord(saved.items)) continue;
    /** @type {Record<string, ReviewItem>} */
    const items = {};
    for (const [key, item] of Object.entries(saved.items)) {
      if (!keyPattern.test(key) || !isRecord(item)) continue;
      const { stage, due } = item;
      if (!Number.isInteger(stage) || Number(stage) < 0 || Number(stage) > lastStage + 1 || !isDay(due)) continue;
      items[key] = { stage: Number(stage), due: due > latest ? latest : due };
    }
    if (Object.keys(items).length) quizzes[quiz] = { ...(isPageId(saved.page) ? { page: saved.page } : {}), items };
  }
  return { quizzes };
}

/** @param {ReviewState} state */
export function writeReviewState(state) {
  return { v: 1, quizzes: state.quizzes };
}

/** @param {ReviewState} state @param {string} quiz @param {ReviewQuiz | undefined} next @returns {ReviewState} */
function withQuiz(state, quiz, next) {
  const quizzes = { ...state.quizzes };
  if (next && Object.keys(next.items).length) quizzes[quiz] = next;
  else delete quizzes[quiz];
  return { quizzes };
}

/** A wrong answer comes back today; a right one waits longer each time.
 * Answering again before the due day (the same day, another tab) does not skip ahead.
 * @param {ReviewState} state
 * @param {{ quiz: string, page?: string, key: string, correct: boolean, today: string, dueOnly?: boolean }} answer
 * @returns {ReviewState}
 */
export function recordAnswer(state, { quiz, page, key, correct, today, dueOnly = false }) {
  if (!isQuizId(quiz) || !keyPattern.test(key) || !isDay(today)) return state;
  const current = state.quizzes[quiz];
  const item = current?.items[key];
  // Another tab may have completed or rescheduled the review since it was opened.
  if (dueOnly && (!item || item.stage > lastStage || item.due > today)) return state;
  if (correct && item && (item.stage > lastStage || item.due > today)) return state;
  const items = { ...current?.items };
  const stage = correct ? (item?.stage ?? 0) + 1 : 0;
  // Keep completion so retries and ordinary open tabs cannot restart a finished question.
  items[key] = { stage, due: stage > 0 && stage <= lastStage ? addDays(today, reviewIntervals[stage - 1]) : today };
  const pageId = isPageId(page) ? page : current?.page;
  return withQuiz(state, quiz, { ...(pageId ? { page: pageId } : {}), items });
}

/** @param {ReviewState} state @param {string} quiz @param {string} today */
export function dueKeys(state, quiz, today) {
  return Object.entries(state.quizzes[quiz]?.items ?? {}).filter(([, item]) => item.stage <= lastStage && item.due <= today).map(([key]) => key);
}

/** Due questions, wrong answers first and then the longest waiting, in the order quizzes were first answered.
 * With `pages` (quiz id to page id from the build), only quizzes the site still has count, at their current page.
 * @param {ReviewState} state @param {string} today @param {Record<string, string>} [pages]
 * @returns {DueItem[]}
 */
export function dueItems(state, today, pages) {
  /** @type {DueItem[]} */
  const due = [];
  for (const [quiz, { page, items }] of Object.entries(state.quizzes)) {
    if (pages && !Object.hasOwn(pages, quiz)) continue;
    for (const [key, item] of Object.entries(items)) {
      if (item.stage <= lastStage && item.due <= today) due.push({ quiz, page: pages ? pages[quiz] : page, key, ...item });
    }
  }
  return due.sort((a, b) => Number(a.stage > 0) - Number(b.stage > 0) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

/** The quiz to open next and how many questions are due, leaving out `skip`.
 * @param {ReviewState} state @param {string} today
 * @param {{ pages?: Record<string, string>, skip?: string }} [options]
 */
export function nextReview(state, today, { pages, skip } = {}) {
  const due = dueItems(state, today, pages).filter((item) => item.quiz !== skip && isPageId(item.page));
  const first = due[0];
  return first ? { quiz: first.quiz, page: /** @type {string} */ (first.page), count: due.length } : undefined;
}

/** Follow an edited quiz: forget questions it no longer has and remember where it is now.
 * @param {ReviewState} state @param {string} quiz @param {string[]} keys @param {string} [page]
 */
export function syncQuiz(state, quiz, keys, page) {
  const current = state.quizzes[quiz];
  if (!current) return { state, changed: false };
  const items = Object.fromEntries(Object.entries(current.items).filter(([key]) => keys.includes(key)));
  const pageId = isPageId(page) ? page : current.page;
  const changed = Object.keys(items).length !== Object.keys(current.items).length || pageId !== current.page;
  return changed ? { state: withQuiz(state, quiz, { ...(pageId ? { page: pageId } : {}), items }), changed } : { state, changed };
}

/** Forget quizzes the site no longer has and move the rest to their current pages.
 * @param {ReviewState} state @param {Record<string, string>} pages
 */
export function syncPages(state, pages) {
  let changed = false;
  /** @type {Record<string, ReviewQuiz>} */
  const quizzes = {};
  for (const [quiz, saved] of Object.entries(state.quizzes)) {
    if (!Object.hasOwn(pages, quiz) || !isPageId(pages[quiz])) {
      changed = true;
      continue;
    }
    if (saved.page !== pages[quiz]) changed = true;
    quizzes[quiz] = { ...saved, page: pages[quiz] };
  }
  return { state: changed ? { quizzes } : state, changed };
}

/** @param {string} pathname @param {string} base */
export function pageIdFromPath(pathname, base) {
  const prefix = base.replace(/\/+$/, '');
  if (prefix && pathname !== prefix && !pathname.startsWith(prefix + '/')) return '';
  let id = pathname.slice(prefix.length).replace(/\/index\.html$/, '').replace(/^\/+|\/+$/g, '');
  try {
    id = decodeURIComponent(id);
  } catch {
    return '';
  }
  return isPageId(id) ? id : '';
}

/** Which page holds each knowledge check, read from the MDX source at build time.
 * @param {{ id: string, body?: string }[]} entries
 */
export function quizPages(entries) {
  /** @type {Record<string, string>} */
  const pages = {};
  for (const { id, body } of entries) {
    for (const [, quiz] of (body ?? '').matchAll(/<Quiz\b[^>]*?\bid="([^"]+)"/g)) {
      if (isQuizId(quiz) && isPageId(id)) pages[quiz] = id;
    }
  }
  return pages;
}

/** @param {string} quiz */
export const reviewHash = (quiz) => `#review-${quiz}`;
