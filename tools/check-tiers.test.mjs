import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { tierNextStep, tierPages, tierSteps, validateTiers } from '../src/lib/tier-model.mjs';
import { parseLesson } from './concept-sources.mjs';
import { checkTiers, docsEntryId, isDocsEntry, keyLessonsByEntry, lessonIdMap, loadEntries, rekeyConcepts, renderTierReport, tierConceptStatus } from './check-tiers.mjs';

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
  assert.deepEqual(checkTiers({ list, columns, ordered, registry }).findings
    .map(({ tier, status }) => [tier, status]), [['u', 'missing-track']]);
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
  assert.deepEqual(tiers.map((tier) => [tier.slug, tierPages(tier, real).length]), [
    ['associate', 44], ['professional', 42], ['expert', 25],
  ]);
  assert.deepEqual(tiers.map(({ requires }) => requires), [undefined, 'associate', 'professional']);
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
