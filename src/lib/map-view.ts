import { activeColumn, columnEntries, countComplete, progressColumnLabels } from './progress-model.mjs';
import type { ProgressColumns } from './reading-order.mjs';
import { onProgressChange, readLastPage, readProgress } from './progress';
import { pageHref } from './page-href';

const states = {
  current: ['📍', 'いまここ'],
  complete: ['✓', '終わった'],
  partial: ['◐', '途中'],
  unstarted: ['○', 'まだ'],
} as const;

export function connectMap(map: HTMLElement, columns: ProgressColumns) {
  const current = map.dataset.currentPage ?? null;
  const regions = map.querySelectorAll<HTMLElement>('[data-map-region]');
  const columnLabel = map.querySelector('[data-map-column]');
  const places = Array.from(map.querySelectorAll<HTMLAnchorElement>('[data-map-pages]'), (link) => ({
    link,
    pages: new Set(link.dataset.mapPages?.split(' ')),
    icon: link.querySelector('[data-map-icon]')!,
    status: link.querySelector('[data-map-text]')!,
  }));
  const allPages = columnEntries(columns).flatMap(([, pages]) => pages);

  function update() {
    const progress = readProgress();
    const column = activeColumn(columns, progress, current ?? readLastPage()) ?? 'paths';
    if (columnLabel) columnLabel.textContent = progressColumnLabels[column];
    for (const { link, pages, icon, status } of places) {
      const inColumn = columns[column].filter((page) => pages.has(page.id));
      const first = inColumn[0] ?? allPages.find((page) => pages.has(page.id));
      if (first && link.dataset.mapFallback) link.dataset.mapFallback = pageHref(first.id);
      else if (first) link.href = pageHref(first.id);
      const done = countComplete(inColumn, progress);
      const state = current && pages.has(current) ? 'current'
        : !done ? 'unstarted' : done === inColumn.length ? 'complete' : 'partial';
      link.dataset.state = state;
      [icon.textContent, status.textContent] = states[state];
    }
    for (const region of regions) {
      region.toggleAttribute('data-current', !!region.querySelector('[data-state="current"]'));
    }
  }

  update();
  onProgressChange(update);
  window.addEventListener('pageshow', (event) => { if (event.persisted) update(); });
}
