export const progressKey = 'cslearn:v1';
const lastPageKey = 'cslearn:last';
const changeEvent = 'cslearn:progress';

interface Progress {
  modules: Record<string, true>;
  exercises: Record<string, true>;
  quizzes: Record<string, number>;
  problems: Record<string, true>;
}

function record(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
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
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(changeEvent));
  return true;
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
    if (event.key === progressKey || event.key === lastPageKey || event.key === null) update();
  });
}
