/** @typedef {import('./reading-order.mjs').ProgressColumn} ProgressColumn */
/** @typedef {import('./reading-order.mjs').ProgressColumns} ProgressColumns */
/** @typedef {import('./reading-order.mjs').ProgressPage} ProgressPage */
/** @typedef {{ modules?: Record<string, unknown>, problems?: Record<string, unknown> }} SavedProgress */

export const progressColumnLabels = { paths: '学習パス', course: 'コース', unity: 'Unity' };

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
  const next = columns[column].find((page) => !isComplete(page, progress));
  return next
    ? { id: next.id, label: '続きから' }
    : { id: undefined, label: `${progressColumnLabels[column]}はすべて完了しました` };
}
