import assert from 'node:assert/strict';
import test from 'node:test';
import { tiers } from '../data/tiers.mjs';
import { tierRoadmap, tierRoadmapNotes } from './tier-roadmap.mjs';

test('道のりの図は3コースを順に矢印でつなぎ、今いるコースだけを色と言葉で示す', () => {
  for (const { slug, title } of tiers) {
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

test('別の系統のコースは道のりの図に混ぜない', () => {
  const list = [...tiers, { slug: 'unity-associate', title: 'Unity アソシエイトコース', goal: '…', family: 'unity', steps: [] }];
  assert.equal(tierRoadmap('associate', list).rows.length, 3);
  assert.deepEqual(tierRoadmap('unity-associate', list).rows.map(([node]) => node.id), ['unity-associate']);
});
