import { columnEntries, completionPercent, countComplete, isComplete, resumePage } from './progress-model.mjs';
import { onProgressChange, readLastPage, readProgress, rememberPage } from './progress';
import type { ProgressColumn, ProgressPage } from './reading-order.mjs';
import { loadProgressColumns } from './progress-client';
import { pageHref } from './page-href';

const current = document.querySelector<HTMLElement>('[data-page-progress]');
if (current?.dataset.pageProgress) rememberPage(current.dataset.pageProgress);
// A page restored from the back/forward cache has been opened again.
window.addEventListener('pageshow', (event) => {
  if (event.persisted && current?.dataset.pageProgress) rememberPage(current.dataset.pageProgress);
});

async function init() {
  // Keep the static labels and links when the shared file cannot be loaded.
  const columns = await loadProgressColumns().catch(() => undefined);
  if (!columns) return;
  const byHref = new Map<string, ProgressPage>(columnEntries(columns).flatMap(([, pages]) =>
    pages.map((page) => [new URL(pageHref(page.id), document.baseURI).pathname, page])
  ));
  const sidebar = Array.from(document.querySelectorAll<HTMLAnchorElement>('#starlight__sidebar a[href]')).flatMap((link) => {
    const page = link.origin === window.location.origin && byHref.get(link.pathname);
    if (!page) return [];
    const mark = document.createElement('span');
    mark.dataset.sidebarComplete = '';
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', '完了');
    mark.textContent = '✓';
    mark.hidden = true;
    link.append(' ', mark);
    return [{ page, mark }];
  });
  const overview = document.querySelector('[data-progress-overview]');
  const summary = Array.from(overview?.querySelectorAll<HTMLElement>('[data-progress-column]') ?? [], (row) => ({
    pages: columns[row.dataset.progressColumn as ProgressColumn],
    text: row.querySelector('[data-progress-count]')!,
    bar: row.querySelector('progress')!,
  }));
  const resume = overview?.querySelector<HTMLAnchorElement>('[data-resume]');
  const resumeMessage = overview?.querySelector<HTMLElement>('[data-resume-message]');
  const headingText = current?.querySelector('[data-progress-percent]');
  const headingBar = current?.querySelector('progress');

  const update = () => {
    const progress = readProgress();
    if (current && headingText && headingBar) {
      const percent = completionPercent(columns[current.dataset.column as ProgressColumn], progress);
      headingText.textContent = `${percent}%`;
      headingBar.value = percent;
    }
    for (const { page, mark } of sidebar) mark.hidden = !isComplete(page, progress);
    let totalDone = 0;
    for (const { pages, text, bar } of summary) {
      const done = countComplete(pages, progress);
      text.textContent = `${done} / ${pages.length}`;
      bar.value = done;
      totalDone += done;
    }
    // A first-time reader on the home page sees only the start button, not three empty bars.
    if (overview?.hasAttribute('data-home')) overview.toggleAttribute('data-fresh', totalDone === 0);
    if (resume && resumeMessage) {
      const next = resumePage(columns, progress, readLastPage());
      const target = next.id ? pageHref(next.id) : next.group ? `#paths-${next.group}` : undefined;
      resume.hidden = !target;
      resumeMessage.hidden = !!target;
      if (target) {
        resume.href = target;
        resume.textContent = next.label;
      } else {
        resumeMessage.textContent = next.label;
      }
    }
  };

  update();
  onProgressChange(update);
  window.addEventListener('pageshow', (event) => { if (event.persisted) update(); });
}

void init();
