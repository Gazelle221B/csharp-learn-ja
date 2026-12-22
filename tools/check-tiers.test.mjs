import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { concepts } from '../src/data/concepts.mjs';
import { tierFamily, tierNextStep, tierPages, tierSteps, validateTiers } from '../src/lib/tier-model.mjs';
import { parseLesson } from './concept-sources.mjs';
import { checkRealTiers, checkTiers, docsEntryId, isDocsEntry, keyLessonsByEntry, lessonIdMap, loadEntries, rekeyConcepts, renderTierReport, requiredOutsideFamily, tierConceptStatus, unityConceptStatus, unityCsharpAllowlist, unityCsharpBase } from './check-tiers.mjs';

function lesson(slug, body = '') {
  const file = 'src/content/docs/' + slug + '.mdx';
  return { slug, file, ...parseLesson('---\ntitle: 例\n---\n\n' + body, file) };
}

const use = '```csharp\nforeach (int n in numbers) { }\n```';
const registry = [{
  id: 'foreach', name: 'foreach', code: [/\bforeach\s*\(/],
  introducedIn: { path: 'basics/02-teach', course: 'course/week2' },
}];
const columns = {
  paths: [{ id: 'basics/01-use' }, { id: 'basics/02-teach' }, { id: 'later/01-use' }],
  course: [{ id: 'course/week2' }],
  unity: [],
};
const ordered = {
  path: [lesson('basics/01-use', use), lesson('basics/02-teach', use), lesson('later/01-use', use)],
  course: [lesson('course/week2', use)],
  unity: [],
};

test('a concept counts as taught by any of its teaching pages that the courses read first', () => {
  const positions = new Map([['course/week2', 0], ['basics/02-teach', 2]]);
  assert.equal(tierConceptStatus(registry[0], 'x', 0, positions), null);
  assert.deepEqual(tierConceptStatus(registry[0], 'x', 0, new Map([['basics/02-teach', 3]])),
    { status: 'early', target: 'basics/02-teach' });
  assert.deepEqual(tierConceptStatus(registry[0], 'x', 0, new Map()), { status: 'missing-track', target: null });
  assert.deepEqual(tierConceptStatus({ ...registry[0], introducedIn: {} }, 'x', 0, new Map()),
    { status: 'untaught', target: null });
  assert.equal(tierConceptStatus({ ...registry[0], preview: ['x'] }, 'x', 0, new Map()), null);
});

test('joining the courses in order finds code that runs ahead, across courses too', () => {
  const list = [
    { slug: 'one', title: '1', goal: 'g', steps: [{ path: 'basics' }] },
    { slug: 'two', title: '2', goal: 'g', requires: 'one', steps: [{ path: 'later' }] },
  ];
  const report = checkTiers({ list, columns, ordered, registry });
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.findings.map(({ tier, page, status }) => [tier, page, status]), [
    ['one', 'basics/01-use', 'early'],
  ]);
  // Borrowing the course lecture first teaches the concept before every use.
  const borrowed = [{ ...list[0], steps: [{ title: '借りる', pages: ['course/week2'] }, { path: 'basics' }] }, list[1]];
  assert.deepEqual(checkTiers({ list: borrowed, columns, ordered, registry }).findings, []);
  // A later course alone has never taught it.
  const alone = [list[1]].map(({ requires, ...tier }) => tier);
  assert.deepEqual(checkTiers({ list: alone, columns, ordered, registry }).findings
    .map(({ status }) => status), ['missing-track']);
});

test('each family is read on its own', () => {
  const list = [
    { slug: 'cs', title: 'C#', goal: 'g', steps: [{ path: 'basics/02-teach' }] },
    { slug: 'u', title: 'U', goal: 'g', family: 'unity', steps: [{ path: 'later' }] },
  ];
  // The Unity course does not require the C# one, so its C# concept is taught nowhere it leans on.
  assert.deepEqual(checkTiers({ list, columns, ordered, registry, allowlist: {} }).findings
    .map(({ tier, status }) => [tier, status]), [['u', 'outside-required']]);
});

describe('the Unity checks', () => {
  const unityUse = '```csharp\nfloat x = Mathf.Sin(1f);\n```';
  const unityRegistry = [...registry, {
    id: 'mathf', name: 'Mathf', code: [/\bMathf\./], introducedIn: { unity: 'unity/basics/02-teach' },
  }];
  const unityColumns = { ...columns, unity: [{ id: 'unity/basics/01-use' }, { id: 'unity/basics/02-teach' }, { id: 'unity/movement/01-go' }] };
  const unityOrdered = { ...ordered, unity: [
    lesson('unity/basics', ''), lesson('unity/basics/01-use', use), lesson('unity/basics/02-teach', unityUse),
    lesson('unity/movement/01-go', unityUse),
  ] };
  const cs = { slug: 'cs', title: 'C#', goal: 'g', steps: [{ path: 'basics/02-teach' }] };
  const first = { slug: 'u1', title: 'U1', goal: 'g', family: 'unity', requires: 'cs', steps: [{ path: 'unity/basics' }] };
  const second = { slug: 'u2', title: 'U2', goal: 'g', family: 'unity', requires: 'u1', steps: [{ path: 'unity/movement' }] };
  const run = (list, options = {}) => checkTiers({ list, columns: unityColumns, ordered: unityOrdered, registry: unityRegistry, allowlist: {}, unityBase: 'cs', ...options });

  test('the Unity courses joined in order must be the Unity column', () => {
    const report = run([cs, first, second]);
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.findings, []);
    assert.deepEqual([report.unity.pages, report.unity.column, report.unity.matches], [3, 3, true]);
    const swapped = run([cs, { ...second, requires: 'cs' }, { ...first, requires: 'u2' }]);
    assert.equal(swapped.unity.matches, false);
    assert.match(swapped.errors.join('\n'), /並び\(3 回\)が、Unity の読む順\(3 回\)と違います。1 回目: unity\/movement\/01-go/);
    const short = run([cs, first]);
    assert.match(short.errors.join('\n'), /並び\(2 回\)が、Unity の読む順\(3 回\)と違います。3 回目: なし/);
  });

  test('a C# concept is taught by the C# course that the Unity courses lean on', () => {
    assert.deepEqual(requiredOutsideFamily(second, [cs, first, second]).map(({ slug }) => slug), ['cs']);
    // Without the C# course in the chain, the same use is outside what the Unity course requires.
    const alone = run([{ ...first, requires: undefined }, second]);
    assert.deepEqual(alone.findings.map(({ tier, page, status }) => [tier, page, status]),
      [['u1', 'unity/basics/01-use', 'outside-required']]);
    assert.match(renderTierReport(alone), /前提の C# のコースで学ばず、一覧にもない/);
  });

  test('a C# concept on the allowlist is counted, not reported', () => {
    const report = run([{ ...first, requires: undefined }, second], { allowlist: { foreach: 'その回で説明している。' } });
    assert.deepEqual(report.findings, []);
    // Where it is used, too: the Unity entrance pages list these concepts course by course.
    assert.deepEqual(report.unity.allowed, [{ concept: 'foreach', name: 'foreach', pages: 1, lines: 1, reason: 'その回で説明している。',
      pageIds: ['unity/basics/01-use'], tiers: ['u1'] }]);
    assert.match(renderTierReport(report), /\| foreach \| 1 \| 1 \| その回で説明している。 \|/);
    // The allowlist names real C# concepts, each with a reason.
    assert.deepEqual(run([cs, first, second], { allowlist: { nothing: '理由', mathf: '理由', foreach: ' ' } }).errors, [
      'Unity 版の C# の一覧の概念が見つかりません: nothing',
      'Unity 版の C# の一覧に、C# の概念ではないものがあります: mathf',
      'Unity 版の C# の一覧の foreach に理由が必要です。',
    ]);
  });

  test('inside Unity, code that runs ahead of its Unity page is early, as in check:concepts --strict', () => {
    const early = { ...unityOrdered, unity: unityOrdered.unity.map((page) =>
      (page.slug === 'unity/basics/01-use' ? lesson(page.slug, unityUse) : page)) };
    const report = checkTiers({ list: [cs, first, second], columns: unityColumns, ordered: early, registry: unityRegistry, allowlist: {}, unityBase: 'cs' });
    assert.deepEqual(report.findings.map(({ tier, page, concept, status, target }) => [tier, page, concept, status, target]),
      [['u1', 'unity/basics/01-use', 'mathf', 'early', 'unity/basics/02-teach']]);
  });

  test('a Unity concept that an optional C# path also teaches is early before its Unity page (finding 1)', () => {
    // Like FixedUpdate: taught in an optional path (`later`, outside the C# base course) and later in Unity.
    const fixed = { id: 'fixed', name: 'FixedUpdate', code: [/\bvoid\s+FixedUpdate\s*\(/],
      introducedIn: { path: 'later/01-use', unity: 'unity/movement/01-go' } };
    const fixedUse = '```csharp\nprivate void FixedUpdate() {}\n```';
    const early = { ...unityOrdered, unity: unityOrdered.unity.map((page) =>
      (['unity/basics/01-use', 'unity/movement/01-go'].includes(page.slug) ? lesson(page.slug, fixedUse) : page)) };
    const report = checkTiers({ list: [cs, first, second], columns: unityColumns, ordered: early,
      registry: [...unityRegistry, fixed], allowlist: {}, unityBase: 'cs' });
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.findings.map(({ tier, page, concept, status, target }) => [tier, page, concept, status, target]),
      [['u1', 'unity/basics/01-use', 'fixed', 'early', 'unity/movement/01-go']]);
    // When the C# base course teaches it, it is known on every Unity page.
    const withLater = { ...cs, steps: [...cs.steps, { path: 'later' }] };
    assert.deepEqual(checkTiers({ list: [withLater, first, second], columns: unityColumns, ordered: early,
      registry: [...unityRegistry, fixed], allowlist: {}, unityBase: 'cs' }).findings, []);
    // The rule on its own: Unity page earlier, the base course, then the allowlist.
    const positions = { unity: new Map([['unity/basics/01-use', 1], ['unity/movement/01-go', 3]]) };
    assert.deepEqual(unityConceptStatus(fixed, 'unity/basics/01-use', positions, new Set(), {}),
      { status: 'early', target: 'unity/movement/01-go' });
    assert.equal(unityConceptStatus(fixed, 'unity/movement/01-go', positions, new Set(), {}), null);
    assert.equal(unityConceptStatus(fixed, 'unity/basics/01-use', positions, new Set(['later/01-use']), {}), null);
    assert.equal(unityConceptStatus(fixed, 'unity/basics/01-use', positions, new Set(), { fixed: '理由' }).status, 'allowed');
    // A forward link (`preview`) is not one of the three: it does not make the concept known.
    const previewed = { ...fixed, preview: ['unity/basics/01-use'] };
    assert.deepEqual(unityConceptStatus(previewed, 'unity/basics/01-use', positions, new Set(), {}),
      { status: 'early', target: 'unity/movement/01-go' });
    const csharpOnly = { id: 'watch', introducedIn: { path: 'later/01-use' }, preview: ['unity/basics/01-use'] };
    assert.equal(unityConceptStatus(csharpOnly, 'unity/basics/01-use', positions, new Set(), {}).status, 'outside-required');
  });

  test('only C# Associate counts for the Unity courses, whatever `requires` says (finding 2)', () => {
    // Like Stopwatch: a C# concept taught only in a later C# course.
    const later = { id: 'later', name: 'Stopwatch', code: [/\bStopwatch\.StartNew\(/], introducedIn: { path: 'later/01-use' } };
    const laterUse = '```csharp\nvar watch = Stopwatch.StartNew();\n```';
    const used = { ...unityOrdered, unity: unityOrdered.unity.map((page) =>
      (page.slug === 'unity/basics/01-use' ? lesson(page.slug, laterUse) : page)) };
    const pro = { slug: 'pro', title: 'Pro', goal: 'g', requires: 'cs', steps: [{ path: 'later' }] };
    const check = (list) => checkTiers({ list, columns: unityColumns, ordered: used,
      registry: [...unityRegistry, later], allowlist: {}, unityBase: 'cs' });
    const findings = (report) => report.findings.map(({ tier, page, concept, status }) => [tier, page, concept, status]);
    const expected = [['u1', 'unity/basics/01-use', 'later', 'outside-required']];
    assert.deepEqual(findings(check([cs, pro, first, second])), expected);
    // Pointing the Unity course at a later C# course does not teach it, and is itself an error.
    const moved = check([cs, pro, { ...first, requires: 'pro' }, second]);
    assert.deepEqual(findings(moved), expected);
    assert.deepEqual(moved.errors, [
      'u1 の requires をたどった先の C# のコースは cs だけです: pro、cs',
      'u2 の requires をたどった先の C# のコースは cs だけです: pro、cs',
    ]);
    // A Unity course that leans on no C# course is an error too, and nothing counts as taught.
    const none = check([cs, { ...first, requires: undefined }, second]);
    assert.match(none.errors.join('\n'), /u1 の requires をたどった先の C# のコースは cs だけです: なし/);
    assert.ok(findings(none).some(([, page, concept]) => page === 'unity/basics/01-use' && concept === 'later'));
    // The real data names C# Associate.
    assert.equal(unityCsharpBase, 'associate');
    assert.match(checkTiers({ list: [cs, first, second], columns: unityColumns, ordered: unityOrdered,
      registry: unityRegistry, allowlist: {} }).errors.join('\n'), /前提にする C# のコースが見つかりません: associate/);
  });

  test('removing every Unity course does not switch the Unity checks off (finding 3)', () => {
    const report = run([cs]);
    assert.deepEqual(report.errors, ['Unity の読む順に 3 回ありますが、Unity 版のコース(family: \'unity\')がありません。']);
    assert.equal(report.unity.matches, false);
    // With no Unity lessons and no Unity courses, there is nothing to check.
    assert.equal(checkTiers({ list: [cs], columns, ordered, registry }).unity, undefined);
  });
});

test('`family` may be left out, but a written family must be csharp or unity (finding 4)', () => {
  const base = { slug: 'x', title: 'X', goal: 'g', steps: [{ path: 'basics' }] };
  assert.deepEqual(validateTiers([base], columns), []);
  assert.deepEqual(validateTiers([{ ...base, family: 'csharp' }], columns), []);
  for (const family of [null, undefined, '', 'Unity']) {
    assert.deepEqual(validateTiers([{ ...base, family }], columns), [`x の family は csharp か unity です: ${family}`], String(family));
  }
});

test('the report shows the counts, the data problems and the findings', () => {
  const list = [{ slug: 'one', title: 'ひとつめ', goal: 'g', steps: [{ path: 'basics' }, { path: 'nowhere' }] }];
  const report = checkTiers({ list, columns, ordered, registry, minutes: new Map([['basics/01-use', 20]]) });
  const text = renderTierReport(report);
  assert.match(text, /## ひとつめ\(2 回・20 分\)/);
  assert.match(text, /one \/ nowhere: 回が見つかりません/);
  assert.match(text, /先取り\(1 件\)/);
});

test('entries are chosen and named the way the site publishes them', () => {
  assert.equal(isDocsEntry('practice/03-kakeibo.mdx'), true);
  assert.equal(isDocsEntry('practice/index.md'), true);
  // Starlight never publishes a file whose name starts with `_`.
  assert.equal(isDocsEntry('practice/_03-kakeibo.mdx'), false);
  assert.equal(isDocsEntry('.drafts/01-a.mdx'), false);
  assert.equal(isDocsEntry('practice/notes.txt'), false);
  assert.equal(docsEntryId('practice/03-kakeibo.mdx', {}), 'practice/03-kakeibo');
  assert.equal(docsEntryId('practice/index.mdx', {}), 'practice');
  assert.equal(docsEntryId('Practice/03 Kakeibo.md', {}), 'practice/03-kakeibo');
  assert.equal(docsEntryId('practice/03-kakeibo.mdx', { slug: 'elsewhere/03' }), 'elsewhere/03');
});

test('a file starting with _ is not counted as a lesson', () => {
  const projectRoot = mkdtempSync(join(tmpdir(), 'check-tiers-'));
  try {
    const page = (file, extra = '') => {
      const absolute = join(projectRoot, 'src/content/docs', file);
      mkdirSync(dirname(absolute), { recursive: true });
      writeFileSync(absolute, `---\ntitle: 例\n${extra}module:\n  minutes: 10\n---\n`);
    };
    page('practice/index.mdx');
    page('practice/01-janken.mdx');
    page('practice/_03-kakeibo.mdx');
    page('practice/04-draft.mdx', 'draft: true\n');
    const entries = loadEntries(projectRoot);
    assert.deepEqual(entries.map(({ id }) => id).sort(), ['practice', 'practice/01-janken']);
    const list = [{ slug: 'one', title: '1', goal: 'g', steps: [{ path: 'practice' }] }];
    assert.deepEqual(tierPages(list[0], buildProgressColumns(entries, ({ id }) => id)).map(({ id }) => id),
      ['practice/01-janken']);
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('the real courses exist, do not overlap and keep the counts of Issue #128', () => {
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  assert.deepEqual(validateTiers(tiers, real), []);
  assert.deepEqual(tiers.map((tier) => [tier.slug, tierFamily(tier), tierPages(tier, real).length]), [
    ['associate', 'csharp', 44], ['professional', 'csharp', 42], ['expert', 'csharp', 25],
    ['unity-associate', 'unity', 30], ['unity-professional', 'unity', 36], ['unity-expert', 'unity', 84],
  ]);
  assert.deepEqual(tiers.map(({ requires }) => requires),
    [undefined, 'associate', 'professional', 'associate', 'unity-associate', 'unity-professional']);
});

test('the six real courses (C# and Unity) never put one page in two courses', () => {
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  assert.equal(tiers.length, 6);
  const owners = new Map();
  for (const tier of tiers) {
    for (const { id } of tierPages(tier, real)) {
      assert.equal(owners.get(id), undefined, `${id} は ${owners.get(id)} と ${tier.slug} の両方にあります`);
      owners.set(id, tier.slug);
    }
  }
  assert.equal(owners.size, 44 + 42 + 25 + 30 + 36 + 84);
});

test('the real C# courses never require a Unity course, and every Unity course leans on C# Associate', () => {
  const bySlug = new Map(tiers.map((tier) => [tier.slug, tier]));
  for (const tier of tiers.filter((item) => tierFamily(item) === 'csharp')) {
    if (tier.requires !== undefined) assert.equal(tierFamily(bySlug.get(tier.requires)), 'csharp', tier.slug);
  }
  for (const tier of tiers.filter((item) => tierFamily(item) === 'unity')) {
    assert.deepEqual(requiredOutsideFamily(tier, tiers).map(({ slug }) => slug), ['associate'], tier.slug);
  }
});

test('each of the 15 real Unity series is in exactly one Unity step, whole', () => {
  const entries = loadEntries();
  const real = buildProgressColumns(entries, ({ id }) => id);
  const series = entries.map(({ id }) => id).filter((id) => /^unity\/[^/]+$/.test(id)).sort();
  assert.equal(series.length, 15);
  const steps = tiers.filter((tier) => tierFamily(tier) === 'unity').flatMap((tier) => tier.steps);
  assert.ok(steps.every((step) => 'path' in step), 'Unity の段はシリーズまるごと');
  for (const id of series) {
    assert.equal(steps.filter((step) => 'path' in step && step.path === id).length, 1, id);
  }
  assert.deepEqual(steps.map((step) => ('path' in step ? step.path : '')).sort(), series);
  // Every lesson of every series is counted, so no part of a series is left out of the courses.
  assert.equal(steps.reduce((sum, step) => sum + tierPages({ slug: 's', title: 's', goal: 'g', steps: [step] }, real).length, 0),
    real.unity.length);
});

test('the Unity allowlist names real C# concepts that C# Associate does not teach, each with a reason', () => {
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  const associate = new Set(tierPages(tiers[0], real).map(({ id }) => id));
  assert.deepEqual(Object.keys(unityCsharpAllowlist).sort(), [
    'bit-converter', 'date-and-time-types', 'dispose-pattern', 'preprocessor-if',
    'readonly-span', 'span', 'stackalloc', 'struct-layout',
  ]);
  for (const [id, reason] of Object.entries(unityCsharpAllowlist)) {
    const concept = concepts.find((item) => item.id === id);
    assert.ok(concept, id);
    assert.ok(concept.introducedIn.path?.startsWith('advanced/'), `${id} は advanced で学ぶ`);
    assert.equal(concept.introducedIn.unity, undefined, id);
    assert.ok(!Object.values(concept.introducedIn).some((page) => associate.has(page)), `${id} は C# アソシエイトで学ばない`);
    assert.ok(reason.trim(), id);
  }
});

test('the real courses link associate to professional to expert', () => {
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  assert.equal(tierNextStep('practice/03-kakeibo', real)?.next?.tier.slug, 'professional');
  assert.equal(tierNextStep('design-lab/08-project', real)?.next?.tier.slug, 'expert');
  assert.deepEqual(tierNextStep('course/week7', real)?.next?.step, { path: 'advanced' });
  assert.equal(tierNextStep('missing-semester/12-beyond-code', real)?.next, undefined);
  // An id the site does not have, and a path overview, belong to no course.
  assert.equal(tierNextStep('practice/99-not-real', real), undefined);
  assert.equal(tierNextStep('practice', real), undefined);
  assert.equal(tierNextStep('course/week0/umbrella-tag', real), undefined);
});

test('docs/CURRICULUM.md shows the same courses, counts and steps as the data', () => {
  const doc = readFileSync(new URL('../docs/CURRICULUM.md', import.meta.url), 'utf8');
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  for (const tier of tiers) {
    const start = doc.indexOf(`### ${tier.title}(${tierPages(tier, real).length} 回`);
    assert.ok(start >= 0, tier.title);
    const end = doc.indexOf('\n### ', start + 1);
    const rows = doc.slice(start, end < 0 ? undefined : end).split('\n').filter((line) => /^\| \d+ \|/.test(line));
    assert.equal(rows.length, tier.steps.length, tier.title);
    const steps = tierSteps(tier, real);
    tier.steps.forEach((step, index) => {
      // The ids in the `中身` cell, in the order they appear, must be the step's ids.
      const [, number, contents, count] = rows[index].split('|').map((cell) => cell.trim());
      assert.equal(number, String(index + 1), tier.title);
      const names = [...contents.matchAll(/`([^`]+)`/g)].map(([, name]) => name);
      assert.deepEqual(names, 'path' in step ? [step.path] : step.pages, `${tier.title} ${index + 1}`);
      assert.equal(Number(count), steps[index].pages.length, `${tier.title} ${index + 1} の回`);
    });
  }
});

test('lessons are read under the id Astro gives the same file, so a slug in frontmatter cannot hide a page', () => {
  const ordered = { paths: [
    { slug: 'oop/01-a', file: 'src/content/docs/oop/01-a.mdx' },
    { slug: 'oop/02-b', file: 'src/content/docs/oop/02-b.mdx' },
    { slug: 'oop/_03-c', file: 'src/content/docs/oop/_03-c.mdx' },
  ] };
  const entries = [
    { id: 'oop/02-b', filePath: 'oop/01-a.mdx' },
    { id: 'oop/01-a', filePath: 'oop/02-b.mdx' },
  ];
  assert.deepEqual(keyLessonsByEntry(ordered, entries).paths.map(({ slug, file }) => [slug, file]), [
    ['oop/02-b', 'src/content/docs/oop/01-a.mdx'],
    ['oop/01-a', 'src/content/docs/oop/02-b.mdx'],
  ]);
});

test('a folder whose name ends in .md is not read as a page', () => {
  const projectRoot = mkdtempSync(join(tmpdir(), 'check-tiers-'));
  try {
    const absolute = join(projectRoot, 'src/content/docs/oop/12-assets.md');
    mkdirSync(absolute, { recursive: true });
    writeFileSync(join(projectRoot, 'src/content/docs/oop/01-a.mdx'), '---\ntitle: 例\n---\n');
    assert.deepEqual(loadEntries(projectRoot).map(({ id }) => id), ['oop/01-a']);
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('the pages that teach a concept are named by the same Astro ids, so a slug cannot hide an early use', () => {
  const ordered = { paths: [
    { slug: 'advanced/01-span', file: 'src/content/docs/advanced/01-span.mdx' },
    { slug: 'advanced/02-use', file: 'src/content/docs/advanced/02-use.mdx' },
  ] };
  const entries = [
    { id: 'advanced/02-use', filePath: 'advanced/01-span.mdx' },
    { id: 'advanced/01-span', filePath: 'advanced/02-use.mdx' },
  ];
  const map = lessonIdMap(ordered, entries);
  const [concept] = rekeyConcepts([{ name: 'stackalloc', introducedIn: { paths: 'advanced/01-span' }, preview: ['advanced/02-use'] }], map);
  assert.deepEqual(concept.introducedIn, { paths: 'advanced/02-use' });
  assert.deepEqual(concept.preview, ['advanced/01-span']);
  const positions = new Map([['advanced/01-span', 0], ['advanced/02-use', 1]]);
  assert.deepEqual(tierConceptStatus({ introducedIn: concept.introducedIn }, 'advanced/01-span', 0, positions),
    { status: 'early', target: 'advanced/02-use' });
});

test('each Unity entrance points to where the C# from outside the Associate course is taught', () => {
  const { allowed } = checkRealTiers().unity;
  assert.equal(allowed.length, Object.keys(unityCsharpAllowlist).length);
  for (const tier of tiers.filter((item) => tierFamily(item) === 'unity')) {
    const entrance = readFileSync(new URL(`../src/content/docs/${tier.slug}.mdx`, import.meta.url), 'utf8');
    const used = allowed.filter(({ tiers: where }) => where.includes(tier.slug));
    assert.ok(used.length > 0, tier.slug);
    for (const { concept } of used) {
      const { path } = concepts.find(({ id }) => id === concept).introducedIn;
      assert.ok(entrance.includes(`](/${path}/`), `${tier.slug}: ${concept} の先に読むページ /${path}/ がありません`);
    }
  }
});
