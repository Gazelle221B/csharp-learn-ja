import GithubSlugger from 'github-slugger';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { concepts } from '../src/data/concepts.mjs';
import { conceptRecaps } from '../src/data/concept-recaps.mjs';
import { getKnowledgeMap, getPageLocations } from '../src/data/knowledge-map.mjs';
import { lessonPositions, loadLessons, pathCourseTarget, pathUnityTarget, usedConcepts } from './check-concepts.mjs';

// Astro bundles this module below dist/.prerender during static rendering.
// Walk from the module so both source and bundled imports find the same lessons.
let root = dirname(fileURLToPath(import.meta.url));
while (!existsSync(join(root, 'src/content/docs'))) {
  const parent = dirname(root);
  if (parent === root) throw new Error('教材の src/content/docs が見つかりません');
  root = parent;
}

/** @typedef {import('../src/lib/reading-order.mjs').ReadingTrack} ReadingTrack */
/** @typedef {{ slug: string, title: string, heading?: string, anchor?: string, track: ReadingTrack }} TeachingTarget */

export function teachingTargets(ordered, registry = concepts, recaps = conceptRecaps) {
  const pageBySlug = new Map(Object.values(ordered).flat().map((page) => {
    const slugger = new GithubSlugger();
    const headings = new Map();
    for (const heading of page.headings) {
      // Astro's smartypants turns `---` and `--` into dashes before Starlight slugs the heading.
      const anchor = slugger.slug(heading.replace(/---/g, '—').replace(/--/g, '–'));
      if (!headings.has(heading)) headings.set(heading, anchor);
    }
    return [page.slug, { ...page, headings }];
  }));
  const conceptsById = new Map(registry.map((concept) => [concept.id, concept]));
  for (const [id, { recap, example, heading }] of Object.entries(recaps)) {
    const concept = conceptsById.get(id);
    if (!concept) throw new Error(`おさらいの概念 ID が見つかりません: ${id}`);
    if (typeof recap !== 'string' || !recap.trim() || [...recap].length > 70
      || (example !== undefined && typeof example !== 'string')
      || (heading !== undefined && (!heading || typeof heading !== 'object' || Array.isArray(heading)))) {
      throw new Error(`おさらいの文・コード例・見出しの形式が不正です: ${id}`);
    }
    for (const [track, text] of Object.entries(heading ?? {})) {
      const page = pageBySlug.get(concept.introducedIn[track]);
      if (typeof text !== 'string' || !page?.headings.has(text)) {
        throw new Error(`${id} の見出しが見つかりません: ${page?.slug ?? track} › ${text}`);
      }
    }
  }
  return new Map(registry.map((concept) => {
    /** @type {TeachingTarget[]} */
    const targets = [];
    for (const track of /** @type {ReadingTrack[]} */ (['path', 'course', 'unity'])) {
      const slug = concept.introducedIn[track];
      if (!slug) continue;
      const page = pageBySlug.get(slug);
      if (!page) throw new Error(`${concept.id} の学ぶページが見つかりません: ${slug}`);
      const heading = recaps[concept.id]?.heading?.[track];
      targets.push({ slug, title: page.title, heading, anchor: page.headings.get(heading), track });
    }
    return [concept.id, targets];
  }));
}

/** @param {{ concept: { name: string } }[]} prior @param {number} [limit] */
export function priorConceptNames(prior, limit = 2000) {
  let start = prior.length;
  let remaining = limit;
  while (start > 0) {
    const cost = prior[start - 1].concept.name.length + Number(start < prior.length);
    if (cost > remaining) break;
    remaining -= cost;
    start--;
  }
  return prior.slice(start).map(({ concept }) => concept.name);
}

/** @param {TeachingTarget} target */
export function teachingLocation(target) {
  return target.heading ? `${target.title} › ${target.heading}` : target.title;
}

/** @param {TeachingTarget} target @param {string} base */
export function teachingHref(target, base) {
  const fragment = target.anchor ? `#${encodeURIComponent(target.anchor)}` : '';
  return `${base.replace(/\/$/, '')}/${target.slug}/${fragment}`;
}

/** @param {string} [projectRoot] @param {{ dev?: boolean }} [options] */
export function buildNavigationData(projectRoot = root, { dev = import.meta.env?.DEV ?? false } = {}) {
  const allLessons = loadLessons(projectRoot);
  const ordered = Object.fromEntries(Object.entries(allLessons)
    .map(([track, pages]) => [track, pages.filter((page) => !page.draft || dev)]));
  const positions = lessonPositions(ordered);
  // Validate authored targets before omitting unpublished pages from navigation.
  const published = new Set(Object.values(ordered).flat().map(({ slug }) => slug));
  const allTargets = teachingTargets(allLessons);
  const targets = new Map([...allTargets]
    .map(([id, pages]) => [id, pages.filter(({ slug }) => published.has(slug))]));
  const codeCache = new Map();
  const byPage = new Map();
  const courseReview = concepts.flatMap((concept) => {
    const target = targets.get(concept.id)?.find((page) => page.track === 'course');
    return target ? [{ concept, target, index: positions.course.get(target.slug) }] : [];
  }).sort((a, b) => a.index - b.index);
  const unityReview = concepts.flatMap((concept) => {
    const target = targets.get(concept.id)?.find((page) => page.track === 'unity');
    return target ? [{ concept, target, index: positions.unity.get(target.slug) }] : [];
  }).sort((a, b) => a.index - b.index);
  for (const track of /** @type {ReadingTrack[]} */ (['path', 'course', 'unity'])) {
    const inherited = track === 'unity' ? ordered.path.length : 0;
    const sequence = concepts.flatMap((concept) => {
      const teaching = targets.get(concept.id) ?? [];
      const target = teaching.find((page) => track === 'unity' && page.track === 'path')
        ?? teaching.find((page) => page.track === track);
      if (!target) return [];
      const index = positions[target.track].get(target.slug) + (target.track === track ? inherited : 0);
      return [{ concept, target, index }];
    }).sort((a, b) => a.index - b.index);

    for (const [index, page] of ordered[track].entries()) {
      const prior = sequence.filter((item) => item.index < index + inherited);
      if (track === 'path') {
        const inheritedIds = new Set(prior.map(({ concept }) => concept.id));
        for (const item of [...courseReview.filter(({ concept }) => pathCourseTarget(concept, page.slug)),
          ...unityReview.filter(({ concept }) => pathUnityTarget(concept, page.slug))]) {
          if (item.concept.introducedIn.path === page.slug || inheritedIds.has(item.concept.id)) continue;
          prior.push(item);
          inheritedIds.add(item.concept.id);
        }
      }
      const used = usedConcepts(page, track, prior.map(({ concept }) => concept), codeCache, projectRoot);
      const stumble = prior.filter(({ concept }) => used.has(concept.id)).slice(0, 8);
      byPage.set(page.slug, { prior, stumble });
    }
  }

  const glossary = concepts.map((concept) => {
    const pages = targets.get(concept.id) ?? [];
    const primary = allTargets.get(concept.id)?.[0];
    if (!primary) throw new Error(`${concept.id} の学ぶページが見つかりません`);
    const region = getPageLocations(primary.slug)[0]?.regionId ?? (primary.track === 'unity' ? 'unity' : undefined);
    if (!region) throw new Error(`${concept.id} の知識マップの地域が見つかりません: ${primary.slug}`);
    return { concept, pages, region, primary };
  });
  const order = new Map([...allLessons.path, ...allLessons.course, ...allLessons.unity]
    .map(({ slug }, index) => [slug, index]));
  glossary.sort((a, b) => order.get(a.primary.slug) - order.get(b.primary.slug));
  const regions = getKnowledgeMap()
    .map(({ id, label }) => ({ id, label, entries: glossary.filter((item) => item.region === id) }))
    .filter(({ entries }) => entries.length);
  return { byPage, regions };
}

/** @type {ReturnType<typeof buildNavigationData> | undefined} */
let navigation;

export function getNavigationData() {
  return navigation ??= buildNavigationData();
}
