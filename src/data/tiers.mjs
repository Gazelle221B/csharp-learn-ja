/**
 * C# の3つのコース。既存の学習パスを順に並べただけで、教材は足しません。
 * 表の正本は docs/CURRICULUM.md の「3つのコース」。設計は Issue #128。
 *
 * - `{ path }` の段は、ページ id の頭の部分(例: `oop`、`unity/basics`)。
 *   回の一覧は buildProgressColumns の結果から取るので、ここには書きません。
 * - `{ title, pages }` の段は、入門コースから借りる講義など、ページ id をそのまま並べます。
 * - `family` を書かないコースは C# の系統です(Unity 版は別の PR で `family: 'unity'` を足します)。
 * - `requires` は案内に使うだけで、鍵は掛けません。
 *
 * @typedef {{ path: string } | { title: string, pages: string[] }} TierStep
 * @typedef {{
 *   slug: string, title: string, goal: string, requires?: string, family?: string, steps: TierStep[]
 * }} Tier
 */

/** @type {Tier[]} */
export const tiers = [
  {
    slug: 'associate',
    title: 'アソシエイトコース',
    goal: 'C# の文法をひととおり使い、じゃんけんや家計簿のような小さなアプリを一人で作れる。',
    steps: [
      { path: 'get-started' },
      { path: 'control-flow' },
      { path: 'oop' },
      { path: 'types' },
      { path: 'functional-and-linq' },
      { path: 'async-and-resources' },
      { title: '道具の回', pages: ['course/week4', 'course/week6'] },
      { path: 'practice' },
    ],
  },
  {
    slug: 'professional',
    title: 'プロフェッショナルコース',
    goal: '探し方と手数を比べて選び、記録をデータベースに残し、通信の失敗に備え、要望をテストできる約束に直して設計できる。',
    requires: 'associate',
    steps: [
      { path: 'algorithms' },
      { path: 'systems' },
      { path: 'database' },
      { path: 'web-apps' },
      { path: 'design-lab' },
    ],
  },
  {
    slug: 'expert',
    title: 'エキスパートコース',
    goal: '手元の開発環境で C# の深い機能を仕組みから説明し、シェル・デバッグ・Git の道具で仕事を進められる。',
    requires: 'professional',
    steps: [
      { title: '準備: 正規表現', pages: ['course/week7'] },
      { path: 'advanced' },
      { path: 'missing-semester' },
    ],
  },
];
