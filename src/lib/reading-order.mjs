import { paths } from './paths.mjs';

/**
 * @typedef {{ id: string, filePath?: string, body?: string, data: {
 *   sidebar?: { order?: number }, module?: object, problem?: { week: number }
 * } }} ReadingEntry
 * @template {ReadingEntry} T
 * @typedef {{ entry?: T, children: Map<string, Branch<T>> }} Branch
 */

const natural = new Intl.Collator('ja', { numeric: true });

/** @template {ReadingEntry} T @param {T[]} entries */
export function readingOrder(entries) {
  /** @type {Branch<T>} */
  const tree = { children: new Map() };
  for (const entry of entries) {
    let branch = tree;
    for (const part of entry.id.split('/')) {
      let child = branch.children.get(part);
      if (!child) {
        child = { children: new Map() };
        branch.children.set(part, child);
      }
      branch = child;
    }
    branch.entry = entry;
  }

  /** @param {Branch<T>} branch @returns {Generator<T>} */
  function* visit(branch) {
    if (branch.entry) yield branch.entry;
    const children = Array.from(branch.children).sort(([aName, a], [bName, b]) =>
      (a.entry?.data.sidebar?.order ?? Infinity) - (b.entry?.data.sidebar?.order ?? Infinity)
      || natural.compare(aName, bName)
    );
    for (const [, child] of children) yield* visit(child);
  }

  return paths.flatMap(({ slug }) => {
    const branch = tree.children.get(slug);
    return branch ? Array.from(visit(branch)) : [];
  });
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
    const column = path === 'course' || path === 'unity' ? path : 'paths';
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
