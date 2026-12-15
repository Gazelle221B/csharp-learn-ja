import { pageHref } from './page-href';
import { localDay, nextReview, reviewHash, syncPages } from './review-model.mjs';
import { onReviewChange, readReview, saveReview } from './review-store';

const entry = document.querySelector<HTMLAnchorElement>('[data-review-entry]');
const count = entry?.querySelector<HTMLElement>('[data-review-count]');
let pages: Record<string, string> = {};
try {
  const parsed: unknown = JSON.parse(document.querySelector('[data-review-pages]')?.textContent ?? '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) pages = parsed as Record<string, string>;
} catch {
  // Without the build's list there is nothing safe to link to, so the entry stays hidden.
}
let synced = false;

function update() {
  if (!entry || !count) return;
  const today = localDay();
  let state = readReview(today);
  if (!synced) {
    synced = true;
    const result = syncPages(state, pages);
    // Forget knowledge checks the site no longer has, so the "next review" links on lesson pages stay valid.
    if (result.changed && Object.keys(pages).length) {
      saveReview(result.state);
      state = result.state;
    }
  }
  const next = nextReview(state, today, { pages });
  entry.hidden = !next;
  if (!next) return;
  entry.href = pageHref(next.page) + reviewHash(next.quiz);
  count.textContent = `${next.count} 問`;
}

update();
onReviewChange(update);
