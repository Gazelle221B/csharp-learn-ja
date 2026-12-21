import { tiers as defaultTiers } from '../data/tiers.mjs';
import { tierFamily } from './tier-model.mjs';

/** @typedef {import('../data/tiers.mjs').Tier} Tier */
/** @typedef {{ id: string, label: string, detail?: string, tone?: 'accent' | 'neutral', spacer?: boolean }} RoadmapNode */

/** What each course is about, in a few everyday words for the roadmap boxes. */
export const tierRoadmapNotes = {
  associate: '文法で小さなアプリを作る',
  professional: '手数・記録・通信・設計',
  expert: '深い機能と開発の道具',
  'unity-associate': '置く・動かす・保存する',
  'unity-professional': '形と模様・小さなゲーム',
  'unity-expert': '描く手順・六角形の地図',
};

/** @param {Tier} tier @param {string} current @param {string} [note] @returns {RoadmapNode} */
function box({ slug, title }, current, note = tierRoadmapNotes[/** @type {keyof typeof tierRoadmapNotes} */ (slug)] ?? '') {
  const here = slug === current;
  return {
    id: slug,
    label: here ? `📍 ${title}` : title,
    detail: here ? `いまここ・${note}` : note,
    tone: here ? 'accent' : 'neutral',
  };
}

/** An empty cell that keeps a column in its place. It draws nothing and is never read out. */
const spacer = (/** @type {number} */ row) => ({ id: `spacer-${row}`, label: '', spacer: true });

/** @param {Tier[]} family */
const chain = (family) => family.slice(1).map(({ slug }, index) => [family[index].slug, slug]);

/**
 * The boxes and arrows of the courses, with the current one marked by color and words.
 *
 * A C# course shows the three C# courses in one column. A Unity course shows two columns:
 * the C# courses on the left and the Unity courses on the right. The Unity column starts one
 * row below the C# course it needs, and an arrow leads from that course to the first Unity course.
 * @param {string} current @param {Tier[]} [list]
 */
export function tierRoadmap(current, list = defaultTiers) {
  const tier = list.find(({ slug }) => slug === current);
  if (!tier) throw new Error(`コースが見つかりません: ${current}`);
  const family = list.filter((item) => tierFamily(item) === tierFamily(tier));
  if (tierFamily(tier) === 'csharp') {
    return {
      summary: `${family.map(({ title }) => title).join('、')}の順に進みます。このページは${tier.title}です。`,
      rows: family.map((item) => [box(item, current)]),
      edges: chain(family),
    };
  }
  const csharp = list.filter((item) => tierFamily(item) === 'csharp');
  const base = csharp.findIndex(({ slug }) => slug === family[0].requires);
  if (base < 0) throw new Error(`${family[0].slug} の前提の C# のコースが見つかりません: ${family[0].requires}`);
  const count = Math.max(csharp.length, base + 1 + family.length);
  const rows = Array.from({ length: count }, (_, row) => {
    const left = csharp[row];
    const right = family[row - base - 1];
    return [
      left ? box(left, current, row === base ? 'Unity 版の前提' : undefined) : spacer(row * 2),
      right ? box(right, current) : spacer(row * 2 + 1),
    ];
  });
  return {
    summary: `左の列が C# の${csharp.length}コース、右の列が任意の Unity 版の${family.length}コースです。`
      + `Unity 版は${csharp[base].title}を終えてから、`
      + `${family.map(({ title }) => title).join('、')}の順に進みます。このページは${tier.title}です。`,
    rows,
    edges: [...chain(csharp), [csharp[base].slug, family[0].slug], ...chain(family)],
  };
}
