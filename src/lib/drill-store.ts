import { blankBook, readBook, type DrillBook } from './drill-model.mjs';
import { localDay } from './review-model.mjs';
import { drillKey, onProgressReset } from './progress';

function read() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(drillKey);
  } catch {
    return { raw: null, book: blankBook(), blocked: true };
  }
  try {
    return { raw, book: readBook(JSON.parse(raw ?? 'null'), localDay()), blocked: false };
  } catch {
    return { raw, book: blankBook(), blocked: false };
  }
}

export function readDrill() {
  return read().book;
}

// Keep an in-memory copy even in a private window or when the store is full.
// Never apply a button press from an older question to a newer sheet.
export function drillStore(changed: (notice: string) => void, warning: HTMLElement) {
  let saved = read();
  function refresh() {
    const next = read();
    if (next.blocked || next.raw === saved.raw) return false;
    saved = next;
    warning.hidden = true;
    changed(next.raw ? '別のタブの進み具合を読み込みました。' : '進み具合をリセットしました。');
    return true;
  }
  warning.hidden = !saved.blocked;
  window.addEventListener('storage', (e) => { if (!e.key || e.key === drillKey) refresh(); });
  window.addEventListener('pageshow', () => refresh());
  window.addEventListener('focus', () => refresh());
  onProgressReset(() => {
    saved = read();
    changed('進み具合をリセットしました。');
  });
  return {
    get book() { return saved.book; },
    save(book: DrillBook) {
      if (refresh()) return false;
      const raw = JSON.stringify(book);
      try {
        localStorage.setItem(drillKey, raw);
        saved = { raw, book, blocked: false };
      } catch {
        saved = { ...saved, book, blocked: true };
      }
      warning.hidden = !saved.blocked;
      return true;
    },
  };
}
