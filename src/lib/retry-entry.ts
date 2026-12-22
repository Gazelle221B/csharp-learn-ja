import { findRetry, onRetryChange } from './retry-client';

const entry = document.querySelector<HTMLAnchorElement>('[data-retry-entry]');
const count = entry?.querySelector<HTMLElement>('[data-retry-count]');

async function update() {
  if (!entry || !count) return;
  const retry = await findRetry();
  if (retry) {
    entry.href = retry.href;
    count.textContent = `${retry.count} 問`;
  } else if (document.activeElement === entry) {
    // Another tab finished the last one: keep the keyboard position among the links that remain.
    entry.parentElement?.querySelector<HTMLAnchorElement>('a:not([hidden], [data-retry-entry])')?.focus();
  }
  entry.hidden = !retry;
}

void update();
onRetryChange(() => { void update(); });
