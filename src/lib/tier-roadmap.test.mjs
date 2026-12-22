import assert from 'node:assert/strict';
import test from 'node:test';
import { tiers } from '../data/tiers.mjs';
import { tierFamily } from './tier-model.mjs';
import { tierRoadmap, tierRoadmapNotes } from './tier-roadmap.mjs';

const csharpTiers = tiers.filter((tier) => tierFamily(tier) === 'csharp');
const unityTiers = tiers.filter((tier) => tierFamily(tier) === 'unity');

test('道のりの図は3コースを順に矢印でつなぎ、今いるコースだけを色と言葉で示す', () => {
  for (const { slug, title } of csharpTiers) {
    const { summary, rows, edges } = tierRoadmap(slug);
    assert.deepEqual(rows.map(([node]) => node.id), ['associate', 'professional', 'expert']);
    assert.deepEqual(edges, [['associate', 'professional'], ['professional', 'expert']]);
    const marked = rows.flat().filter(({ tone }) => tone === 'accent');
    assert.deepEqual(marked.map(({ id }) => id), [slug]);
    assert.match(marked[0].detail, /^いまここ・/);
    assert.match(marked[0].label, new RegExp(title));
    assert.match(summary, new RegExp(`このページは${title}です。$`));
  }
});

test('道のりの図の説明は、どのコースにも1つずつある', () => {
  assert.deepEqual(Object.keys(tierRoadmapNotes), tiers.map(({ slug }) => slug));
  assert.throws(() => tierRoadmap('missing'), /コースが見つかりません/);
});

test('C# のコースの図には、Unity 版を混ぜない', () => {
  for (const { slug } of csharpTiers) {
    assert.ok(tierRoadmap(slug).rows.every((row) => row.length === 1), slug);
  }
});

test('Unity 版の図は C# と Unity の2列で、Unity の列は C# アソシエイトの次の行から始まる', () => {
  for (const { slug, title } of unityTiers) {
    const { summary, rows, edges } = tierRoadmap(slug);
    assert.ok(rows.every((row) => row.length === 2), slug);
    // Read down each column, leaving out the empty cells.
    const column = (/** @type {number} */ index) => rows.map((row) => row[index]).filter((node) => !node.spacer).map(({ id }) => id);
    assert.deepEqual(column(0), ['associate', 'professional', 'expert']);
    assert.deepEqual(column(1), ['unity-associate', 'unity-professional', 'unity-expert']);
    assert.equal(rows.findIndex((row) => row[1].id === 'unity-associate'), 1);
    assert.deepEqual(edges, [
      ['associate', 'professional'], ['professional', 'expert'], ['associate', 'unity-associate'],
      ['unity-associate', 'unity-professional'], ['unity-professional', 'unity-expert'],
    ]);
    // Every arrow joins two drawn boxes on neighbouring rows, so the diagram can draw it.
    const row = new Map(rows.flatMap((cells, index) => cells.filter((node) => !node.spacer).map(({ id }) => [id, index])));
    for (const [from, to] of edges) assert.equal(/** @type {number} */ (row.get(to)) - /** @type {number} */ (row.get(from)), 1, `${from} → ${to}`);
    const marked = rows.flat().filter(({ tone }) => tone === 'accent');
    assert.deepEqual(marked.map(({ id }) => id), [slug]);
    assert.match(marked[0].label, new RegExp(title));
    assert.equal(rows[0][0].detail, 'Unity 版の前提');
    assert.ok(rows.flat().filter((node) => node.spacer).every(({ label }) => label === ''));
    assert.match(summary, /^左の列が C# の3コース、右の列が任意の Unity 版の3コースです。/);
    assert.match(summary, new RegExp(`このページは${title}です。$`));
  }
});
