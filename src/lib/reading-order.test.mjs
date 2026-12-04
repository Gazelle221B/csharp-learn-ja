import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import { getKnowledgeMap, getPageLocations } from '../data/knowledge-map.mjs';
import { loadLessons } from '../../tools/check-concepts.mjs';
import { buildProgressColumns, readingOrder, readingTracks } from './reading-order.mjs';
import { columnEntries } from './progress-model.mjs';

const docs = fileURLToPath(new URL('../content/docs/', import.meta.url));
const entries = readdirSync(docs, { recursive: true }).filter((file) => /\.(?:mdx|md)$/.test(file)).map((file) => {
  const { frontmatter: data, content: body } = parseFrontmatter(readFileSync(join(docs, file), 'utf8'));
  const filePath = file.split(sep).join('/');
  const id = data.slug ?? filePath.replace(/\.(?:mdx|md)$/, '').replace(/\/index$/, '');
  return { id, filePath, data, body };
});
const knownIds = new Set(entries.map((entry) => entry.id));
const map = getKnowledgeMap();
const nodes = map.flatMap((region) => region.nodes);

test('knowledge map has unique regions and places with labels, terms and one kind of destination', () => {
  const idPattern = /^[a-z][a-z\d-]+$/;
  assert.equal(new Set(map.map((region) => region.id)).size, map.length);
  assert.equal(new Set(nodes.map((node) => node.id)).size, nodes.length);
  for (const region of map) {
    assert.match(region.id, idPattern);
    assert.ok(region.label.trim());
    assert.ok(region.nodes.length);
  }
  for (const { id, label, term, url, pages } of nodes) {
    assert.match(id, idPattern);
    assert.ok(label.trim() && term.trim());
    assert.ok(Array.isArray(pages));
    assert.equal(new Set(pages).size, pages.length, id);
    if (url) {
      const link = new URL(url);
      assert.equal(link.protocol, 'https:');
      assert.ok(['learn.microsoft.com', 'docs.unity.com'].includes(link.hostname), url);
      assert.equal(pages.length, 0);
    } else {
      assert.ok(pages.length, id);
    }
  }
});

test('every id in the knowledge map points to an existing docs page', () => {
  for (const { pages } of nodes) {
    for (const id of pages) assert.ok(knownIds.has(id), id);
  }
});

test('every published progress page has at least one map location', () => {
  const columns = buildProgressColumns(entries.filter(({ data }) => !data.draft), ({ id }) => id);
  for (const [column, pages] of columnEntries(columns)) {
    assert.ok(pages.length, column);
    for (const { id } of pages) assert.ok(getPageLocations(id).length, id);
  }
});

test('reading order handles sidebar order, natural order, and folders without an index', () => {
  const item = (id, order, extraData = {}) => ({
    id, data: { sidebar: { order }, ...extraData },
  });
  const desired = [
    item('get-started'),
    item('get-started/chapter2', 1),
    item('get-started/chapter2/lesson10', 1, { module: {} }),
    item('get-started/chapter2/lesson2', 2, { module: {} }),
    item('get-started/chapter10/deeper/lesson2', undefined, { module: {} }),
    item('get-started/chapter10/deeper/lesson10', undefined, { module: {} }),
    item('course'),
    item('course/week0', 0, { module: {} }),
    item('course/week0/problem', 1, { problem: { week: 0 } }),
    item('control-flow/lesson', undefined, { module: {} }),
    { ...item('unity/basics', undefined, { module: {} }), filePath: 'unity/basics/index.mdx' },
    item('unity/basics/lesson', undefined, { module: {} }),
  ];
  const unordered = [...desired].reverse();
  assert.deepEqual(readingOrder(unordered), desired);
  assert.deepEqual(buildProgressColumns(unordered, () => 'problem-key'), {
    paths: [...desired.slice(2, 6), desired[9]].map(({ id }) => ({ id })),
    course: [{ id: 'course/week0' }, { id: 'course/week0/problem', key: 'problem-key' }],
    unity: [{ id: 'unity/basics/lesson' }],
  });
});

test('concept checker and content entries match the published reading order in all three tracks', () => {
  const tracks = readingTracks(entries);
  const checked = loadLessons();
  const official = readFileSync(new URL('../../docs/CONCEPTS.md', import.meta.url), 'utf8');
  const sections = official.split(/^## /m).slice(1);
  for (const [index, track] of Object.keys(tracks).entries()) {
    const documented = [...sections[index].matchAll(/\]\(\.\.\/src\/content\/docs\/([^)]*)\.mdx?\)/g)]
      .map(([, file]) => file.replace(/\/index$/, ''));
    assert.deepEqual(checked[track].map(({ slug }) => slug), documented, track);
    assert.deepEqual(tracks[track].map(({ id }) => id), documented, track);
  }
});
