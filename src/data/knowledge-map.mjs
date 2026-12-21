import { workshops } from './workshops.mjs';

/**
 * A place can contain both a learning-path lesson and course pages.
 * Page IDs use content collection IDs, without the trailing /index.
 * Completion is calculated by the caller using only its active column.
 * @typedef {{ id: string, label: string, term: string, pages: string[], url?: string }} MapNode
 * @typedef {{ id: string, label: string, nodes: MapNode[] }} MapRegion
 */

const courseProblems = [
  ['umbrella-tag', 'snack-count', 'notice-marks', 'bathhouse-cleaning'],
  ['rooftop-entry', 'plant-sign', 'craft-fee', 'book-cover'],
  ['stamp-trail', 'return-cart', 'lost-board', 'snack-votes'],
  ['plant-pots', 'lunch-shelf', 'festival-seats', 'lantern-donations'],
  ['blue-ink', 'mosaic-sheets', 'locker-ticket', 'corner-draw', 'stock-json'],
  ['badge-check', 'tea-price', 'label-check', 'locker-check', 'bag-suite'],
  ['guest-list', 'lantern-total', 'notice-copy', 'shelf-restock', 'booth-report'],
  ['stamp-code', 'shelf-card', 'notice-spaces', 'snack-note', 'departure-clock'],
  ['reading-card', 'seed-tray', 'supply-box', 'exhibit-ticket', 'picnic-plan'],
  ['snack-budget', 'loan-board', 'step-summary', 'parcel-sorting', 'book-reservations'],
];

/** @param {number} week @param {string[]} [problems] */
function course(week, problems = courseProblems[week]) {
  return [`course/week${week}`, ...problems.map((name) => `course/week${week}/${name}`)];
}

/** @type {MapRegion[]} */
export const knowledgeMap = [
  {
    id: 'foundations', label: '土台', nodes: [
      { id: 'run', label: 'プログラムを動かす', term: 'Hello World・実行の準備', pages: [
        'get-started/01-what-is-csharp', 'get-started/02-setup', 'get-started/03-hello-world', ...course(0, []),
      ] },
      { id: 'variables', label: '値をしまう', term: '変数と型', pages: [
        'get-started/04-variables-and-types', ...course(0, ['snack-count']),
      ] },
      { id: 'strings', label: '文字を扱う', term: '文字列', pages: [
        'get-started/05-strings', ...course(0, ['umbrella-tag', 'notice-marks']),
      ] },
      { id: 'operators', label: '計算と変換', term: '演算子・型変換', pages: [
        'get-started/06-operators', 'get-started/07-type-conversion', ...course(0, ['snack-count', 'bathhouse-cleaning']),
      ] },
    ],
  },
  {
    id: 'flow', label: '流れを作る', nodes: [
      { id: 'branches', label: '条件で分ける', term: 'if・switch', pages: [
        'control-flow/01-if', 'control-flow/02-switch', ...course(1),
      ] },
      { id: 'loops', label: 'くり返す', term: 'ループ', pages: ['control-flow/03-loops', ...course(2)] },
      { id: 'collections', label: 'まとめて持つ', term: '配列・コレクション', pages: [
        'control-flow/04-arrays', 'control-flow/05-collections', ...course(2, ['return-cart', 'lost-board', 'snack-votes']),
      ] },
      { id: 'methods', label: '名前を付けてまとめる', term: 'メソッド', pages: [
        'control-flow/06-methods', ...course(0, ['snack-count', 'bathhouse-cleaning']),
      ] },
      { id: 'exceptions', label: '失敗に備える', term: '例外', pages: ['control-flow/07-exceptions', ...course(3)] },
    ],
  },
  {
    id: 'tools', label: '道具と外の世界', nodes: [
      { id: 'libraries', label: '用意された道具を使う', term: '標準ライブラリ', pages: course(4) },
      { id: 'tests', label: '正しく動くか確かめる', term: 'テスト', pages: course(5) },
      { id: 'files', label: 'ファイルを読み書きする', term: 'ファイル入出力', pages: course(6) },
      { id: 'regex', label: '文字の形を調べる', term: '正規表現', pages: course(7) },
    ],
  },
  {
    id: 'design', label: '部品を設計する', nodes: [
      { id: 'classes', label: '設計図とモノ', term: 'クラス', pages: [
        'oop/01-classes', ...course(8, ['reading-card', 'seed-tray', 'exhibit-ticket']),
      ] },
      { id: 'constructors', label: '作るときの準備', term: 'コンストラクター', pages: [
        'oop/02-constructors', ...course(8, ['reading-card', 'seed-tray']),
      ] },
      { id: 'properties', label: '値を守る入り口', term: 'プロパティ', pages: [
        'oop/03-properties', ...course(8, ['reading-card', 'seed-tray']),
      ] },
      { id: 'static', label: 'みんなで共有', term: 'static', pages: ['oop/04-static', ...course(8, ['supply-box'])] },
      { id: 'inheritance', label: '引き継ぐ', term: '継承', pages: ['oop/05-inheritance', ...course(8, ['exhibit-ticket'])] },
      { id: 'polymorphism', label: '種類ごとに動きを変える', term: 'ポリモーフィズム', pages: [
        'oop/06-polymorphism', ...course(8, ['exhibit-ticket']),
      ] },
      { id: 'interfaces', label: '約束をそろえる', term: 'インターフェース', pages: ['oop/07-interfaces'] },
      { id: 'generics', label: '中身の型を後で決める', term: 'ジェネリック', pages: ['oop/08-generics'] },
      { id: 'namespaces', label: '名前の住所', term: '名前空間', pages: ['oop/09-namespaces'] },
    ],
  },
  {
    id: 'types', label: '型をもっと知る', nodes: [
      { id: 'value-reference', label: 'コピーと共有', term: '値型と参照型', pages: ['types/01-value-and-reference'] },
      { id: 'enums', label: '選択肢に名前', term: '列挙型', pages: [
        'types/02-enums', ...course(9, ['loan-board', 'book-reservations']),
      ] },
      { id: 'nullable', label: '「ない」を扱う', term: 'null 許容', pages: ['types/03-nullable'] },
      { id: 'tuples', label: 'まとめて返す', term: 'タプル', pages: ['types/04-tuples'] },
      { id: 'records', label: 'データ用の型', term: 'レコード', pages: ['types/05-records', ...course(8, ['picnic-plan'])] },
      { id: 'patterns', label: '形で分ける', term: 'パターンマッチング', pages: [
        'types/06-pattern-matching', ...course(9, ['loan-board', 'parcel-sorting']),
      ] },
      { id: 'equality', label: '等しさと演算子', term: '等値と演算子', pages: ['types/07-equality-and-operators'] },
    ],
  },
  {
    id: 'data', label: 'データを加工する', nodes: [
      { id: 'delegates', label: '処理を値として渡す', term: 'デリゲートとラムダ式', pages: [
        'functional-and-linq/01-delegates-and-lambdas', ...course(9, ['snack-budget', 'step-summary', 'book-reservations']),
      ] },
      { id: 'events', label: '知らせる仕組み', term: 'イベント', pages: ['functional-and-linq/02-events'] },
      { id: 'extensions', label: '後から機能を足す', term: '拡張メソッド', pages: ['functional-and-linq/03-extension-methods'] },
      { id: 'iterators', label: '1つずつ取り出す', term: 'イテレーター', pages: ['functional-and-linq/04-iterators'] },
      { id: 'linq', label: '一覧を絞る・並べる・集める', term: 'LINQ', pages: [
        'functional-and-linq/05-linq-basics', 'functional-and-linq/06-linq-advanced',
        ...course(9, ['snack-budget', 'step-summary', 'book-reservations']),
      ] },
    ],
  },
  {
    id: 'resources', label: '待つ・片付ける', nodes: [
      { id: 'dispose', label: '使い終わったら片付ける', term: 'using と Dispose', pages: [
        'async-and-resources/01-dispose-and-using', ...course(6, []),
      ] },
      { id: 'async', label: '待ち時間のある処理', term: 'async と await', pages: [
        'async-and-resources/02-async-await', ...course(9, ['book-reservations']),
      ] },
      { id: 'streams', label: '少しずつ届く・途中でやめる', term: '非同期ストリームとキャンセル', pages: [
        'async-and-resources/03-async-streams-and-cancellation',
      ] },
    ],
  },
  {
    id: 'practice', label: '組み合わせて作る', nodes: [
      { id: 'janken', label: '手を出して遊ぶ', term: 'じゃんけんゲーム', pages: ['practice/01-janken'] },
      { id: 'todo', label: '用事を残す', term: 'ToDo リスト', pages: ['practice/02-todo'] },
      { id: 'kakeibo', label: '出費をまとめる', term: '家計簿の集計', pages: ['practice/03-kakeibo'] },
    ],
  },
  {
    id: 'advanced', label: 'C# の動き方を深く知る', nodes: [
      { id: 'span', label: '元の一部分だけを見る', term: 'Span<T> と性能', pages: ['advanced/01-span'] },
      { id: 'reflection', label: '型の情報と目印を読む', term: 'リフレクションと属性', pages: ['advanced/02-reflection-and-attributes'] },
      { id: 'source-generators', label: '実行前にコードを用意する', term: 'ソースジェネレーター', pages: ['advanced/03-source-generators'] },
      { id: 'interop', label: 'C# の外にある処理を使う', term: 'unsafe と相互運用', pages: ['advanced/04-unsafe-and-interop'] },
      { id: 'threads', label: '同時に働く処理を調整する', term: 'スレッドと同期', pages: ['advanced/05-threads-and-sync'] },
      { id: 'standard-types', label: '変わらない一覧と日時を扱う', term: '変更できないコレクションと文字・日時', pages: ['advanced/06-immutable-text-and-time'] },
      { id: 'http-and-json', label: '外へ尋ねて返事を読む', term: 'HttpClient と JSON', pages: ['advanced/07-http-and-json'] },
      { id: 'await-parts', label: '待った後の続きを知る', term: 'await の仕組み', pages: ['advanced/08-how-await-works'] },
      { id: 'concurrency-tools', label: '同時に進む数と流れを整える', term: '並行処理の道具', pages: ['advanced/09-concurrency-tools'] },
      { id: 'expressions-dynamic', label: '式を読み、型の確かめを後回しにする', term: '式ツリーと dynamic', pages: ['advanced/10-expressions-and-dynamic'] },
      { id: 'project-structure', label: 'プロジェクトを分けてまとめる', term: 'プロジェクトの組み立て', pages: ['advanced/11-project-structure'] },
      { id: 'memory-cleanup', label: 'GC に合わせて片付けを書く', term: 'メモリの片付け', pages: ['advanced/12-memory-cleanup'] },
    ],
  },
  {
    id: 'missing-semester', label: 'シェルとコマンドラインを使う', nodes: [
      { id: 'ms-shell', label: 'シェルでファイルを動かす', term: 'cd と ls、パス、リダイレクト、パイプ', pages: ['missing-semester/01-shell'] },
      { id: 'ms-environment', label: 'プログラムの入口と出口を操る', term: '引数、標準エラー出力、環境変数、PATH、終了コード、ジョブ', pages: ['missing-semester/02-command-line-environment'] },
      { id: 'ms-wrangling', label: 'ログから数を取り出す', term: 'grep、sed、正規表現、sort と uniq、awk', pages: ['missing-semester/03-data-wrangling'] },
      { id: 'ms-devenv', label: 'C# を書く道具を整える', term: '警告、言語サーバー、.editorconfig、dotnet format', pages: ['missing-semester/04-development-environment'] },
      { id: 'ms-vim', label: 'キーだけでファイルを直す', term: 'Vim のモード、動き、操作、検索と置換', pages: ['missing-semester/05-vim'] },
      { id: 'ms-debugging', label: '原因と遅い所を探す', term: 'printf デバッグ、ログ、ブレークポイント、例外の知らせ、time、Stopwatch', pages: ['missing-semester/06-debugging-profiling'] },
      { id: 'ms-git', label: '変更を記録して、枝に分けてまとめる', term: 'add と commit、blob・tree・commit、branch と merge、衝突、clone・push・pull、.gitignore', pages: ['missing-semester/07-version-control'] },
      { id: 'ms-shipping', label: 'コードを包んで配る', term: 'dotnet pack、dotnet add package、版の番号、packages.lock.json、dotnet publish、GitHub Actions', pages: ['missing-semester/08-shipping-code'] },
      { id: 'ms-security', label: '何を守るかを見分ける', term: 'エントロピー、ハッシュ、鍵導出、AES、公開鍵、署名', pages: ['missing-semester/09-security'] },
      { id: 'ms-quality', label: '壊れたらすぐ気付く', term: 'xUnit、Theory と InlineData、カバレッジ、check.sh、pre-commit フック、CI', pages: ['missing-semester/10-code-quality'] },
      { id: 'ms-agents', label: 'AI エージェントに頼んで確かめる', term: '道具を使う繰り返し、頼みの文、AGENTS.md、git diff とテスト、権限と秘密', pages: ['missing-semester/11-agentic-coding'] },
      { id: 'ms-beyond', label: '人に伝わる文章を書く', term: 'コメントとコミットの説明、git blame、git add -p、README、Issue と小さくした再現、レビュー', pages: ['missing-semester/12-beyond-code'] },
    ],
  },
  {
    id: 'game-patterns', label: 'ゲームのコードを決まった形で直す', nodes: [
      { id: 'gp-game-loop', label: '機械の速さに左右されずに進める', term: 'ゲームループ、決まった刻み、取り戻す回数の上限', pages: ['game-patterns/01-game-loop'] },
      { id: 'gp-update-method', label: '物ごとに 1 フレーム分を進める', term: 'Update、生まれた物と消える物を後で扱う、呼ぶ順番', pages: ['game-patterns/02-update-method'] },
      { id: 'gp-double-buffer', label: '描きかけを見せずに全員を進める', term: '二重バッファー、指す先の入れ替え', pages: ['game-patterns/03-double-buffer'] },
      { id: 'gp-command', label: 'キーと動作の間に命令を挟む', term: 'コマンド、キーの付け替え、取り消しとやり直し、記録と再生', pages: ['game-patterns/04-command'] },
      { id: 'gp-state', label: '様子ごとに反応を変える', term: '状態、入るときと出るときの仕事、様子ごとの値', pages: ['game-patterns/05-state'] },
      { id: 'gp-observer', label: '1 つの出来事を何人にも知らせる', term: '観察者、event、解除の忘れ、知らせの途中の解除', pages: ['game-patterns/06-observer'] },
      { id: 'gp-event-queue', label: '出来事を積んで後で少しずつ出す', term: 'イベントキュー、同じ要求をまとめる、途中で積まれた物を次へ回す', pages: ['game-patterns/07-event-queue'] },
      { id: 'gp-component', label: '物の仕事を部品に分ける', term: 'コンポーネント、持ち主の値、知らせを送り合う', pages: ['game-patterns/08-component'] },
      { id: 'gp-type-object', label: '種類をクラスでなく値で増やす', term: '型オブジェクト、データから読む、親の種類、動きは名前で選ぶ', pages: ['game-patterns/09-type-object'] },
      { id: 'gp-prototype', label: '見本を写して新しい物を作る', term: 'プロトタイプ、中のリストまで写す、種類を指す形との違い', pages: ['game-patterns/10-prototype'] },
      { id: 'gp-subclass-sandbox', label: '基底クラスの道具だけでサブクラスを書く', term: 'サブクラス・サンドボックス、決まりを 1 か所で守る、道具を係に分ける', pages: ['game-patterns/11-subclass-sandbox'] },
      { id: 'gp-bytecode', label: '動きを命令の並びで書いて動かす', term: 'バイトコード、スタックで計算する機械、文字の命令を数に直す、見張り', pages: ['game-patterns/12-bytecode'] },
      { id: 'gp-flyweight', label: '同じ値を 1 つにして分け合う', term: 'フライウェイト、要るときに作る棚、分け合う物は読むだけ', pages: ['game-patterns/13-flyweight'] },
      { id: 'gp-object-pool', label: '作っては捨てる物を使い回す', term: 'オブジェクトプール、空きがないときの決め方、返し忘れ、値を戻す', pages: ['game-patterns/14-object-pool'] },
      { id: 'gp-data-locality', label: '一緒に使う値を並べて読む', term: 'データの局所性、class と struct の配列、値ごとの配列', pages: ['game-patterns/15-data-locality'] },
      { id: 'gp-dirty-flag', label: '変わったときだけ計算し直す', term: 'ダーティフラグ、印の付け忘れ、子にも印を広げる、いつ計算するか', pages: ['game-patterns/16-dirty-flag'] },
      { id: 'gp-spatial-partition', label: '近くの物だけを探す', term: '空間分割、隣の区画も調べる、区画の大きさ、動いた物の区画を移す', pages: ['game-patterns/17-spatial-partition'] },
      { id: 'gp-singleton', label: '1 つだけの物をどこからでも使う', term: 'シングルトン、書き換えの追いにくさ、作られる順番、引数で渡す', pages: ['game-patterns/18-singleton'] },
      { id: 'gp-service-locator', label: '案内所に担当を聞いて頼む', term: 'サービスロケーター、何もしない代役、包んで記録を足す、テストで差し替える', pages: ['game-patterns/19-service-locator'] },
    ],
  },
  ...workshops.map(({ slug, title, lessons }) => ({
    id: slug, label: title,
    nodes: lessons.map(({ id, label, term, page }) => ({ id, label, term, pages: [page] })),
  })),
  {
    id: 'unity', label: 'Unity で動かす', nodes: [
      { id: 'gameobjects', label: '物とスクリプト', term: 'GameObject とコンポーネント', pages: ['unity/basics/01-game-objects-and-scripts'] },
      { id: 'graphs', label: '点を並べてグラフにする', term: 'プレハブと繰り返し', pages: ['unity/basics/02-building-a-graph'] },
      { id: 'surfaces', label: '形を切り替える', term: '数式の曲面', pages: ['unity/basics/03-mathematical-surfaces'] },
      { id: 'performance', label: '速さを測る', term: '性能の計測', pages: ['unity/basics/04-measuring-performance'] },
      { id: 'gpu', label: 'GPU に任せる', term: 'コンピュートシェーダー', pages: ['unity/basics/05-compute-shaders'] },
      { id: 'jobs', label: '同時に動かす', term: 'Job System と Burst', pages: ['unity/basics/06-jobs'] },
      { id: 'variety', label: '自然なばらつき', term: 'フラクタル', pages: ['unity/basics/07-organic-variety'] },
      { id: 'sliding-sphere', label: '操作で球をすべらせる', term: '入力・速度・加速度', pages: ['unity/movement/01-sliding-a-sphere'] },
      { id: 'sphere-physics', label: '球を跳ばせる', term: 'Rigidbody と物理の更新', pages: ['unity/movement/02-physics'] },
      { id: 'surface-contact', label: '坂や段差に沿って進む', term: '接地とレイキャスト', pages: ['unity/movement/03-surface-contact'] },
      { id: 'orbit-camera', label: '球の周りから見る', term: '追従カメラと壁の回避', pages: ['unity/movement/04-orbit-camera'] },
      { id: 'custom-gravity', label: '小さな星を歩く', term: '重力と上の向き', pages: ['unity/movement/05-custom-gravity'] },
      { id: 'complex-gravity', label: 'いくつもの重力を重ねる', term: '平面・球・箱の重力源', pages: ['unity/movement/06-complex-gravity'] },
      { id: 'moving-the-ground', label: '動く床に乗る', term: '床との接続と相対速度', pages: ['unity/movement/07-moving-the-ground'] },
      { id: 'climbing', label: '壁を登る', term: '登れる面と壁に吸い付く力', pages: ['unity/movement/08-climbing'] },
      { id: 'swimming', label: '水の中を泳ぐ', term: '水面までの深さ・浮力・水の流れ', pages: ['unity/movement/09-swimming'] },
      { id: 'reactive-environment', label: '反応する仕掛けを作る', term: '出入りの知らせと動く床', pages: ['unity/movement/10-reactive-environment'] },
      { id: 'rolling', label: '球を転がす', term: '移動距離と回転軸', pages: ['unity/movement/11-rolling'] },
      { id: 'persisting-objects', label: '物を保存して戻す', term: 'ファイルに数を順番に保存する', pages: ['unity/object-management/01-persisting-objects'] },
      { id: 'object-variety', label: '形と色を増やす', term: '工場から形を作る', pages: ['unity/object-management/02-object-variety'] },
      { id: 'reusing-objects', label: '物を使い回す', term: '使い終えた形をプールに戻す', pages: ['unity/object-management/03-reusing-objects'] },
      { id: 'multiple-scenes', label: '複数のシーンを使う', term: 'シーンを重ねて読み込む', pages: ['unity/object-management/04-multiple-scenes'] },
      { id: 'spawn-zones', label: '生成ゾーンを作る', term: '球・箱・複合の生成ゾーン', pages: ['unity/object-management/05-spawn-zones'] },
      { id: 'more-game-state', label: 'ゲームの状態をもっと保存する', term: '乱数・レベル状態・固定刻み', pages: ['unity/object-management/06-more-game-state'] },
      { id: 'configuring-shapes', label: '形ごとに動きと色を設定する', term: '一括更新・生成設定・PropertyDrawer', pages: ['unity/object-management/07-configuring-shapes'] },
      { id: 'more-factories', label: '複数の工場と複合シェイプ', term: '複数色の形と工場番号の保存', pages: ['unity/object-management/08-more-factories'] },
      { id: 'shape-behavior', label: '形の振る舞いを組み合わせる', term: '振る舞いの使い回し・年齢と往復', pages: ['unity/object-management/09-shape-behavior'] },
      { id: 'satellites', label: '形のまわりを回る衛星を作る', term: '衛星の軌道・親子関係の復元', pages: ['unity/object-management/10-satellites'] },
      { id: 'lifecycle', label: '形が育って消えるまでを作る', term: '成長と縮小・更新後の回収', pages: ['unity/object-management/11-lifecycle'] },
      { id: 'more-complex-levels', label: '自動で形が出入りするレベルを作る', term: '自動生成・出入りの回収・仕掛けの登録', pages: ['unity/object-management/12-more-complex-levels'] },
      { id: 'creating-a-mesh', label: '点をつないで面を作る', term: '頂点・三角形・法線・UV', pages: ['unity/procedural-meshes/01-creating-a-mesh'] },
      { id: 'square-grid', label: '正方形を並べる', term: 'MeshData とジョブによる格子生成', pages: ['unity/procedural-meshes/02-square-grid'] },
      { id: 'modified-grid', label: '格子の並べ方を変える', term: '頂点の共有と波の変形', pages: ['unity/procedural-meshes/03-modified-grid'] },
      { id: 'triangle-grid', label: '正三角形を並べる', term: '行のずれと六角形', pages: ['unity/procedural-meshes/04-triangle-grid'] },
      { id: 'uv-sphere', label: '格子を巻いて球を作る', term: '極と継ぎ目の UV', pages: ['unity/procedural-meshes/05-uv-sphere'] },
      { id: 'cube-sphere', label: '立方体から球を作る', term: '二通りの球への移し方', pages: ['unity/procedural-meshes/06-cube-sphere'] },
      { id: 'seamless-cube-sphere', label: '面の間で球の頂点を共用する', term: '位置だけの頂点と面をまたぐ番号', pages: ['unity/procedural-meshes/07-seamless-cube-sphere'] },
      { id: 'octasphere', label: '八面体から球を作る', term: 'ひし形の組み立てと位置から求める UV', pages: ['unity/procedural-meshes/08-octasphere'] },
      { id: 'geodesic-octasphere', label: '球面の最短経路に沿って点を置く', term: '球の上を回る角度と点の間隔', pages: ['unity/procedural-meshes/09-geodesic-octasphere'] },
      { id: 'icosphere', label: '正二十面体から球を作る', term: '二つの輪と四枚の面の組', pages: ['unity/procedural-meshes/10-icosphere'] },
      { id: 'hashing', label: '座標からばらつきを作る', term: 'ビット演算と SmallXXHash', pages: ['unity/pseudorandom-noise/01-hashing'] },
      { id: 'hashing-space', label: '空間に色のばらつきを置く', term: '座標の変換と四点ずつの計算', pages: ['unity/pseudorandom-noise/02-hashing-space'] },
      { id: 'value-noise', label: '角の値をつないで起伏を作る', term: '格子と補間', pages: ['unity/pseudorandom-noise/03-value-noise'] },
      { id: 'perlin-noise', label: '角の向きから起伏を作る', term: '勾配と内積', pages: ['unity/pseudorandom-noise/04-perlin-noise'] },
      { id: 'noise-variants', label: '粗い模様と細かい模様を重ねる', term: 'オクターブとタイル貼り', pages: ['unity/pseudorandom-noise/05-noise-variants'] },
      { id: 'voronoi-noise', label: '近い点から模様を作る', term: 'ボロノイノイズと二つの距離', pages: ['unity/pseudorandom-noise/06-voronoi-noise'] },
      { id: 'simplex-noise', label: '三角形の角から起伏を作る', term: '単体格子とカーネル', pages: ['unity/pseudorandom-noise/07-simplex-noise'] },
      { id: 'surface-elevation', label: 'ノイズで一枚の面を持ち上げる', term: '頂点の高さと差分で求める傾き', pages: ['unity/pseudorandom-surfaces/01-surface-elevation'] },
      { id: 'simplex-derivatives', label: '角の影響から傾きも求める', term: 'シンプレックスノイズの微分と法線', pages: ['unity/pseudorandom-surfaces/02-simplex-derivatives'] },
      { id: 'perlin-derivatives', label: '補間の式から傾きを求める', term: '値ノイズとパーリンノイズの微分', pages: ['unity/pseudorandom-surfaces/03-perlin-derivatives'] },
      { id: 'voronoi-derivatives', label: '近い点までの距離から傾きを求める', term: 'ボロノイノイズの微分と境目', pages: ['unity/pseudorandom-surfaces/04-voronoi-derivatives'] },
      { id: 'spherical-elevation', label: '球に起伏と面の向きを付ける', term: '半径の変位と接平面への写し方', pages: ['unity/pseudorandom-surfaces/05-spherical-elevation'] },
      { id: 'surface-flow', label: '起伏のある面に沿って粒子を流す', term: '粒子システムと傾きから作る流れ', pages: ['unity/pseudorandom-surfaces/06-surface-flow'] },
      { id: 'paddle-square', label: '球を打ち返して3点を取る', term: '衝突点と勝負の進行', pages: ['unity/prototypes/01-paddle-square'] },
      { id: 'minecomb', label: '六角盤の安全な場所を開く', term: '六近傍と連続公開', pages: ['unity/prototypes/02-minecomb'] },
      { id: 'runner-2', label: '屋上を跳び越えて走る', term: '建物の再利用と短い時間での当たり判定', pages: ['unity/prototypes/03-runner-2'] },
      { id: 'maze-2', label: '迷路で追っ手を避けて黄色を捕まえる', term: '通路の生成と匂いを手がかりにした移動', pages: ['unity/prototypes/04-maze-2'] },
      { id: 'serpensquares', label: 'タイルを回して橋をつなぐ', term: '入り口と出口の番号、歩いた橋の記録', pages: ['unity/prototypes/05-serpensquares'] },
      { id: 'match-3', label: '同じ駒をそろえて消す', term: '並びの検出と落下、連鎖の得点', pages: ['unity/prototypes/06-match-3'] },
      { id: 'bouncy-ball-shooter', label: '端を回り込んで跳ねる球を撃つ', term: '反対側へつながる距離と球の反発', pages: ['unity/prototypes/07-bouncy-ball-shooter'] },
      { id: 'tower-board', label: '壁を避けて目的地への道を調べる', term: '幅優先探索と盤面の編集', pages: ['unity/tower-defense/01-the-board'] },
      { id: 'tower-enemies', label: '敵を道に沿って動かす', term: 'タイルの境と曲がる道の長さ', pages: ['unity/tower-defense/02-enemies'] },
      { id: 'tower-targeting', label: '塔が届く敵を見つけて撃つ', term: '射程、追跡、一秒あたりのダメージ', pages: ['unity/tower-defense/03-towers'] },
      { id: 'tower-ballistics', label: '砲弾を飛ばし、着弾地点の周りを攻撃する', term: '発射角、飛行時間、爆発の範囲', pages: ['unity/tower-defense/04-ballistics'] },
      { id: 'tower-scenarios', label: '敵の波を組み立て、勝敗を決める', term: '出現の列、波の進行、残りライフ', pages: ['unity/tower-defense/05-scenarios'] },
      { id: 'tower-animation', label: '敵の登場・移動・退場を動きでつなぐ', term: 'アニメーションの再生と混ぜ合わせ', pages: ['unity/tower-defense/06-animation'] },
      { id: 'flow-texture-distortion', label: '模様を読む位置をずらして流す', term: 'フローマップと二つの位相の混ぜ合わせ', pages: ['unity/flow/01-texture-distortion'] },
      { id: 'flow-directional', label: '場所ごとの流れる向きをそろえる', term: 'UV の回転と格子ごとの流れ', pages: ['unity/flow/02-directional-flow'] },
      { id: 'flow-waves', label: '面の頂点を動かして波を作る', term: '正弦波とゲルストナー波', pages: ['unity/flow/03-waves'] },
      { id: 'flow-underwater', label: '水を通して見える景色を描く', term: '深度の差、吸収、屈折', pages: ['unity/flow/04-looking-through-water'] },
      { id: 'srp-pipeline', label: 'カメラから見える物を順番に描く', term: 'Render Graph、視錐台カリング、描画リスト', pages: ['unity/custom-srp/01-custom-render-pipeline'] },
      { id: 'srp-draw-calls', label: '同じ形をまとめて描く', term: '描画呼び出し、SRP Batcher、GPU インスタンシング', pages: ['unity/custom-srp/02-draw-calls'] },
      { id: 'srp-directional-lights', label: '光の向きと材質から明るさを決める', term: '平行光、内積、光の返し方', pages: ['unity/custom-srp/03-directional-lights'] },
      { id: 'srp-directional-shadows', label: '光が遮られた場所を影にする', term: 'シャドウマップとカスケード', pages: ['unity/custom-srp/04-directional-shadows'] },
      { id: 'srp-baked-light', label: '先に計算した光で物を照らす', term: 'ライトマップとライトプローブ', pages: ['unity/custom-srp/05-baked-light'] },
      { id: 'srp-shadow-masks', label: '保存した影と動く影を合わせる', term: 'シャドウマスクと混合ライト', pages: ['unity/custom-srp/06-shadow-masks'] },
      { id: 'srp-lod-reflections', label: '距離で形を替え、周囲を映す', term: 'LODと反射プローブ', pages: ['unity/custom-srp/07-lod-and-reflections'] },
      { id: 'srp-complex-maps', label: '画像から場所ごとの質感を読む', term: 'マスクマップ、ディテールマップ、法線マップ', pages: ['unity/custom-srp/08-complex-maps'] },
      { id: 'srp-local-lights', label: '光の位置と照らす範囲を決める', term: '点光源、スポットライト、距離による減衰', pages: ['unity/custom-srp/09-point-and-spot-lights'] },
      { id: 'srp-local-shadows', label: '位置を持つ光が遮られる場所を描く', term: '点光源とスポットライトの影、透視除算', pages: ['unity/custom-srp/10-point-and-spot-shadows'] },
      { id: 'srp-post-processing', label: '描いた画像の明るい所をにじませる', term: 'ポストプロセス、ブルーム、画像の縮小と合成', pages: ['unity/custom-srp/11-post-processing'] },
      { id: 'srp-hdr', label: '強い光を残して画面へ収める', term: 'HDR、散乱ブルーム、トーンマッピング', pages: ['unity/custom-srp/12-hdr'] },
      { id: 'srp-color-grading', label: '画面の色を整えて雰囲気を選ぶ', term: 'カラーグレーディング、露出、色の変換表', pages: ['unity/custom-srp/13-color-grading'] },
      { id: 'srp-multiple-cameras', label: 'カメラの画像を分けて重ねる', term: '最終ブレンド、描画レイヤー、カメラごとの仕上げ', pages: ['unity/custom-srp/14-multiple-cameras'] },
      { id: 'srp-particles', label: '粒の絵と背景の境目をなじませる', term: 'フリップブック、ソフトパーティクル、背景のゆがみ', pages: ['unity/custom-srp/15-particles'] },
      { id: 'srp-render-scale', label: '描く画像の大きさを変える', term: 'レンダースケール、バイキュービック補間', pages: ['unity/custom-srp/16-render-scale'] },
      { id: 'srp-fxaa', label: '描いた画像の輪郭をなめらかにする', term: 'FXAA、輝度、輪郭の探索', pages: ['unity/custom-srp/17-fxaa'] },
      { id: 'hex-grid', label: '六角形の盤を作って塗る', term: '外側と内側の半径、オフセット座標、立方体座標', pages: ['unity/hex-map/01-creating-a-hexagonal-grid'] },
      { id: 'hex-color-blending', label: '隣り合うマスの色をつなぐ', term: '六方向の隣接、二色の橋、三色の角', pages: ['unity/hex-map/02-blending-cell-colors'] },
      { id: 'hex-elevation-and-terraces', label: '高さの差から段や崖を作る', term: '高さの番号、段の途中の点、段と崖の境目', pages: ['unity/hex-map/03-elevation-and-terraces'] },
      { id: 'hex-irregularity', label: '地形の輪郭を少しずつ変える', term: '位置で読む模様、三分割した辺、ずらした点をつなぐ順', pages: ['unity/hex-map/04-irregularity'] },
      { id: 'hex-larger-maps', label: '広い盤の編集を区画に分ける', term: 'チャンク、描き直す予約、六角形のブラシ', pages: ['unity/hex-map/05-larger-maps'] },
      { id: 'hex-rivers', label: '六角形の盤に川を通す', term: '川の入口と出口、川底と水面、流れの向き', pages: ['unity/hex-map/06-rivers'] },
      { id: 'hex-roads', label: 'セルの間に分かれ道を作る', term: '道の両端、道路の幅、川沿いの道', pages: ['unity/hex-map/07-roads'] },
      { id: 'hex-water', label: '低いセルを水で覆う', term: '標高と水位、岸の泡、川の注ぎ口と滝', pages: ['unity/hex-map/08-water'] },
      { id: 'hex-terrain-features', label: '地形に建物や木を置く', term: '位置ごとに決まる数、飾りの多さ、川と道を避ける配置', pages: ['unity/hex-map/09-terrain-features'] },
      { id: 'hex-walls', label: 'セルの境目を壁で囲む', term: '壁の厚み、三つのセルの角、道と川の開口部', pages: ['unity/hex-map/10-walls'] },
      { id: 'hex-more-features', label: '塔と橋、特別な建物を置く', term: '壁に沿う塔、川を渡る橋、特別な建物の番号', pages: ['unity/hex-map/11-more-features'] },
      { id: 'hex-saving-and-loading', label: '地図を保存して読み戻す', term: '地形の種類、セルの保存順、ファイルの版、六方向の道の印', pages: ['unity/hex-map/12-saving-and-loading'] },
      { id: 'hex-managing-maps', label: '大きさの違う地図を管理する', term: '地図の作り直し、寸法の保存、名前付きのファイル一覧', pages: ['unity/hex-map/13-managing-maps'] },
      { id: 'hex-terrain-textures', label: '地形の模様を辺と角で混ぜる', term: 'テクスチャ配列、三枚の画像番号、頂点の三つの重み', pages: ['unity/hex-map/14-terrain-textures'] },
      { id: 'hex-distances', label: '地形を通る費用をセルごとに調べる', term: '座標の距離、探索の前線、移動コスト、ダイクストラ法', pages: ['unity/hex-map/15-distances'] },
      { id: 'hex-pathfinding', label: '出発地から目的地への道筋を探す', term: '来たセルの記録、A*、残りの見積もり、優先度付きキュー', pages: ['unity/hex-map/16-pathfinding'] },
      { id: 'hex-limited-movement', label: '1ターンで進める距離を決める', term: 'ターンごとの移動枠、余った費用、探索の世代番号', pages: ['unity/hex-map/17-limited-movement'] },
      { id: 'hex-units', label: 'ユニットを置いて動かす', term: 'セルの占有、位置と向きの保存、駒の片付け', pages: ['unity/hex-map/18-units'] },
      { id: 'hex-animating-movement', label: '駒を曲線に沿って動かす', term: '道筋の受け渡し、二次ベジェ曲線、進む向き', pages: ['unity/hex-map/19-animating-movement'] },
      { id: 'hex-fog-of-war', label: '駒が見渡せる範囲を描く', term: '視界の人数、セルデータ画像、地形の明るさ', pages: ['unity/hex-map/20-fog-of-war'] },
      { id: 'hex-exploration', label: '一度見た場所を覚える', term: '探索済みの印、三つの明暗、探索の記録の保存', pages: ['unity/hex-map/21-exploration'] },
      { id: 'hex-advanced-vision', label: '高さに合わせて視界を広げる', term: '視界に使う高さ、表示の切り替え、探索できない外周', pages: ['unity/hex-map/22-advanced-vision'] },
      { id: 'hex-generating-land', label: '陸を自動で作る', term: '地形のかたまり、陸の残り枠、シード', pages: ['unity/hex-map/23-generating-land'] },
      { id: 'hex-regions-and-erosion', label: '陸を分けて崖をならす', term: '生成領域、浸食、土の移し替え', pages: ['unity/hex-map/24-regions-and-erosion'] },
      { id: 'hex-water-cycle', label: '雲と水分を隣へ運ぶ', term: '蒸発、降水、流出、しみ出し、風と雨陰', pages: ['unity/hex-map/25-water-cycle'] },
      { id: 'hex-biomes-and-rivers', label: '気温と水分で地形と川を作る', term: '気温、バイオーム、川の源流、低い方への流れ', pages: ['unity/hex-map/26-biomes-and-rivers'] },
      { id: 'hex-wrapping', label: '地図の東西をつなぐ', term: '折り返す座標、区画の列、継ぎ目のノイズ、短い道筋', pages: ['unity/hex-map/27-wrapping'] },
      { id: 'mesh-basics-grid', label: '頂点の配列から格子を作る', term: '三角形の表、UV、法線と接線', pages: ['unity/mesh-basics/01-procedural-grid'] },
      { id: 'mesh-basics-rounded-cube', label: '格子から角の丸い箱を作る', term: '外殻、サブメッシュ、複合コライダー', pages: ['unity/mesh-basics/02-rounded-cube'] },
      { id: 'mesh-basics-cube-sphere', label: '立方体の格子から球を作る', term: '正規化、解析的写像、球の当たり判定', pages: ['unity/mesh-basics/03-cube-sphere'] },
      { id: 'mesh-basics-mesh-deformation', label: '押した球をへこませて戻す', term: '距離減衰、バネ復元力、一様スケール、マウス入力', pages: ['unity/mesh-basics/04-mesh-deformation'] },
      { id: 'marching-squares-partitioning-space', label: '空間を分けて16通りを三角化する', term: 'チャンク、ボクセル格子、16通りのビットマスク、ステンシル', pages: ['unity/marching-squares/01-partitioning-space'] },
      { id: 'marching-squares-sharing-and-crossing', label: '頂点を共有し厳密な交点へ結ぶ', term: '1次元頂点キャッシュ、辺上の厳密交点、番兵値、チャンク境界補正', pages: ['unity/marching-squares/02-sharing-and-crossing'] },
      { id: 'marching-squares-staying-sharp', label: '鋭い角を保つ', term: '交点の法線、接線の交点、角の点、対角ケースの結合', pages: ['unity/marching-squares/03-staying-sharp'] },
      { id: 'marching-squares-erecting-walls', label: '輪郭から立体的な壁を立ち上げる', term: '上面と壁のメッシュ、頂点の組、表の向き、角での法線の分離', pages: ['unity/marching-squares/04-erecting-walls'] },
      { id: 'marching-squares-being-colorful', label: '複数の色で塗り分けて境界を合わせる', term: '塗りの種類ごとのレンダラー、15通りのパターン、合流点、半分の壁、平行な輪郭', pages: ['unity/marching-squares/05-being-colorful'] },
      { id: 'rendering-matrices', label: '行列で点を動かして写す', term: '同次座標、変換の順番、4×4の行列、透視投影', pages: ['unity/rendering/01-matrices'] },
      { id: 'rendering-shader-fundamentals', label: 'シェーダーで画像を貼る', term: '頂点とフラグメント、補間、Tiling と Offset、フィルター', pages: ['unity/rendering/02-shader-fundamentals'] },
      { id: 'rendering-combining-textures', label: '複数の画像を混ぜる', term: '細部の画像、unity_ColorSpaceDouble、灰色へ寄せるミップマップ、Splat Map', pages: ['unity/rendering/03-combining-textures'] },
      { id: 'rendering-the-first-light', label: '法線と光で明るさを計算する', term: 'ワールド法線、拡散反射、Blinn-Phong、エネルギー保存、URP の PBR', pages: ['unity/rendering/04-the-first-light'] },
      { id: 'rendering-multiple-lights', label: 'いくつもの光をまとめて足す', term: 'インクルードファイル、LIGHT_LOOP_BEGIN、点光源とスポットライト、ライトクッキー、球面調和', pages: ['unity/rendering/05-multiple-lights'] },
      { id: 'rendering-bumpiness', label: '画像で面にでこぼこを付ける', term: 'ハイトマップ、法線マップ、DXT5nm、Whiteout ブレンド、接線空間', pages: ['unity/rendering/06-bumpiness'] },
      { id: 'rendering-shadows', label: '光から見た深さで影を落とす', term: 'シャドウマップ、ShadowCaster、シャドウアクネとバイアス、カスケード、追加の光の影', pages: ['unity/rendering/07-shadows'] },
      { id: 'rendering-reflections', label: '周りの景色を面に映す', term: 'reflect、キューブマップ、粗さとミップ、反射プローブ、ボックス投影、プローブの混ぜ合わせ', pages: ['unity/rendering/08-reflections'] },
      { id: 'rendering-complex-materials', label: '画像で場所ごとに材質を変える', term: 'ShaderGUI、金属度の画像、なめらかさの読み元、発光、shader_feature', pages: ['unity/rendering/09-complex-materials'] },
      { id: 'rendering-more-complexity', label: 'くぼみの暗さと細部の場所を決める', term: '遮蔽の画像、まとめた画像、細部マスク、画像ごとのキーワード、複数のマテリアルの編集', pages: ['unity/rendering/10-more-complexity'] },
      { id: 'rendering-transparency', label: 'α で切り抜き、後ろを透かす', term: '切り抜き、描画モード、RenderQueue、Fade、Transparent、描く順番と深さ', pages: ['unity/rendering/11-transparency'] },
      { id: 'rendering-semitransparent-shadows', label: '透ける物に α に合った影を落とす', term: 'ディザ、しきい値の表、影の画像の細かさ、Soft Shadows、影の種類', pages: ['unity/rendering/12-semitransparent-shadows'] },
      { id: 'rendering-deferred-shading', label: '材料を書いてから光を足す', term: 'Forward と Deferred、G バッファ、UniversalGBuffer、Per Object Limit、Renderer Feature', pages: ['unity/rendering/13-deferred-shading'] },
      { id: 'rendering-fog', label: '遠くの物ほど霧に包む', term: 'Linear・Exponential・Exponential Squared、深度と距離、Deferred の霧のパス', pages: ['unity/rendering/14-fog'] },
      { id: 'rendering-deferred-lights', label: '光のパスを自分で書く', term: 'UnpackGBuffers、深度からの位置、MainLightShadow、光の届く球とステンシル', pages: ['unity/rendering/15-deferred-lights'] },
      { id: 'rendering-static-lighting', label: '光を前もって焼く', term: 'ライトマップ、UV2、Meta パス、方向つきのライトマップ、ライトプローブ', pages: ['unity/rendering/16-static-lighting'] },
      { id: 'rendering-mixed-lighting', label: '焼いた光と毎フレームの光を混ぜる', term: 'Mixed、Baked Indirect、影マスク、Distance Shadowmask、Subtractive', pages: ['unity/rendering/17-mixed-lighting'] },
      { id: 'rendering-realtime-gi', label: '跳ね返った光を計算し直し、遠くを簡単にする', term: 'リアルタイム GI、DynamicGI.SetEmissive、長い物とプローブ、LOD グループ、クロスフェード', pages: ['unity/rendering/18-realtime-gi-probe-volumes-lod-groups'] },
      { id: 'rendering-gpu-instancing', label: '同じ物をまとめて描く', term: 'SRP Batcher、GPU インスタンシング、MaterialPropertyBlock、インスタンスの番号、RenderMeshInstanced', pages: ['unity/rendering/19-gpu-instancing'] },
      { id: 'rendering-parallax', label: '読む UV をずらして奥行きを付ける', term: '高さの画像、接線空間の見る向き、Offset、Limited、Raymarch、Interpolate、Search', pages: ['unity/rendering/20-parallax'] },
      { id: 'advanced-rendering-flat-wireframe', label: '三角形ごとの陰影と線', term: 'ddx と ddy、geometry のプログラム、重心座標、fwidth と smoothstep', pages: ['unity/advanced-rendering/01-flat-and-wireframe-shading'] },
      { id: 'advanced-rendering-tessellation', label: '三角形を GPU で細かく分ける', term: 'hull と domain、辺と内側の係数、分け方の数え方、画面の上での辺の長さ', pages: ['unity/advanced-rendering/02-tessellation'] },
      { id: 'advanced-rendering-surface-displacement', label: '高さの画像で頂点を動かす', term: '変位の強さ、影と深さのパス、法線マップ、視界の外を捨てる余白', pages: ['unity/advanced-rendering/03-surface-displacement'] },
      { id: 'advanced-rendering-bloom', label: '明るい所を画面の上でにじませる', term: 'Renderer Feature、縮めて広げる段、箱形のぼかし、しきい値と knee、強さ', pages: ['unity/advanced-rendering/04-bloom'] },
      { id: 'advanced-rendering-depth-of-field', label: 'ピントの外をぼかす', term: '深度の画像、CoC、円盤の上の点、手前と奥のぼけ、元の絵と混ぜる', pages: ['unity/advanced-rendering/05-depth-of-field'] },
      { id: 'advanced-rendering-fxaa', label: '縁のギザギザをならす', term: '後処理の後のパス、明るさの差としきい値、まわりの平均、縁の向きと端、URP の FXAA・SMAA・MSAA', pages: ['unity/advanced-rendering/06-fxaa'] },
      { id: 'advanced-rendering-triplanar-mapping', label: 'UV を使わずに3つの向きから貼る', term: '世界の位置と Map Scale、面の向きの重み、高さ、裏返りの直し方、法線の混ぜ方、上の面の画像', pages: ['unity/advanced-rendering/07-triplanar-mapping'] },
    ],
  },
  {
    id: 'beyond', label: 'この先の世界', nodes: [
      // These official documentation URLs returned HTTP 200 with curl -L on 2026-12-04.
      { id: 'web', label: 'Web のアプリ', term: 'ASP.NET Core', pages: [], url: 'https://learn.microsoft.com/ja-jp/aspnet/core/?view=aspnetcore-10.0' },
      { id: 'apps', label: '画面のあるアプリ', term: '.NET MAUI', pages: [], url: 'https://learn.microsoft.com/ja-jp/dotnet/maui/' },
      { id: 'database', label: 'データをためる', term: 'Entity Framework Core', pages: [], url: 'https://learn.microsoft.com/ja-jp/ef/core/' },
      { id: 'automation', label: '自動で動きを確かめる', term: 'xUnit', pages: [], url: 'https://learn.microsoft.com/ja-jp/dotnet/core/testing/unit-testing-csharp-with-xunit' },
      { id: 'packages', label: '部品を配る', term: 'NuGet', pages: [], url: 'https://learn.microsoft.com/ja-jp/nuget/' },
      { id: 'more-unity', label: 'Unity の続き', term: '物理・入力・UI', pages: [], url: 'https://docs.unity.com/en-us/engine/6000.0/manual' },
    ],
  },
];

/** Read the shared map data from an AI helper or another feature. */
export function getKnowledgeMap() {
  return knowledgeMap;
}

/** @param {string} pageId */
export function getPageLocations(pageId) {
  return knowledgeMap.flatMap((region) => region.nodes
    .filter((node) => node.pages.includes(pageId))
    .map((node) => ({ regionId: region.id, regionLabel: region.label, ...node })));
}
