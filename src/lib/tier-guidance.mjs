import { tiers as defaultTiers } from '../data/tiers.mjs';
import { stepPages, stepTitle, tierNextStep } from './tier-model.mjs';

/** @typedef {import('../data/tiers.mjs').Tier} Tier */
/** @typedef {import('../data/tiers.mjs').TierStep} TierStep */
/** @typedef {import('./reading-order.mjs').ProgressColumns} ProgressColumns */

/**
 * The page a step starts at: its first page. A path step opens its first lesson, not its overview,
 * so the return chip made at the course entrance stays and still leads back to the course.
 * @param {TierStep} step @param {ProgressColumns} columns @param {(id: string) => string} titleOf
 */
function stepTarget(step, columns, titleOf) {
  const first = stepPages(step, columns)[0];
  if (!first) return undefined;
  // A title that already has 「」 in it is put in 『』, so the two kinds of quote do not run together.
  const title = titleOf(first.id);
  const quoted = title.includes('「') ? `『${title}』` : `「${title}」`;
  return { id: first.id, label: `${'path' in step ? stepTitle(step) : step.title}${quoted}` };
}

/**
 * The one line that the "ここまでの整理" box adds for readers of a course.
 *
 * - The last lesson of a path step says what the course reads next:
 *   「〈コース名〉の次: 〈次の段〉」, or the next course after the last step.
 * - A lecture borrowed from the introductory course says it only to readers of the course:
 *   「〈コース名〉で読んでいる人は、次は〈…〉へ。」 Its readers in the introductory course
 *   go on to the problems below as before.
 * - Any other page, and the very last page of the last course, gets no line.
 *
 * @param {string} pageId @param {ProgressColumns} columns @param {(id: string) => string} titleOf
 * @param {Tier[]} [list]
 * @returns {{ tier: Tier, borrowed: boolean, before: string, after: string, target: { id: string, label: string } } | undefined}
 */
export function tierGuidance(pageId, columns, titleOf, list = defaultTiers) {
  const placed = tierNextStep(pageId, columns, list);
  if (!placed) return undefined;
  const { tier, step, next } = placed;
  const borrowed = 'pages' in step;
  const pages = stepPages(step, columns);
  const index = pages.findIndex(({ id }) => id === pageId);
  const following = pages[index + 1];
  // Inside a path, the page's own "next" link already leads on; only its end needs a line.
  if (!borrowed && following) return undefined;
  const target = following ? { id: following.id, label: titleOf(following.id) }
    : !next ? undefined
    : next.tier !== tier ? { id: next.tier.slug, label: next.tier.title }
    : stepTarget(next.step, columns, titleOf);
  if (!target) return undefined;
  return borrowed
    ? { tier, borrowed, before: `${tier.title}で読んでいる人は、次は`, after: 'へ。', target }
    : { tier, borrowed, before: `${tier.title}の次: `, after: '', target };
}
