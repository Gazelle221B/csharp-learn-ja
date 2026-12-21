import { tiers as defaultTiers } from '../data/tiers.mjs';
import { tierFamily } from './tier-model.mjs';

/** @typedef {import('../data/tiers.mjs').Tier} Tier */

/** What each course is about, in a few everyday words for the roadmap boxes. */
export const tierRoadmapNotes = {
  associate: '文法で小さなアプリを作る',
  professional: '手数・記録・通信・設計',
  expert: '深い機能と開発の道具',
};

/**
 * The boxes and arrows of the three courses, with the current one marked by color and words.
 * @param {string} current @param {Tier[]} [list]
 */
export function tierRoadmap(current, list = defaultTiers) {
  const tier = list.find(({ slug }) => slug === current);
  if (!tier) throw new Error(`コースが見つかりません: ${current}`);
  const family = list.filter((item) => tierFamily(item) === tierFamily(tier));
  return {
    summary: `${family.map(({ title }) => title).join('、')}の順に進みます。このページは${tier.title}です。`,
    rows: family.map(({ slug, title }) => {
      const note = tierRoadmapNotes[/** @type {keyof typeof tierRoadmapNotes} */ (slug)] ?? '';
      const here = slug === current;
      return [{
        id: slug,
        label: here ? `📍 ${title}` : title,
        detail: here ? `いまここ・${note}` : note,
        tone: here ? 'accent' : 'neutral',
      }];
    }),
    edges: family.slice(1).map(({ slug }, index) => [family[index].slug, slug]),
  };
}
