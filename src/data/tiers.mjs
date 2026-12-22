/**
 * C# の3つのコースと、Unity 版の3つのコース(任意)。既存の学習パスとシリーズを順に並べただけで、
 * 教材は足しません。表の正本は docs/CURRICULUM.md の「3つのコース」と「Unity 版の3つのコース(任意)」。
 * 設計は Issue #128。
 *
 * - `{ path }` の段は、ページ id の頭の部分(例: `oop`、`unity/basics`)。
 *   回の一覧は buildProgressColumns の結果から取るので、ここには書きません。
 * - `{ title, pages }` の段は、入門コースから借りる講義など、ページ id をそのまま並べます。
 * - `family` を書かないコースは C# の系統です。Unity 版は `family: 'unity'` を書きます。
 *   トップの3枚のカードは C# の系統だけを出し、Unity 版はその下の帯とサイドバーの小グループに出します。
 *   「ここまでの整理」の1行は、同じ系統の次の段か次のコースを指します。
 * - `requires` は案内に使うだけで、鍵は掛けません。Unity 版は3段とも C# アソシエイトが前提で、
 *   Unity アソシエイトが `associate` を、その先の段が1つ前の Unity の段を指します。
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
  {
    slug: 'unity-associate',
    title: 'Unity アソシエイトコース',
    goal: '物を置いてスクリプトで動かし、球を操作し、作った物を保存して場面を切り替えられる。',
    family: 'unity',
    requires: 'associate',
    steps: [
      { path: 'unity/basics' },
      { path: 'unity/movement' },
      { path: 'unity/object-management' },
    ],
  },
  {
    slug: 'unity-professional',
    title: 'Unity プロフェッショナルコース',
    goal: '形と模様をコードで作り、遊べる小さなゲームを1本ずつ仕上げられる。',
    family: 'unity',
    requires: 'unity-associate',
    steps: [
      { path: 'unity/procedural-meshes' },
      { path: 'unity/pseudorandom-noise' },
      { path: 'unity/pseudorandom-surfaces' },
      { path: 'unity/prototypes' },
      { path: 'unity/tower-defense' },
    ],
  },
  {
    slug: 'unity-expert',
    title: 'Unity エキスパートコース',
    goal: '画面を描く手順を自分のコードで組み、六角形の地図のゲームを最後まで育てられる。',
    family: 'unity',
    requires: 'unity-professional',
    steps: [
      { path: 'unity/flow' },
      { path: 'unity/custom-srp' },
      { path: 'unity/hex-map' },
      { path: 'unity/mesh-basics' },
      { path: 'unity/marching-squares' },
      { path: 'unity/rendering' },
      { path: 'unity/advanced-rendering' },
    ],
  },
];
