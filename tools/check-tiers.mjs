import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import { slug as githubSlug } from 'github-slugger';
import { concepts } from '../src/data/concepts.mjs';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { tierSteps, validateTiers } from '../src/lib/tier-model.mjs';
import { loadLessons, scanLesson } from './check-concepts.mjs';
import { isMain } from './is-main.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/**
 * Whether Starlight's docs loader reads the file. It globs `**\/[^_]*.{md,mdx,...}`, so a
 * file name starting with `_` is never published, and `**` skips dot folders and files.
 * @param {string} filePath relative to src/content/docs, with `/`
 */
export function isDocsEntry(filePath) {
  const parts = filePath.split('/');
  const name = parts.at(-1) ?? '';
  return /\.(?:markdown|mdown|mkdn|mkd|mdwn|md|mdx)$/.test(name)
    && !name.startsWith('_') && !parts.some((part) => part.startsWith('.'));
}

/**
 * The id Astro's glob loader gives the entry: the frontmatter `slug`, or else each path
 * segment slugged the GitHub way, without the extension and a trailing `/index`.
 * @param {string} filePath relative to src/content/docs, with `/` @param {{ slug?: unknown }} data
 */
export function docsEntryId(filePath, data) {
  if (data.slug) return String(data.slug);
  return filePath.replace(/\.[^./]+$/, '').split('/').map((segment) => githubSlug(segment))
    .join('/').replace(/\/index$/, '');
}

/** The same docs entries Astro reads, so the courses count the pages the site shows. */
export function loadEntries(projectRoot = root) {
  const docs = join(projectRoot, 'src/content/docs');
  return readdirSync(docs, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(docs, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .filter(isDocsEntry)
    .map((filePath) => {
      const { frontmatter: data, content: body } = parseFrontmatter(readFileSync(join(docs, filePath), 'utf8'));
      return { id: docsEntryId(filePath, data), filePath, data, body };
    })
    .filter(({ data }) => !data.draft);
}

/**
 * Gives each lesson the id Astro uses for the same file, so the courses read the body of the
 * page they list. A lesson whose file the site does not publish is left out.
 * @param {Record<string, any[]>} ordered from loadLessons @param {{ id: string, filePath: string }[]} entries
 */
export function keyLessonsByEntry(ordered, entries) {
  const ids = new Map(entries.map(({ id, filePath }) => [`src/content/docs/${filePath}`, id]));
  return Object.fromEntries(Object.entries(ordered).map(([track, pages]) => [track,
    pages.flatMap((page) => (ids.has(page.file) ? [{ ...page, slug: ids.get(page.file) }] : []))]));
}

/**
 * The file-based id each lesson had before keyLessonsByEntry, mapped to its Astro id. The
 * concept list names pages by the file-based id, so the same map is used for it.
 * @param {Record<string, any[]>} ordered from loadLessons @param {{ id: string, filePath: string }[]} entries
 */
export function lessonIdMap(ordered, entries) {
  const ids = new Map(entries.map(({ id, filePath }) => [`src/content/docs/${filePath}`, id]));
  return new Map(Object.values(ordered).flat().flatMap((page) =>
    (ids.has(page.file) ? [[page.slug, ids.get(page.file)]] : [])));
}

/** The concept list with its teaching and preview pages named by Astro ids. @param {any[]} registry @param {Map<string, string>} idMap */
export function rekeyConcepts(registry, idMap) {
  const to = (id) => idMap.get(id) ?? id;
  return registry.map((concept) => ({
    ...concept,
    introducedIn: Object.fromEntries(Object.entries(concept.introducedIn).map(([track, id]) => [track, to(id)])),
    ...(concept.preview ? { preview: concept.preview.map(to) } : {}),
  }));
}

/**
 * Whether the courses, read one after another, have already taught a concept at `index`.
 * A concept counts as taught when any of its teaching pages comes at or before the page.
 */
export function tierConceptStatus(concept, slug, index, positions) {
  if (concept.preview?.includes(slug)) return null;
  const targets = Object.values(concept.introducedIn);
  const placed = targets.filter((target) => positions.has(target));
  if (placed.some((target) => positions.get(target) <= index)) return null;
  if (placed.length) {
    const target = placed.reduce((a, b) => (positions.get(a) <= positions.get(b) ? a : b));
    return { status: 'early', target };
  }
  return { status: targets.length ? 'missing-track' : 'untaught', target: null };
}

/**
 * Checks the course data and, with the courses joined in order, finds code that uses a
 * concept before the courses teach it.
 * @param {{ list?: import('../src/data/tiers.mjs').Tier[], columns: import('../src/lib/reading-order.mjs').ProgressColumns,
 *   ordered: Record<string, any[]>, registry?: any[], minutes?: Map<string, number> }} input
 */
export function checkTiers({ list = tiers, columns, ordered, registry = concepts, minutes = new Map() }) {
  const errors = validateTiers(list, columns);
  const lessons = new Map(Object.entries(ordered).flatMap(([track, pages]) =>
    pages.map((page) => [page.slug, { page, track }])));
  const summary = list.map((tier) => {
    const steps = tierSteps(tier, columns).map(({ title, pages }) => ({
      title, pages: pages.length, minutes: pages.reduce((sum, { id }) => sum + (minutes.get(id) ?? 0), 0),
    }));
    return {
      slug: tier.slug, title: tier.title, steps,
      pages: steps.reduce((sum, step) => sum + step.pages, 0),
      minutes: steps.reduce((sum, step) => sum + step.minutes, 0),
    };
  });
  const findings = [];
  const families = [...new Set(list.map((tier) => tier.family ?? 'csharp'))];
  for (const family of families) {
    const sequence = list.filter((tier) => (tier.family ?? 'csharp') === family)
      .flatMap((tier) => tierSteps(tier, columns).flatMap(({ pages }) =>
        pages.map(({ id }) => ({ id, tier: tier.slug }))));
    const positions = new Map();
    sequence.forEach(({ id }, index) => { if (!positions.has(id)) positions.set(id, index); });
    const cache = new Map();
    for (const [index, { id, tier }] of sequence.entries()) {
      const lesson = lessons.get(id);
      if (!lesson) {
        errors.push(`${tier}: 概念を調べるページが見つかりません: ${id}`);
        continue;
      }
      const applicable = registry.flatMap((concept) => {
        const result = tierConceptStatus(concept, id, index, positions);
        return result ? [{ concept, result }] : [];
      });
      findings.push(...scanLesson(lesson.page, lesson.track, applicable, cache).findings
        .map((entry) => ({ ...entry, tier })));
    }
  }
  return { errors, summary, findings };
}

/** @param {ReturnType<typeof checkTiers>} report */
export function renderTierReport({ errors, summary, findings }) {
  const lines = ['# 3つのコースの検査', ''];
  for (const tier of summary) {
    lines.push(`## ${tier.title}(${tier.pages} 回・${tier.minutes} 分)`, '', '| 段 | 回 | 分 |', '| --- | ---: | ---: |');
    for (const step of tier.steps) lines.push(`| ${step.title} | ${step.pages} | ${step.minutes} |`);
    lines.push('');
  }
  lines.push('## データ', '', errors.length ? errors.map((error) => `- ${error}`).join('\n') : '問題なし。', '');
  lines.push(`## コースの順に読んだときの先取り(${findings.length} 件)`, '');
  const labels = { early: '先取り', 'missing-track': 'コースの外で学ぶ', untaught: 'どこでも学ばない' };
  if (!findings.length) lines.push('該当なし。');
  for (const entry of findings) {
    const target = entry.target ? ` → \`${entry.target}\`` : '';
    lines.push(`- ${entry.tier} / \`${entry.file}:${entry.line}\` ${entry.name} — ${labels[entry.status]}${target}`);
  }
  return lines.join('\n') + '\n';
}

function main(args) {
  for (const flag of args) {
    if (flag !== '--json') throw new Error(`不明なオプション: ${flag}`);
  }
  const entries = loadEntries();
  const columns = buildProgressColumns(entries, ({ id }) => id);
  const minutes = new Map(entries.flatMap(({ id, data }) =>
    typeof data.module?.minutes === 'number' ? [[id, data.module.minutes]] : []));
  const lessons = loadLessons();
  const registry = rekeyConcepts(concepts, lessonIdMap(lessons, entries));
  const report = checkTiers({ columns, ordered: keyLessonsByEntry(lessons, entries), registry, minutes });
  process.stdout.write(args.includes('--json') ? JSON.stringify(report, null, 2) + '\n' : renderTierReport(report));
  if (report.errors.length || report.findings.length) process.exitCode = 1;
}

if (isMain(import.meta)) {
  main(process.argv.slice(2));
}
