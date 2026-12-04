/** @typedef {{ url: string, title: string, heading: string, offset: number, ratio: number }} ReturnLocation */
/** @typedef {{ stack: ReturnLocation[], pending?: ReturnLocation }} ReturnState */

export const returnKey = 'cslearn:return';

/** @param {string} value @param {string} siteURL */
export function isSiteURL(value, siteURL) {
  try {
    const url = new URL(value);
    const site = new URL(siteURL);
    const base = site.pathname.replace(/\/+$/, '');
    return url.origin === site.origin && (url.pathname === base || url.pathname.startsWith(base + '/'));
  } catch {
    return false;
  }
}

/** @param {ReturnLocation} location @returns {ReturnLocation} */
function withoutHash(location) {
  const url = new URL(location.url);
  url.hash = '';
  return { ...location, url: url.href };
}

/** @param {string} value */
export function returnPage(value) {
  const url = new URL(value);
  return url.origin + url.pathname.replace(/\/$/, '');
}

/** @param {unknown} value @returns {value is ReturnLocation} */
function isLocation(value) {
  if (!value || typeof value !== 'object') return false;
  const item = /** @type {ReturnLocation} */ (value);
  if (typeof item.url !== 'string' || typeof item.title !== 'string' || typeof item.heading !== 'string') return false;
  if (!Number.isFinite(item.offset) || !Number.isFinite(item.ratio) || item.ratio < 0 || item.ratio > 1) return false;
  try {
    return ['http:', 'https:'].includes(new URL(item.url).protocol);
  } catch {
    return false;
  }
}

/** Reject stale or malformed saved data before it becomes a navigation target.
 * @param {unknown} value @param {string} siteURL @returns {ReturnState}
 */
export function readReturnState(value, siteURL) {
  /** @param {unknown} item @returns {item is ReturnLocation} */
  const allowed = (item) => isLocation(item) && isSiteURL(item.url, siteURL);
  if (!value || typeof value !== 'object') return { stack: [] };
  const state = /** @type {{stack?: unknown, pending?: unknown}} */ (value);
  return {
    stack: Array.isArray(state.stack) ? state.stack.filter(allowed).slice(-5).map(withoutHash) : [],
    ...(allowed(state.pending) ? { pending: withoutHash(state.pending) } : {}),
  };
}

/** @param {ReturnState} state @param {ReturnLocation} location @returns {ReturnState} */
export function pushReturn(state, location) {
  return { stack: [...state.stack, withoutHash(location)].slice(-5) };
}

/** @param {ReturnState} state @param {string} url @returns {ReturnState} */
export function discardReturnedPage(state, url) {
  return { ...state, stack: state.stack.filter((entry) => returnPage(entry.url) !== returnPage(url)) };
}

/** @param {ReturnState} state @returns {ReturnState} */
export function beginReturn(state) {
  const pending = state.stack.at(-1);
  return { stack: state.stack.slice(0, -1), ...(pending ? { pending } : {}) };
}

/** @param {{ href: string, current: string, siteURL: string, eligible: boolean, excluded?: boolean,
 * target?: string, download?: boolean, modified?: boolean }} link
 */
export function isDetour(link) {
  if (!link.eligible || link.excluded || link.download || link.modified || (link.target && link.target !== '_self')) return false;
  try {
    const destination = new URL(link.href, link.current);
    return isSiteURL(destination.href, link.siteURL)
      && returnPage(destination.href) !== returnPage(link.current);
  } catch {
    return false;
  }
}
