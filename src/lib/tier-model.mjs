import { tiers as defaultTiers } from '../data/tiers.mjs';
import { paths } from './paths.mjs';
import { countComplete, isComplete } from './progress-model.mjs';

/** @typedef {import('../data/tiers.mjs').Tier} Tier */
/** @typedef {import('../data/tiers.mjs').TierStep} TierStep */
/** @typedef {import('./reading-order.mjs').ProgressColumns} ProgressColumns */
/** @typedef {import('./reading-order.mjs').ProgressPage} ProgressPage */
/** @typedef {import('./progress-model.mjs').SavedProgress} SavedProgress */

/** @param {Tier} tier */
export function tierFamily(tier) {
  return tier.family ?? 'csharp';
}

/** The families a course can belong to. A course without `family` is C#. */
export const tierFamilies = ['csharp', 'unity'];

/** @param {string} id @param {string} prefix */
function underPath(id, prefix) {
  return id === prefix || id.startsWith(prefix + '/');
}

/**
 * The step's pages in reading order. A `{ path }` step is a page-id prefix, read from the
 * path and Unity columns, so the list of lessons lives only in the reading order.
 * @param {TierStep} step @param {ProgressColumns} columns @returns {ProgressPage[]}
 */
export function stepPages(step, columns) {
  if ('path' in step) {
    return [...columns.paths, ...columns.unity].filter(({ id }) => underPath(id, step.path));
  }
  const all = [...columns.paths, ...columns.course, ...columns.unity];
  return step.pages.map((id) => all.find((page) => page.id === id) ?? { id });
}

/** @param {TierStep} step */
export function stepTitle(step) {
  if ('title' in step) return step.title;
  return paths.find(({ slug }) => slug === step.path)?.title ?? step.path;
}

/** @param {Tier} tier @param {ProgressColumns} columns */
export function tierSteps(tier, columns) {
  return tier.steps.map((step) => ({ step, title: stepTitle(step), pages: stepPages(step, columns) }));
}

/** @param {Tier} tier @param {ProgressColumns} columns @returns {ProgressPage[]} */
export function tierPages(tier, columns) {
  return tier.steps.flatMap((step) => stepPages(step, columns));
}

/**
 * Counts again on every call: finishing a course is never stored. Records for pages that
 * are no longer in the course are ignored, and only `true` counts as done.
 * @param {ProgressPage[]} pages @param {SavedProgress} progress
 */
export function tierState(pages, progress) {
  const saved = progress ?? {};
  const done = countComplete(pages, saved);
  const total = pages.length;
  const next = pages.find((page) => !isComplete(page, saved));
  return { done, total, next, complete: total > 0 && done === total };
}

/**
 * The pages whose completion is saved under `modules`: lectures and path lessons. Problems
 * carry a `key` and are saved under `problems`, so a course never counts them.
 * @param {ProgressColumns} columns @returns {Set<string>}
 */
function modulePageIds(columns) {
  return new Set([...columns.paths, ...columns.course, ...columns.unity]
    .filter(({ key }) => key === undefined).map(({ id }) => id));
}

/**
 * Where a page sits in the courses, and what to read after its step. After the last step
 * of a course, `next` is the first step of the following course in the same family.
 * The step is found among the same expanded pages as `tierPages`, so a page that does not
 * exist, a path overview and a problem belong to no course.
 * @param {string} pageId @param {ProgressColumns} columns @param {Tier[]} [list]
 */
export function tierNextStep(pageId, columns, list = defaultTiers) {
  if (!modulePageIds(columns).has(pageId)) return undefined;
  for (const [tierIndex, tier] of list.entries()) {
    const stepIndex = tier.steps.findIndex((step) =>
      stepPages(step, columns).some(({ id }) => id === pageId));
    if (stepIndex < 0) continue;
    const step = tier.steps[stepIndex];
    const following = tier.steps[stepIndex + 1];
    if (following) return { tier, step, next: { tier, step: following } };
    const nextTier = list.slice(tierIndex + 1).find((item) => tierFamily(item) === tierFamily(tier));
    return { tier, step, next: nextTier?.steps[0] && { tier: nextTier, step: nextTier.steps[0] } };
  }
  return undefined;
}

/**
 * Data problems that would make a course count the wrong pages. Empty when all is well.
 * @param {Tier[]} list @param {ProgressColumns} columns @returns {string[]}
 */
export function validateTiers(list, columns) {
  const errors = [];
  const slugs = new Set();
  /** @type {Map<string, string>} */
  const owners = new Map();
  const known = new Set([...columns.paths, ...columns.course, ...columns.unity].map(({ id }) => id));
  const modules = modulePageIds(columns);
  for (const [index, tier] of list.entries()) {
    if (slugs.has(tier.slug)) errors.push(`コースの slug が重複しています: ${tier.slug}`);
    slugs.add(tier.slug);
    if (!tier.title?.trim() || !tier.goal?.trim()) errors.push(`${tier.slug} に title と goal が必要です。`);
    // `family` may be left out (C#), but a written `family` must name a family: `family: null` is a mistake.
    if (Object.hasOwn(tier, 'family') && !tierFamilies.includes(tier.family)) {
      errors.push(`${tier.slug} の family は ${tierFamilies.join(' か ')} です: ${tier.family}`);
    }
    if (tier.requires !== undefined) {
      const required = list.slice(0, index).find(({ slug }) => slug === tier.requires);
      if (!required) errors.push(`${tier.slug} の requires は、前に並ぶコースを指します: ${tier.requires}`);
      // The C# courses never lean on a Unity course, so finishing C# never needs Unity.
      else if (tierFamily(tier) === 'csharp' && tierFamily(required) !== 'csharp') {
        errors.push(`${tier.slug} は C# のコースなので、requires に C# 以外のコースは置けません: ${tier.requires}`);
      }
    }
    if (!tier.steps.length) errors.push(`${tier.slug} に段がありません。`);
    for (const step of tier.steps) {
      const label = `${tier.slug} / ${stepTitle(step)}`;
      if ('path' in step && !stepPages(step, columns).length) {
        errors.push(`${label}: 回が見つかりません: ${step.path}`);
      }
      if ('pages' in step) {
        if (!step.title?.trim() || !step.pages.length) errors.push(`${label}: 借りる段には title と pages が必要です。`);
        for (const id of step.pages) {
          if (!known.has(id)) errors.push(`${label}: ページが見つかりません: ${id}`);
          else if (!modules.has(id)) errors.push(`${label}: 完了を modules で記録する回ではありません: ${id}`);
        }
      }
      for (const { id } of stepPages(step, columns)) {
        const owner = owners.get(id);
        if (owner) errors.push(`${id} が2つの段に入っています: ${owner} と ${label}`);
        else owners.set(id, label);
      }
    }
  }
  return errors;
}
