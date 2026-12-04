import { courseWeeks, paths } from './paths.mjs';

/**
 * @typedef {{ id: string, filePath?: string, body?: string, data: {
 *   sidebar?: { order?: number }, module?: object, problem?: { week: number }
 * } }} ReadingEntry
 * @template {ReadingEntry} T
 * @typedef {{ entry?: T, children: Map<string, Branch<T>>, order: number }} Branch
 */

const natural = new Intl.Collator('ja', { numeric: true });
const courseSections = [...courseWeeks.map((_, week) => 'week' + week), 'final-project'];

/** @typedef {'path' | 'course' | 'unity'} ReadingTrack */

/** @param {string} id @returns {ReadingTrack} */
export function readingTrack(id) {
  const section = id.split('/')[0];
  return section === 'course' || section === 'unity' ? section : 'path';
}

/** @param {string} name */
function courseSectionOrder(name) {
  const index = courseSections.indexOf(name);
  return index < 0 ? Infinity : index;
}

/** @template {ReadingEntry} T @param {T[]} entries */
export function readingOrder(entries) {
  /** @type {Branch<T>} */
  const tree = { children: new Map(), order: Infinity };
  for (const entry of entries) {
    let branch = tree;
    for (const part of entry.id.split('/')) {
      let child = branch.children.get(part);
      if (!child) {
        child = { children: new Map(), order: Infinity };
        branch.children.set(part, child);
      }
      branch = child;
      branch.order = Math.min(branch.order, entry.data.sidebar?.order ?? Infinity);
    }
    branch.entry = entry;
  }

  /** @param {Branch<T>} branch @param {boolean} [course] @returns {Generator<T>} */
  function* visit(branch, course = false) {
    if (branch.entry) yield branch.entry;
    const children = Array.from(branch.children).sort(([aName, a], [bName, b]) =>
      (course ? courseSectionOrder(aName) - courseSectionOrder(bName) : 0)
      || (a.entry ? a.entry.data.sidebar?.order ?? Infinity : a.order)
        - (b.entry ? b.entry.data.sidebar?.order ?? Infinity : b.order)
      || natural.compare(aName, bName)
    );
    for (const [, child] of children) yield* visit(child);
  }

  return paths.flatMap(({ slug }) => {
    const branch = tree.children.get(slug);
    return branch ? Array.from(visit(branch, slug === 'course')) : [];
  });
}

/** @template {ReadingEntry} T @param {T[]} entries */
export function readingTracks(entries) {
  /** @type {Record<ReadingTrack, T[]>} */
  const tracks = { path: [], course: [], unity: [] };
  for (const entry of readingOrder(entries)) tracks[readingTrack(entry.id)].push(entry);
  return tracks;
}

/** @param {(ReadingEntry & { data: { title: string } })[]} entries @param {string} currentId */
export function learnedTitles(entries, currentId) {
  const track = readingTrack(currentId);
  const ordered = readingOrder(entries).filter(({ id }) =>
    readingTrack(id) === track || (track === 'unity' && readingTrack(id) === 'path'));
  const end = ordered.findIndex(({ id }) => id === currentId);
  const throughCurrent = end < 0 ? entries.filter(({ id }) => id === currentId) : ordered.slice(0, end + 1);
  return throughCurrent.map(({ data }) => data.title);
}

/**
 * @typedef {'paths' | 'course' | 'unity'} ProgressColumn
 * @typedef {{ id: string, key?: string }} ProgressPage
 * @typedef {Record<ProgressColumn, ProgressPage[]>} ProgressColumns
 * @param {ReadingEntry[]} entries
 * @param {(entry: ReadingEntry) => string} problemId
 */
export function buildProgressColumns(entries, problemId) {
  /** @type {ProgressColumns} */
  const columns = { paths: [], course: [], unity: [] };
  for (const entry of readingOrder(entries)) {
    const { id, data, filePath } = entry;
    const [path] = id.split('/');
    if (id === path) continue;
    const track = readingTrack(id);
    const column = track === 'path' ? 'paths' : track;
    if (column === 'course' && data.problem) {
      columns.course.push({ id, key: problemId(entry) });
    } else if (data.module && (column === 'course'
      ? /^course\/week\d+$/.test(id)
      : !/(?:^|[/\\])index\.[^.]+$/.test(filePath ?? ''))) {
      columns[column].push({ id });
    }
  }
  return columns;
}
