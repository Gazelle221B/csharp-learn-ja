/**
 * 概念 ID をキーにする。recap は全角 70 字以内の 1〜2 文。
 * example は任意の短いコード。heading は列ごとの見出しの表示文字。
 * 見出しを省くと、学ぶページの先頭へリンクする。
 * @typedef {{ recap: string, example?: string, heading?: Partial<Record<'path' | 'course' | 'unity', string>> }} ConceptRecap
 */

/** @type {Record<string, ConceptRecap>} */
export const conceptRecaps = {
  'console-write-line': {
    recap: '文字や数を画面に出して、次の行に移ります。「こんにちは」と書くと、その言葉が１行に出ます。',
    example: 'Console.WriteLine("こんにちは");',
    heading: { path: 'このサイトでコードを実行する', course: '品名を読んで売り場の札を出す' },
  },
  variables: {
    recap: '数や文字に名前を付けて、後で使えるようにします。たとえば、りんごの数を覚えておけます。',
    example: 'int apples = 3;',
    heading: { path: '変数の宣言と代入', course: '入力した数字でびんの合計を出す' },
  },
  if: {
    recap: '決めた条件に合うときだけ、ある処理をします。たとえば、雨が降るときだけ、傘を持っていきます。',
    heading: { path: 'if と else で二つに分ける', course: 'if で案内を切り替える' },
  },
  loops: {
    recap: '同じ処理を何度も行います。たとえば、空きがある間だけ、箱にりんごを１つずつ入れます。',
    heading: { path: 'while: 条件が成り立つ間、繰り返す', course: '終わるまで受け付ける while' },
  },
  arrays: {
    recap: '同じ種類のものを順番に並べて持ちます。たとえば、３人の点数を並べて、先頭から順に取り出せます。',
    example: 'int[] scores = { 85, 90, 78 };',
    heading: { path: '配列の宣言と初期化', course: '配列を foreach で一つずつ読む' },
  },
};
