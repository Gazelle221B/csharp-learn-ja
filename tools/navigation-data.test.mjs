import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { conceptRecaps } from '../src/data/concept-recaps.mjs';
import { concepts } from '../src/data/concepts.mjs';
import { loadLessons } from './check-concepts.mjs';
import { buildNavigationData, priorConceptNames, teachingTargets } from './navigation-data.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const lessons = loadLessons(root);
const { regions, byPage } = buildNavigationData(root);

test('recaps have real concept IDs, short text, and valid headings in their teaching tracks', () => {
  const targets = teachingTargets(lessons);
  for (const [id, { recap, heading }] of Object.entries(conceptRecaps)) {
    assert.ok(recap.length > 0 && [...recap].length <= 70, id);
    for (const track of Object.keys(heading ?? {})) {
      assert.ok(targets.get(id).find((target) => target.track === track)?.anchor, id);
    }
  }
  const id = concepts[0].id;
  assert.throws(() => teachingTargets(lessons, concepts, { 'no-such-concept': { recap: '仮の文。' } }), /概念 ID/);
  assert.throws(() => teachingTargets(lessons, concepts, { [id]: { recap: 'あ'.repeat(71) } }), /形式が不正/);
  assert.throws(() => teachingTargets(lessons, concepts, { [id]: { recap: '仮の文。', heading: { path: '存在しない見出し' } } }), /見出しが見つかりません/);
});

test('teaching headings use GitHub slugs, including a conflict with an earlier heading', () => {
  const result = teachingTargets({ path: [{ slug: 'get-started/example', title: '例', headings: ['C#?', 'C#!'] }] },
    [{ id: 'example', introducedIn: { path: 'get-started/example' } }],
    { example: { recap: '仮の文。', heading: { path: 'C#!' } } });
  assert.equal(result.get('example')[0].anchor, 'c-1');
});

test('every peek option matches a distinct real inline code spelling', () => {
  const inline = new Set(Object.values(lessons).flat()
    .flatMap(({ code }) => code.filter(({ kind }) => kind === 'inline').map(({ text }) => text)));
  for (const { id, peek } of concepts) {
    assert.ok(Array.isArray(peek), id);
    assert.equal(new Set(peek).size, peek.length, id);
    for (const spelling of peek) {
      assert.ok(inline.has(spelling), `${id} ${spelling}`);
      assert.ok(spelling.length > 1, `${id} ${spelling}`);
    }
  }
});

test('prior scope and stumble exclude the current and future pages and accept the C# path in Unity', () => {
  const firstPage = byPage.get('get-started');
  assert.deepEqual(firstPage, { prior: [], stumble: [] });
  const course = byPage.get('course/week1').prior;
  assert.ok(course.length && course.every(({ target }) => target.track === 'course' && target.slug === 'course/week0'));
  const unity = byPage.get('unity').prior;
  assert.ok(unity.some(({ concept }) => concept.id === 'arrays'));
  assert.ok(unity.every(({ target }) => target.track === 'path'));
  const variables = byPage.get('get-started/04-variables-and-types');
  assert.ok(variables.stumble.some(({ concept }) => concept.id === 'console-write-line'));
  assert.ok(!variables.prior.some(({ concept }) => concept.id === 'variables' || concept.id === 'arrays'));
  for (const { prior, stumble } of byPage.values()) {
    assert.ok(stumble.length <= 8);
    assert.deepEqual(stumble.map((item) => prior.indexOf(item)), stumble.map((item) => prior.indexOf(item)).sort((a, b) => a - b));
  }
});

test('the glossary includes every concept once, and AI drops the oldest names at its limit', () => {
  assert.deepEqual(regions.flatMap(({ entries }) => entries.map(({ concept }) => concept.id)).sort(),
    concepts.map(({ id }) => id).sort());
  const prior = ['古いもの', '変数', '配列'].map((name) => ({ concept: { name } }));
  assert.deepEqual(priorConceptNames(prior, 5), ['変数', '配列']);
  assert.deepEqual(priorConceptNames(prior, 0), []);
  const unity = byPage.get('unity/basics/07-organic-variety').prior;
  assert.ok(priorConceptNames(unity).join('\n').length <= 2000);
  assert.ok(priorConceptNames(unity).includes(unity.at(-1).concept.name));
});
