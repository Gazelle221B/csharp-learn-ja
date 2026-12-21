// ビルドのときだけ使う。画面の JS に読む順の表を入れないため、error-guide.mjs から分けている。
import { errorGuide } from '../data/error-guide.mjs';
import { guideAfterPages } from './error-guide.mjs';
import { readingOrder, readingTrack } from './reading-order.mjs';

/**
 * 今のページで出してよい `after` のページ。読む順(`reading-order.mjs`)で決める。
 * 学習パスと Unity のページでは、そのページより前に読んだページ(そのページ自身は含めない。
 * 学ぶページの途中ではまだ説明を読んでいないことがあるため)。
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
  const read = new Set(ordered.slice(0, end).map(({ id }) => id));
  return afterPages.filter((id) => read.has(id));
}

/**
 * 今いるページが「学ぶページ」(`later` の学ぶページも含む)になっている補足の、見出しの文字からその位置(id)への表。
 * そのページの補足では、リンクがページを開き直さず、この見出しへ移る。
 * 見出しが見つからない補足は表に入れない(リンクを出さない)。
 * @param {string | undefined} currentId
 * @param {readonly { text: string, slug: string }[]} headings 今いるページの見出し
 * @param {readonly { learn: string, section: string, later?: { learn: string, section: string } }[]} [entries]
 * @returns {Record<string, string>}
 */
export function guideAnchors(currentId, headings, entries = errorGuide) {
  if (!currentId) return {};
  const links = entries.flatMap(({ learn, section, later }) => later ? [{ learn, section }, later] : [{ learn, section }]);
  const wanted = new Set(links.filter(({ learn }) => learn === currentId).map(({ section }) => section));
  return Object.fromEntries(headings.flatMap(({ text, slug }) => wanted.has(text) ? [[text, slug]] : []));
}

/** 同じページの中で 1 度だけ true を返す。ページごとのデータを 1 回だけ埋め込むのに使う。 */
const emitted = new WeakSet();
/** @param {object} locals */
export function firstOnPage(locals) {
  if (emitted.has(locals)) return false;
  emitted.add(locals);
  return true;
}
