import { pathGroup } from './paths.mjs';

/** @typedef {import('./reading-order.mjs').ProgressColumn} ProgressColumn */
/** @typedef {import('./reading-order.mjs').ProgressColumns} ProgressColumns */
/** @typedef {import('./reading-order.mjs').ProgressPage} ProgressPage */
/** @typedef {{ modules?: Record<string, unknown>, problems?: Record<string, unknown> }} SavedProgress */

export const progressColumnLabels = { paths: '学習パス', course: '入門コース', unity: 'Unity' };

/** @param {ProgressColumns} columns */
export function columnEntries(columns) {
  return /** @type {[ProgressColumn, ProgressPage[]][]} */ (Object.entries(columns));
}

/** @param {ProgressColumns} columns @param {string | null} id */
export function columnForPage(columns, id) {
  return columnEntries(columns).find(([, pages]) => pages.some((page) => page.id === id))?.[0];
}

/** @param {ProgressPage} page @param {SavedProgress} progress */
export function isComplete(page, progress) {
  return (page.key === undefined ? progress.modules?.[page.id] : progress.problems?.[page.key]) === true;
}

/** @param {ProgressPage[]} pages @param {SavedProgress} progress */
export function countComplete(pages, progress) {
  return pages.filter((page) => isComplete(page, progress)).length;
}

/** @param {ProgressPage[]} pages @param {SavedProgress} progress */
export function completionPercent(pages, progress) {
  return pages.length ? Math.round(100 * countComplete(pages, progress) / pages.length) : 0;
}

/** @param {ProgressColumns} columns @param {SavedProgress} progress @param {string | null} lastPage */
export function activeColumn(columns, progress, lastPage) {
  return columnForPage(columns, lastPage)
    ?? columnEntries(columns).find(([, pages]) => pages.some((page) => isComplete(page, progress)))?.[0];
}

/** @param {ProgressColumns} columns @param {SavedProgress} progress @param {string | null} lastPage */
export function resumePage(columns, progress, lastPage) {
  const column = activeColumn(columns, progress, lastPage);
  if (!column) return { id: columns.paths[0]?.id, label: 'はじめての C# から始める' };
  const [path] = (lastPage ?? '').split('/');
  const group = pathGroup(path);
  // Keep an unfinished elective together. Its last page is a choice point, not a new course.
  const elective = column === 'paths' && (group === 'applied' || group === 'games')
    && columns.paths.some((page) => page.id === lastPage);
  const remaining = columns[column].filter((page) => !isComplete(page, progress));
  if (!remaining.length) return { id: undefined, label: `${progressColumnLabels[column]}はすべて完了しました` };
  if (column === 'paths') {
    const same = elective && remaining.find(({ id }) => id.startsWith(path + '/'));
    if (same) return { id: same.id, label: '続きから' };
    const groups = remaining.map(({ id }) => pathGroup(id.split('/')[0]));
    if (elective || groups[0] === 'applied' || groups[0] === 'games') {
      const choice = elective && groups.includes(group) ? group : groups[0];
      if (choice) return { group: choice, label: '次のテーマを選ぶ' };
    }
  }
  return { id: remaining[0].id, label: '続きから' };
}
