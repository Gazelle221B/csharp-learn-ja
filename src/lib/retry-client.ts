import { pageHref, siteAsset } from './page-href';
import { onProgressChange, onProgressReset, readExerciseModes } from './progress';
import { exerciseHash, hasHelped, nextRetry } from './retry-model.mjs';
import type { ExercisePage } from './retry-model.mjs';

let list: Promise<ExercisePage[]> | undefined;

function loadList() {
  return list ??= fetch(siteAsset('exercise-pages.json')).then((response) => {
    if (!response.ok) throw new Error('演習の一覧を読み込めませんでした。');
    return response.json() as Promise<ExercisePage[]>;
  }).catch((error) => {
    // Try again the next time the record is read.
    list = undefined;
    throw error;
  });
}

/** The next exercise to try again. Without the list there is nothing safe to link to, so there is none. */
export async function findRetry(skip?: string) {
  if (!hasHelped(readExerciseModes())) return undefined;
  const pages = await loadList().catch(() => undefined);
  // The record may have changed while the list was loading.
  const retry = pages && nextRetry(pages, readExerciseModes(), skip);
  return retry && { ...retry, href: pageHref(retry.next.page) + exerciseHash(retry.next.id) };
}

/** Run `update` whenever the record may have changed, also after coming back to a page kept by the browser. */
export function onRetryChange(update: () => void) {
  onProgressChange(update);
  window.addEventListener('pageshow', (event) => { if (event.persisted) update(); });
  window.addEventListener('online', update);
}

/** The way on, shown under an exercise once the reader wrote it alone after first needing the answer. */
export function mountRetryNext(box: HTMLElement, id: string, leaveTo: () => HTMLElement) {
  let neededAnswer = false;
  let wroteAlone = false;
  const text = document.createElement('p');
  const link = document.createElement('a');
  link.className = 'learn-button';

  const update = async () => {
    const retry = wroteAlone ? await findRetry(id) : undefined;
    if (!retry || !wroteAlone) {
      if (box.contains(document.activeElement)) leaveTo().focus();
      box.replaceChildren();
      return;
    }
    text.textContent = `もう一度、自分で書く演習は、あと ${retry.count} 問です。`;
    link.href = retry.href;
    link.textContent = `次の1問へ: ${retry.next.title}`;
    // Putting the same link in again would take the focus from it.
    if (!link.isConnected) box.replaceChildren(text, link);
  };
  onRetryChange(() => { void update(); });
  onProgressReset(() => {
    neededAnswer = wroteAlone = false;
    void update();
  });
  return {
    /** The record says that this exercise was solved with the answer open. */
    helped() { neededAnswer = true; },
    alone() {
      if (!neededAnswer) return;
      wroteAlone = true;
      void update();
    },
  };
}
