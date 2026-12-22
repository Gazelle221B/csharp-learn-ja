import { beginReturn, discardReturnedPage, isDetour, pushReturn, readReturnState, returnKey, returnPage } from './return-model.mjs';
import type { ReturnLocation, ReturnState } from './return-model.mjs';

const ticket = document.querySelector<HTMLElement>('[data-return-ticket]')!;
const link = ticket.querySelector<HTMLAnchorElement>('[data-return-link]')!;
const label = ticket.querySelector<HTMLElement>('[data-return-label]')!;
const count = ticket.querySelector<HTMLElement>('[data-return-count]')!;
const dismiss = ticket.querySelector<HTMLButtonElement>('[data-return-dismiss]')!;
const marker = document.querySelector<HTMLElement>('[data-return-marker]')!;
document.body.append(ticket, marker);
const siteURL = new URL(import.meta.env.BASE_URL, location.origin).href;
let state: ReturnState = { stack: [] };
let available = false;

function save(next: ReturnState) {
  try {
    sessionStorage.setItem(returnKey, JSON.stringify(next));
    state = next;
    available = true;
    return true;
  } catch {
    available = false;
    ticket.hidden = true;
    return false;
  }
}

function load() {
  try {
    const saved = sessionStorage.getItem(returnKey);
    let value: unknown = null;
    // Corrupt data can be replaced on the next save while storage remains usable.
    try { value = JSON.parse(saved ?? 'null'); } catch { /* Treat invalid JSON as an empty stack. */ }
    state = readReturnState(value, siteURL);
    return true;
  } catch {
    available = false;
    ticket.hidden = true;
    return false;
  }
}

function render() {
  const destination = state.stack.at(-1);
  ticket.hidden = !available || !destination;
  if (!destination) return;
  link.href = destination.url;
  label.textContent = destination.title;
  link.title = `${destination.title}の続きに戻る`;
  count.textContent = state.stack.length > 1 ? `(ほかに ${state.stack.length - 1} つ)` : '';
  count.hidden = state.stack.length < 2;
}

function capturePosition(): ReturnLocation {
  const headings = Array.from(document.querySelectorAll<HTMLElement>('main h1[id], .sl-markdown-content :is(h2,h3,h4,h5,h6)[id]'));
  const top = document.querySelector('header.header')?.getBoundingClientRect().bottom ?? 0;
  const heading = headings.filter((item) => item.getBoundingClientRect().top <= top + 8).at(-1);
  const range = document.documentElement.scrollHeight - innerHeight;
  return {
    url: location.href.split('#')[0],
    title: document.querySelector('h1')?.textContent?.trim() || document.title,
    heading: heading?.id ?? '',
    offset: heading ? -heading.getBoundingClientRect().top : 0,
    ratio: range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0,
  };
}

async function restorePosition(destination: ReturnLocation) {
  if (document.readyState !== 'complete') await new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));
  await document.fonts.ready;
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const heading = destination.heading && document.getElementById(destination.heading);
  const main = document.querySelector('main');
  const putBack = () => {
    const top = heading ? scrollY + heading.getBoundingClientRect().top + destination.offset
      : destination.ratio * (document.documentElement.scrollHeight - innerHeight);
    if (Math.abs(top - scrollY) > 1) window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  };
  putBack();
  marker.hidden = false;

  // Returning brings lazy diagrams and editors into view. Preserve the reading position
  // as they settle, but never pull a reader back once they start interacting.
  const observer = main && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(putBack) : null;
  if (main) observer?.observe(main);
  const inputs = new AbortController();
  const release = () => {
    observer?.disconnect();
    inputs.abort();
  };
  for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'pagehide']) {
    window.addEventListener(event, release, { capture: true, passive: true, signal: inputs.signal });
  }
  window.setTimeout(() => {
    release();
    marker.hidden = true;
  }, 3000);
}

function arrive() {
  if (!load()) return;
  const pending = state.pending;
  // A return request belongs only to the next matching destination.
  const next = discardReturnedPage({ stack: state.stack }, location.href);
  if (!save(next)) return;
  render();
  if (pending && returnPage(pending.url) === returnPage(location.href)) void restorePosition(pending);
}

const searchResult = '#starlight__search .pagefind-ui__result-link';
const eligible = `.sl-markdown-content a, a[data-nav-detour], a[data-map-pages], ${searchResult}`;
// Moving on to the next step of a course, or to the next exercise to try again, is reading forward, like the next-page link.
const excluded = '#starlight__sidebar, .pagination-links, header.header, [data-return-ticket], [data-tier-next-step], [data-retry-next]';
document.addEventListener('click', (event) => {
  const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!anchor || event.defaultPrevented) return;
  if (!isDetour({
    href: anchor.href, current: location.href, siteURL,
    eligible: anchor.matches(eligible),
    excluded: !anchor.matches(searchResult) && !!anchor.closest(excluded),
    target: anchor.target, download: anchor.hasAttribute('download'),
    modified: event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey,
  })) return;
  // Refresh from storage because a document may have been restored from browser history.
  if (load()) save(pushReturn(state, capturePosition()));
}, { capture: true });

link.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!load()) { event.preventDefault(); return; }
  render();
  const hasDestination = state.stack.length > 0;
  if (!save(beginReturn(state)) || !hasDestination) event.preventDefault();
});
dismiss.addEventListener('click', () => {
  if (!load()) return;
  save({ stack: state.stack.slice(0, -1) });
  render();
  if (!ticket.hidden) link.focus();
});
arrive();
window.addEventListener('pageshow', (event) => { if (event.persisted) arrive(); });
