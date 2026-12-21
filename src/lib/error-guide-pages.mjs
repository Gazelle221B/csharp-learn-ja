// ビルドのときだけ使う。画面の JS に読む順の表を入れないため、error-guide.mjs から分けている。
import { guideAfterPages } from './error-guide.mjs';
import { readingOrder, readingTrack } from './reading-order.mjs';

/**
 * 今のページで出してよい `after` のページ。読む順(`reading-order.mjs`)で決める。
 * 学習パスと Unity のページでは、そのページまで(そのページを含む)に読んだページ。
 * Unity は学習パスを読み終えた人を前提にする。
 * コース・リファレンス・毎日5問など、読む順が決まらないページでは何も出さない。
 * @template {import('./reading-order.mjs').ReadingEntry} T
 * @param {T[]} entries
 * @param {string | undefined} currentId
 * @param {readonly string[]} [afterPages]
 */
export function reachedGuidePages(entries, currentId, afterPages = guideAfterPages) {
  if (!currentId) return [];
  const track = readingTrack(currentId);
  if (track === 'course') return [];
  const ordered = readingOrder(entries).filter(({ id }) =>
    readingTrack(id) === track || (track === 'unity' && readingTrack(id) === 'path'));
  const end = ordered.findIndex(({ id }) => id === currentId);
  if (end < 0) return [];
  const read = new Set(ordered.slice(0, end + 1).map(({ id }) => id));
  return afterPages.filter((id) => read.has(id));
}

/** 同じページの中で 1 度だけ true を返す。ページごとのデータを 1 回だけ埋め込むのに使う。 */
const emitted = new WeakSet();
/** @param {object} locals */
export function firstOnPage(locals) {
  if (emitted.has(locals)) return false;
  emitted.add(locals);
  return true;
}
