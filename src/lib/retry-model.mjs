// Exercises solved only after opening the answer ('helped'), offered again in reading order.
// Nothing is stored here: the record is `cslearn:exercise-mode:v1`, which the exercise itself writes.
import { readingOrder } from './reading-order.mjs';

/** @typedef {{ id: string, page: string, title: string }} ExercisePage */
/** @typedef {{ next: ExercisePage, count: number }} Retry */

/** Every exercise of the site in reading order, read from the MDX source at build time.
 * Pages outside the learning paths (such as "about") come last.
 * @param {import('./reading-order.mjs').ReadingEntry[]} entries @returns {ExercisePage[]}
 */
export function exercisePages(entries) {
  return [...new Set([...readingOrder(entries), ...entries])].flatMap(({ id: page, body = '' }) =>
    Array.from(body.matchAll(/<Exercise\s+id="([^"]+)"\s+title="([^"]+)"/g), ([, id, title]) => ({ id, page, title })));
}

/** @param {string} id */
export const exerciseHash = (id) => `#exercise-${id}`;

/** Whether the record holds such an exercise at all, so other readers never download the list.
 * @param {Record<string, unknown>} modes
 */
export const hasHelped = (modes) => Object.values(modes).includes('helped');

/** The first exercise to try again and how many there are, leaving out `skip`.
 * Going through the site's own list ignores ids that are no longer on the site.
 * @param {ExercisePage[]} list @param {Record<string, unknown>} modes @param {string} [skip]
 * @returns {Retry | undefined}
 */
export function nextRetry(list, modes, skip) {
  const found = list.filter(({ id }) => id !== skip && Object.hasOwn(modes, id) && modes[id] === 'helped');
  return found.length ? { next: found[0], count: found.length } : undefined;
}
