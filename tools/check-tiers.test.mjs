import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { tiers } from '../src/data/tiers.mjs';
import { buildProgressColumns } from '../src/lib/reading-order.mjs';
import { tierPages, validateTiers } from '../src/lib/tier-model.mjs';
import { parseLesson } from './concept-sources.mjs';
import { checkTiers, loadEntries, renderTierReport, tierConceptStatus } from './check-tiers.mjs';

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

test('the real courses exist, do not overlap and keep the counts of Issue #128', () => {
  const real = buildProgressColumns(loadEntries(), ({ id }) => id);
  assert.deepEqual(validateTiers(tiers, real), []);
  assert.deepEqual(tiers.map((tier) => [tier.slug, tierPages(tier, real).length]), [
    ['associate', 44], ['professional', 42], ['expert', 25],
  ]);
  assert.deepEqual(tiers.map(({ requires }) => requires), [undefined, 'associate', 'professional']);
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
    tier.steps.forEach((step, index) => {
      const names = 'path' in step ? [step.path] : step.pages;
      for (const name of names) assert.ok(rows[index].includes('`' + name + '`'), `${tier.title} ${index + 1}: ${name}`);
    });
  }
});
