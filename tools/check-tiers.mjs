import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import { slug as githubSlug } from 'github-slugger';
import { concepts } from '../src/data/concepts.mjs';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { tierFamily, tierPages, tierSteps, validateTiers } from '../src/lib/tier-model.mjs';
import { lessonPositions, loadLessons, scanLesson } from './check-concepts.mjs';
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
 * C# の概念のうち、C# アソシエイトでは学ばないのに Unity 版の回が使うもの(Issue #128 の追補)。
 * どれも C# の `advanced` で学ぶ概念です。Unity 版の教材を書き足すまでの「足りない所」として、
 * 理由と一緒にここに置きます。ここにない概念を Unity の回が使い始めたら、`check:tiers` が止めます。
 * キーは src/data/concepts.mjs の概念 id です。
 * @type {Record<string, string>}
 */
export const unityCsharpAllowlist = {
  'date-and-time-types': '日付と時刻の型。`unity/basics/01` の時計で使い、その回の本文で説明している。',
  'preprocessor-if': '`#define`・`#if`。完成版のコードの `#if UNITY_EDITOR`(説明なし)と、シェーダーの `#if` だけ。',
  'bit-converter': '`BitConverter`。`unity/object-management/01` の演習の初期コードと解答例だけ。',
  'struct-layout': '`StructLayout`。Procedural Meshes と Pseudorandom Surfaces で使い、`unity/procedural-meshes/01` で1か所説明している。',
  span: '`Span<T>`。`unity/prototypes/05` だけ。本文が `/advanced/01-span/` で学んだと書いてリンクしている。',
  stackalloc: '`stackalloc`。`unity/prototypes/05` だけ。`Span<T>` と同じく `/advanced/01-span/` へリンクしている。',
  'readonly-span': '`ReadOnlySpan<T>`。`unity/prototypes/05` だけ。`Span<T>` と同じく `/advanced/01-span/` へリンクしている。',
  'dispose-pattern': '`Dispose(bool)`。Custom SRP の全回と、Rendering・Advanced Rendering の一部の、完成版のコードだけ。',
};

/**
 * The courses of other families that a course leans on, found by following `requires`.
 * @param {import('../src/data/tiers.mjs').Tier} tier @param {import('../src/data/tiers.mjs').Tier[]} list
 */
export function requiredOutsideFamily(tier, list) {
  const found = [];
  const seen = new Set([tier.slug]);
  let current = tier;
  while (current?.requires !== undefined && !seen.has(current.requires)) {
    seen.add(current.requires);
    current = list.find(({ slug }) => slug === current.requires);
    if (current && tierFamily(current) !== tierFamily(tier)) found.push(current);
  }
  return found;
}

/**
 * The C# course that every Unity course leans on (Issue #128: 「3段とも C# アソシエイトだけ」).
 * A Unity lesson may use a C# concept only if this course teaches it or the allowlist names it.
 */
export const unityCsharpBase = 'associate';

/**
 * The C# concepts: taught on a path, and not taught again inside Unity. The allowlist may
 * only name these.
 */
function isCsharpConcept(concept) {
  return concept.introducedIn.path !== undefined && concept.introducedIn.unity === undefined;
}

/**
 * Whether a Unity lesson may use a concept. It is known when one of these holds:
 * - the Unity column teaches it on this page or earlier,
 * - the C# base course teaches it (`taught`, the pages of C# Associate),
 * - the allowlist names it (reported as `allowed`, counted but not a finding).
 * Only these three: a `preview` (a forward link) does not make a concept known here, so it cannot
 * slip a C# concept outside C# Associate, or a later Unity concept, past this check.
 * A concept that the C# side teaches somewhere else (an optional path such as `game-patterns`,
 * or a later C# course) is not known here, even when the Unity column teaches it later.
 * @param {any} concept @param {string} page @param {Record<string, Map<string, number>>} positions
 * @param {Set<string>} taught @param {Record<string, string>} allowlist
 */
export function unityConceptStatus(concept, page, positions, taught, allowlist) {
  const target = concept.introducedIn.unity;
  const order = positions.unity ?? new Map();
  if (target && order.has(target) && order.get(target) <= order.get(page)) return null;
  if (Object.values(concept.introducedIn).some((item) => taught.has(item))) return null;
  if (Object.hasOwn(allowlist, concept.id)) return { status: 'allowed', target: concept.introducedIn.path ?? null };
  if (target) return { status: 'early', target };
  if (concept.introducedIn.path) return { status: 'outside-required', target: concept.introducedIn.path };
  return { status: Object.keys(concept.introducedIn).length ? 'missing-track' : 'untaught', target: null };
}

/**
 * The three Unity checks of Issue #128:
 * 1. the Unity courses joined in order are the Unity column of the reading order (and when
 *    the Unity column has lessons, there are Unity courses to cover them),
 * 2. inside Unity, no code runs ahead of the Unity page that teaches it,
 * 3. a C# concept that a Unity lesson uses is taught in C# Associate (`base`), or is on the
 *    allowlist. Every Unity course must lean on C# Associate and on no other C# course, so
 *    changing `requires` can never widen what counts as taught.
 */
function checkUnityTiers({ list, columns, ordered, registry, allowlist, base, lessons, errors, findings }) {
  const unityTiers = list.filter((tier) => tierFamily(tier) === 'unity');
  const sequence = unityTiers.flatMap((tier) => tierPages(tier, columns).map(({ id }) => ({ id, tier })));
  const joined = sequence.map(({ id }) => id);
  const column = (columns.unity ?? []).map(({ id }) => id);
  const differs = joined.findIndex((id, index) => id !== column[index]);
  const at = differs >= 0 ? differs : joined.length === column.length ? -1 : Math.min(joined.length, column.length);
  if (!unityTiers.length) {
    errors.push(`Unity の読む順に ${column.length} 回ありますが、Unity 版のコース(family: 'unity')がありません。`);
  } else if (at >= 0) {
    errors.push(`Unity 版の段をつないだ並び(${joined.length} 回)が、Unity の読む順(${column.length} 回)と違います。`
      + `${at + 1} 回目: ${joined[at] ?? 'なし'} / 読む順は ${column[at] ?? 'なし'}`);
  }
  const baseTier = list.find((tier) => tier.slug === base && tierFamily(tier) === 'csharp');
  if (unityTiers.length && !baseTier) errors.push(`Unity 版の前提にする C# のコースが見つかりません: ${base}`);
  for (const tier of unityTiers) {
    const reached = requiredOutsideFamily(tier, list).map(({ slug }) => slug);
    if (reached.length !== 1 || reached[0] !== base) {
      errors.push(`${tier.slug} の requires をたどった先の C# のコースは ${base} だけです: ${reached.join('、') || 'なし'}`);
    }
  }
  const baseTaught = new Set(baseTier ? tierPages(baseTier, columns).map(({ id }) => id) : []);
  for (const id of Object.keys(allowlist)) {
    const concept = registry.find((item) => item.id === id);
    if (!concept) errors.push(`Unity 版の C# の一覧の概念が見つかりません: ${id}`);
    else if (!isCsharpConcept(concept)) errors.push(`Unity 版の C# の一覧に、C# の概念ではないものがあります: ${id}`);
    if (!allowlist[id]?.trim()) errors.push(`Unity 版の C# の一覧の ${id} に理由が必要です。`);
  }
  const positions = lessonPositions(ordered);
  const cache = new Map();
  const allowed = new Map();
  for (const { id, tier } of sequence) {
    const lesson = lessons.get(id);
    if (!lesson) {
      errors.push(`${tier.slug}: 概念を調べるページが見つかりません: ${id}`);
      continue;
    }
    // Only C# Associate counts, and only for a course whose `requires` reach it.
    const taught = requiredOutsideFamily(tier, list).some(({ slug }) => slug === base) ? baseTaught : new Set();
    const applicable = registry.flatMap((concept) => {
      const result = unityConceptStatus(concept, id, positions, taught, allowlist);
      return result ? [{ concept, result }] : [];
    });
    for (const entry of scanLesson(lesson.page, lesson.track, applicable, cache).findings) {
      if (entry.status !== 'allowed') {
        findings.push({ ...entry, tier: tier.slug });
        continue;
      }
      const tally = allowed.get(entry.concept) ?? { concept: entry.concept, name: entry.name, pages: new Set(), lines: 0 };
      tally.pages.add(id);
      tally.lines += 1;
      allowed.set(entry.concept, tally);
    }
  }
  return {
    pages: joined.length, column: column.length, matches: at < 0,
    allowed: Object.entries(allowlist).map(([concept, reason]) => {
      const tally = allowed.get(concept);
      return { concept, name: tally?.name ?? registry.find((item) => item.id === concept)?.name ?? concept,
        pages: tally?.pages.size ?? 0, lines: tally?.lines ?? 0, reason,
        // Where the concept is used, so an entrance page can say which courses need it.
        pageIds: [...(tally?.pages ?? [])], tiers: [...new Set(sequence.filter(({ id }) => tally?.pages.has(id)).map(({ tier }) => tier.slug))] };
    }),
  };
}

/**
 * Checks the course data and, with the courses joined in order, finds code that uses a
 * concept before the courses teach it. The C# courses are read one after another; the Unity
 * courses get the three checks of `checkUnityTiers`.
 * @param {{ list?: import('../src/data/tiers.mjs').Tier[], columns: import('../src/lib/reading-order.mjs').ProgressColumns,
 *   ordered: Record<string, any[]>, registry?: any[], minutes?: Map<string, number>, allowlist?: Record<string, string>,
 *   unityBase?: string, titleOf?: (id: string) => string | undefined }} input
 */
export function checkTiers({
  list = tiers, columns, ordered, registry = concepts, minutes = new Map(), allowlist = unityCsharpAllowlist,
  unityBase = unityCsharpBase, titleOf,
}) {
  const errors = validateTiers(list, columns);
  const lessons = new Map(Object.entries(ordered).flatMap(([track, pages]) =>
    pages.map((page) => [page.slug, { page, track }])));
  const summary = list.map((tier) => {
    const steps = tierSteps(tier, columns, titleOf).map(({ title, pages }) => ({
      title, pages: pages.length, minutes: pages.reduce((sum, { id }) => sum + (minutes.get(id) ?? 0), 0),
    }));
    return {
      slug: tier.slug, title: tier.title, steps,
      pages: steps.reduce((sum, step) => sum + step.pages, 0),
      minutes: steps.reduce((sum, step) => sum + step.minutes, 0),
    };
  });
  const findings = [];
  // The Unity checks run whenever there is a Unity course or a Unity lesson, so removing the
  // Unity courses cannot switch them off while the Unity column still has lessons.
  const unity = list.some((tier) => tierFamily(tier) === 'unity') || columns.unity?.length
    ? checkUnityTiers({ list, columns, ordered, registry, allowlist, base: unityBase, lessons, errors, findings }) : undefined;
  const families = [...new Set(list.map(tierFamily))].filter((family) => family !== 'unity');
  for (const family of families) {
    const sequence = list.filter((tier) => tierFamily(tier) === family)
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
  return { errors, summary, findings, ...(unity && { unity }) };
}

/** @param {ReturnType<typeof checkTiers>} report */
export function renderTierReport({ errors, summary, findings, unity }) {
  const lines = ['# コースの検査', ''];
  for (const tier of summary) {
    lines.push(`## ${tier.title}(${tier.pages} 回・${tier.minutes} 分)`, '', '| 段 | 回 | 分 |', '| --- | ---: | ---: |');
    for (const step of tier.steps) lines.push(`| ${step.title} | ${step.pages} | ${step.minutes} |`);
    lines.push('');
  }
  lines.push('## データ', '', errors.length ? errors.map((error) => `- ${error}`).join('\n') : '問題なし。', '');
  if (unity) {
    lines.push('## Unity 版の並び', '', unity.matches
      ? `Unity 版の段をつないだ ${unity.pages} 回は、Unity の読む順の ${unity.column} 回と一致します。`
      : `Unity 版の段をつないだ ${unity.pages} 回が、Unity の読む順の ${unity.column} 回と違います(データの欄)。`, '');
    const pages = unity.allowed.reduce((sum, item) => sum + item.pages, 0);
    const used = unity.allowed.filter((item) => item.pages > 0).length;
    lines.push(`## Unity 版が使う、C# アソシエイトの外の概念(一覧の ${unity.allowed.length} 概念のうち ${used} 概念・延べ ${pages} 回)`, '',
      '一覧は `tools/check-tiers.mjs` の `unityCsharpAllowlist`。一覧の外の概念は、下の先取りの欄に出ます。', '',
      '| 概念 | 回 | か所 | 一覧に入れた理由 |', '| --- | ---: | ---: | --- |');
    for (const item of unity.allowed) lines.push(`| ${item.name} | ${item.pages} | ${item.lines} | ${item.reason.replaceAll('|', '\\|')} |`);
    lines.push('');
  }
  lines.push(`## コースの順に読んだときの先取り(${findings.length} 件)`, '');
  const labels = {
    early: '先取り', 'missing-track': 'コースの外で学ぶ', untaught: 'どこでも学ばない',
    'outside-required': '前提の C# のコースで学ばず、一覧にもない',
  };
  if (!findings.length) lines.push('該当なし。');
  for (const entry of findings) {
    const target = entry.target ? ` → \`${entry.target}\`` : '';
    lines.push(`- ${entry.tier} / \`${entry.file}:${entry.line}\` ${entry.name} — ${labels[entry.status]}${target}`);
  }
  return lines.join('\n') + '\n';
}

/** The report for the lessons and courses of this repository. */
export function checkRealTiers() {
  const entries = loadEntries();
  const columns = buildProgressColumns(entries, ({ id }) => id);
  const minutes = new Map(entries.flatMap(({ id, data }) =>
    typeof data.module?.minutes === 'number' ? [[id, data.module.minutes]] : []));
  const lessons = loadLessons();
  const registry = rekeyConcepts(concepts, lessonIdMap(lessons, entries));
  const titles = new Map(entries.map(({ id, data }) => [id, data.title]));
  return checkTiers({ columns, ordered: keyLessonsByEntry(lessons, entries), registry, minutes,
    titleOf: (id) => titles.get(id) });
}

function main(args) {
  for (const flag of args) {
    if (flag !== '--json') throw new Error(`不明なオプション: ${flag}`);
  }
  const report = checkRealTiers();
  process.stdout.write(args.includes('--json') ? JSON.stringify(report, null, 2) + '\n' : renderTierReport(report));
  if (report.errors.length || report.findings.length) process.exitCode = 1;
}

if (isMain(import.meta)) {
  main(process.argv.slice(2));
}
