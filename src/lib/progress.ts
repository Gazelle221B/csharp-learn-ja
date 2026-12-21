export const progressKey = 'cslearn:v1';
// Review schedule for knowledge checks (src/lib/review-store.ts); a reset clears it too.
export const reviewKey = 'cslearn:review:v1';
export const rewriteKey = 'cslearn:rewrite:v1';
export const exerciseModeKey = 'cslearn:exercise-mode:v1';
export const drillKey = 'cslearn:drill:v1';
const lastPageKey = 'cslearn:last';
const changeEvent = 'cslearn:progress';
const resetEvent = 'cslearn:reset';

interface Progress {
  modules: Record<string, true>;
  exercises: Record<string, true>;
  quizzes: Record<string, number>;
  problems: Record<string, true>;
}

function record(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export type ExerciseMode = 'alone' | 'helped';

export function readExerciseModes(): Record<string, ExerciseMode> {
  try {
    return record(JSON.parse(localStorage.getItem(exerciseModeKey) ?? '{}')) as Record<string, ExerciseMode>;
  } catch {
    return {};
  }
}

export function readProgress(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(progressKey) ?? 'null');
    return {
      modules: record(data?.modules) as Progress['modules'],
      exercises: record(data?.exercises) as Progress['exercises'],
      quizzes: record(data?.quizzes) as Progress['quizzes'],
      problems: record(data?.problems) as Progress['problems'],
    };
  } catch {
    return { modules: {}, exercises: {}, quizzes: {}, problems: {} };
  }
}

export function saveProgress<K extends keyof Progress>(
  type: K,
  id: string,
  value: Progress[K][string],
) {
  try {
    const data = readProgress();
    localStorage.setItem(progressKey, JSON.stringify({
      ...data,
      [type]: { ...data[type], [id]: value },
    }));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

export function resetProgress() {
  try {
    localStorage.removeItem(progressKey);
    localStorage.removeItem(reviewKey);
    localStorage.removeItem(drillKey);
    localStorage.removeItem(rewriteKey);
    localStorage.removeItem(exerciseModeKey);
    localStorage.removeItem(lastPageKey);
  } catch {
    return false;
  }
  // A quiz can be in progress even when there is no saved score to remove.
  // Notify the other tabs once and leave no personal data or permanent key.
  try {
    localStorage.setItem(resetEvent, '1');
    localStorage.removeItem(resetEvent);
  } catch { /* A restricted store must not prevent an in-page reset. */ }
  window.dispatchEvent(new Event(resetEvent));
  window.dispatchEvent(new Event(changeEvent));
  return true;
}

/** After several records are written at once (reading a file), tell the views of this page to read them again.
 * Other tabs hear the written keys themselves. Unlike a reset, nothing in progress on the page is cleared. */
export function notifyProgressChange() {
  window.dispatchEvent(new Event(changeEvent));
}

export function onProgressReset(reset: () => void) {
  window.addEventListener(resetEvent, reset);
  window.addEventListener('storage', (event) => {
    if (event.key === null || (event.key === resetEvent && event.newValue === '1')) reset();
  });
}

export function readLastPage() {
  try {
    return localStorage.getItem(lastPageKey);
  } catch {
    return null;
  }
}

export function rememberPage(id: string) {
  try {
    localStorage.setItem(lastPageKey, id);
  } catch {
    // Progress remains readable when storage is disabled or full.
  }
}

export function onProgressChange(update: () => void) {
  window.addEventListener(changeEvent, update);
  window.addEventListener('storage', (event) => {
    if (event.key === progressKey || event.key === exerciseModeKey || event.key === rewriteKey || event.key === lastPageKey
      || event.key === null) update();
  });
}
