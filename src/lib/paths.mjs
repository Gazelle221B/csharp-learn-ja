export const paths = [
  { slug: 'get-started', title: 'はじめての C#', description: '最初のプログラムを動かし、変数や文字列の使い方を学びます。' },
  { slug: 'course', title: 'C# 入門コース', description: '週ごとの講義と自動チェック付きの課題で、C# の基礎を順番に身に付けます。' },
  { slug: 'control-flow', title: '制御フローと構造化', description: '条件分岐と繰り返しを書き、処理をメソッドにまとめます。' },
  { slug: 'oop', title: 'オブジェクト指向', description: 'クラスやインターフェースを使って、データと処理を整理します。' },
  { slug: 'types', title: '型をもっと知る', description: '値型と参照型の違いを押さえ、レコードやパターンを使います。' },
  { slug: 'functional-and-linq', title: '関数とデータ処理', description: 'ラムダ式と LINQ を使い、集めたデータを絞り込み、変換します。' },
  { slug: 'async-and-resources', title: '非同期処理とリソース管理', description: '待ち時間のある処理と、使い終えたリソースの扱い方を学びます。' },
  { slug: 'practice', title: '総合演習', description: 'これまでに学んだ書き方を組み合わせて、じゃんけんゲーム、ToDo リスト、家計簿の集計を作ります。' },
  { slug: 'advanced', title: '発展', description: 'データのコピーを減らし、型を調べ、コードの生成や同時に進む処理、外への問い合わせを扱います。' },
  { slug: 'missing-semester', title: 'シェルとコマンドライン', description: 'ファイルを扱い、C# に引数を渡し、ログから必要な情報を抜き出します。' },
  { slug: 'game-patterns', title: 'ゲームプログラミングのパターン', description: '小さなゲームで、毎フレームの更新や、状態の切り替えを試します。' },
  { slug: 'algorithms', title: 'アルゴリズムとデータ構造', description: '並べ方や探し方を変え、同じ答えまでにかかった手数を比べます。' },
  { slug: 'systems', title: 'コンピューターのしくみ', description: '文字が数字になり、メモリを通って別の機器に届くまでを追います。' },
  { slug: 'database', title: 'データベースと SQL', description: 'お茶をいれた記録を探し、表をつないで種類ごとの杯数を数えます。' },
  { slug: 'web-apps', title: 'Web アプリのしくみ', description: '画面の入力を受け取り、通信の失敗から復帰する手順までを試します。' },
  { slug: 'design-lab', title: '要望から設計する実習', description: '貸出のルールをテストにし、仕様が変わっても直しやすい形にします。' },
  { slug: 'geometry', title: 'ゲームに使うベクトルと図形', description: '矢印を動かして、向きや回転、当たり判定と画面に映る位置を確かめます。' },
  { slug: 'unity-studio', title: 'Unity のトラブルを解く', description: '入力の取りこぼしや画面のずれを再現し、原因の探し方を学びます。' },
  { slug: 'simulation', title: 'センサーの値と機械学習', description: '時刻や単位をそろえ、模型の動きや画像の判定が合わない原因を探ります。' },
  { slug: 'shared-worlds', title: 'みんなで使う空間のしくみ', description: '同じ展示を何人かで動かし、途中から来た人にも同じ状態を見せます。' },
  { slug: 'unity', title: 'Unity で学ぶ C#', description: 'Unity 6 で時計を動かすところから始め、ゲームや地形、光と影の表現へ進みます。' },
];

export const courseWeeks = [
  '関数と変数', '条件分岐', '繰り返し', '例外', 'ライブラリ',
  '単体テスト', 'ファイル入出力', '正規表現', 'オブジェクト指向', 'その他',
];

export const pathGroups = [
  { id: 'basics', choice: '基礎から', label: '短い単元で順に学ぶ',
    slugs: ['get-started', 'control-flow', 'oop', 'types', 'functional-and-linq', 'async-and-resources', 'practice'] },
  { id: 'course', choice: '週ごとの課題', label: '週ごとの講義から始める', slugs: ['course'] },
  { id: 'applied', choice: '実践・応用', label: '基礎を身に付けたあとに選ぶ',
    slugs: ['algorithms', 'systems', 'database', 'web-apps', 'design-lab', 'simulation', 'advanced', 'missing-semester'] },
  { id: 'games', choice: 'Unity・ゲーム', label: 'C# の基礎を学んでから、作りたいものに合わせて選ぶ',
    slugs: ['geometry', 'game-patterns', 'unity', 'unity-studio', 'shared-worlds'] },
];

/** @param {string} slug */
export function pathGroup(slug) {
  return pathGroups.find(({ slugs }) => slugs.includes(slug))?.id;
}
