import { onProgressChange, reviewKey } from './progress';
import { localDay, readReviewState, recordAnswer, writeReviewState } from './review-model.mjs';
import type { ReviewState } from './review-model.mjs';

const changeEvent = 'cslearn:review';

export function readReview(today = localDay()): ReviewState {
  try {
    const saved = localStorage.getItem(reviewKey);
    let value: unknown = null;
    // Broken data reads as empty and is replaced by the next answer.
    try { value = JSON.parse(saved ?? 'null'); } catch { /* Treat invalid JSON as no schedule. */ }
    return readReviewState(value, today);
  } catch {
    return { quizzes: {} };
  }
}

export function saveReview(state: ReviewState) {
  try {
    if (Object.keys(state.quizzes).length) localStorage.setItem(reviewKey, JSON.stringify(writeReviewState(state)));
    else localStorage.removeItem(reviewKey);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

/** Tell the views of this page that the schedule was written from outside (reading a file). */
export function notifyReviewChange() {
  window.dispatchEvent(new Event(changeEvent));
}

/** Read just before writing so that answers from another tab are kept. */
export function recordReview(answer: { quiz: string; page?: string; key: string; correct: boolean; dueOnly?: boolean }) {
  const today = localDay();
  const state = readReview(today);
  const next = recordAnswer(state, { ...answer, today });
  return next === state || saveReview(next);
}

export function onReviewChange(update: () => void) {
  window.addEventListener(changeEvent, update);
  // A progress reset clears the schedule as well.
  onProgressChange(update);
  window.addEventListener('storage', (event) => { if (event.key === reviewKey) update(); });
  // A page left open overnight shows the new day's reviews when the reader comes back.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') update(); });
  window.addEventListener('focus', update);
  // Also refresh when a page stays visible across midnight. This never moves focus.
  let day = localDay();
  window.setInterval(() => {
    const today = localDay();
    if (day !== today) { day = today; update(); }
  }, 60_000);
  window.addEventListener('pageshow', (event) => { if (event.persisted) update(); });
}
