/**
 * コンパイルエラーの番号ごとの、日本語の補足。
 *
 * - `means` はいつも出す 1 文。`03-hello-world.mdx` の表と言い回しをそろえる。
 * - `means` はその番号のどの出方にも当てはまる言い方にする。`.` やメソッドなど、
 *   当てはまる場合が限られる話は `checks` に置く。
 * - `checks` は「まず確かめる所」に入る問い(3 つまで)。`after` の付いた問いは、
 *   読む順でそのページに着いてから出す。`after` の無い問いは日常の言葉だけで書き、
 *   どの番号にも 1 つは置く(コースのページでも何か確かめられるように)。
 * - `section` は `learn` のページの見出し。今いるページが `learn` なら、
 *   ページを開き直す代わりにその見出しへ移る(書いたコードと診断を消さないため)。
 * - 補足は答えではなく、見る場所を示すだけにする。
 * - `english` はコンパイラの英語の文の形(`…` は名前などが入る所)。引く鍵には使わない。
 * - `sample` は、その番号が本当に出るコード。`npm run verify:browser` で確かめる。
 *
 * @typedef {{ text: string, after?: string }} ErrorCheck
 * @typedef {{ id: string, means: string, checks: ErrorCheck[], learn: string, section: string, english: string, sample: string }} ErrorGuideEntry
 * @type {ErrorGuideEntry[]}
 */
export const errorGuide = [
  {
    id: 'CS1002',
    means: 'ここに要る `;` がありません。',
    checks: [
      { text: 'エラーが指す位置のすぐ前で、文を終える `;` が抜けていませんか。' },
      { text: '`;` を全角の `；` で書いていませんか。' },
    ],
    learn: 'get-started/03-hello-world',
    section: 'よくあるコンパイルエラー',
    english: '; expected',
    sample: 'Console.WriteLine("A")\n',
  },
  {
    id: 'CS1010',
    means: '文字列などが閉じられる前に行が終わりました。',
    checks: [
      { text: '書き始めに使った `"` または `\'` と同じ記号で閉じていますか。' },
      { text: '閉じる所に `”` や `’` が紛れていませんか。' },
    ],
    learn: 'get-started/03-hello-world',
    section: 'よくあるコンパイルエラー',
    english: 'Newline in constant',
    sample: 'Console.WriteLine("A);\n',
  },
  {
    id: 'CS0103',
    means: 'この名前が、その場所で使える名前の中に見つかりません。',
    checks: [
      { text: '大文字と小文字は合っていますか（`console` ではなく `Console`）。' },
      { text: '名前のつづりを、ページの例と 1 文字ずつ比べましたか。' },
      { text: 'その変数を、使う場所を囲んでいない `{ }` の中で作っていませんか。', after: 'get-started/04-variables-and-types' },
    ],
    learn: 'get-started/03-hello-world',
    section: 'よくあるコンパイルエラー',
    english: "The name '…' does not exist in the current context",
    sample: 'console.WriteLine("A");\n',
  },
  {
    id: 'CS1503',
    means: '渡した値を、受け取る側が求める型に自動では変えられません。',
    checks: [
      { text: '数を渡すつもりで、`"5"` のように `"` で囲んでいませんか。' },
      { text: '文字を数に変える所が抜けていませんか。', after: 'get-started/07-type-conversion' },
      { text: 'メソッドが受け取る値の型と、渡す値の型を比べましたか。', after: 'control-flow/06-methods' },
    ],
    learn: 'get-started/07-type-conversion',
    section: '文字列を数値に変える',
    english: "Argument …: cannot convert from '…' to '…'",
    sample: 'Console.WriteLine(Math.Abs("5"));\n',
  },
  {
    id: 'CS0029',
    means: 'この値を、ここで求められている型に自動では変えられません。',
    checks: [
      { text: '数を入れる所に、`"` で囲んだ値を入れていませんか。' },
      { text: '変数を作ったときの型と、入れる値の型は同じですか。', after: 'get-started/04-variables-and-types' },
      { text: '文字から数へ変える所が抜けていませんか。', after: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/07-type-conversion',
    section: '文字列を数値に変える',
    english: "Cannot implicitly convert type '…' to '…'",
    sample: 'int count = "5";\n',
  },
  {
    id: 'CS0266',
    means: 'ここで求められている型には自動で変えられず、変え方をコードで示す必要があります。',
    checks: [
      { text: '小数を、整数を入れる所に入れていませんか。' },
      { text: '変数を作ったときの型と、入れる値の型は同じですか。', after: 'get-started/04-variables-and-types' },
      { text: '小数を `int` に変えるなら、小数点より下を捨てた数は `int` に収まり、その数でよいですか。', after: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/07-type-conversion',
    section: '暗黙の変換とキャスト',
    english: "Cannot implicitly convert type '…' to '…'. An explicit conversion exists (are you missing a cast?)",
    sample: 'int count = 1.5;\n',
  },
  {
    id: 'CS0246',
    means: 'ここに書いた型などの名前が、この場所で使える名前の中に見つかりません。',
    checks: [
      { text: '名前のつづりと大文字・小文字を、ページの例と比べましたか。' },
      { text: '自分で作ったクラスなら、作ったときの名前と同じですか。', after: 'oop/01-classes' },
      { text: 'その型がある名前空間を、`using` で書いていますか。', after: 'oop/09-namespaces' },
    ],
    learn: 'oop/09-namespaces',
    section: 'using の使い方',
    english: "The type or namespace name '…' could not be found (are you missing a using directive or an assembly reference?)",
    sample: 'Strin name = "A";\n',
  },
  {
    id: 'CS1061',
    means: 'この値で使える機能の中に、英語の文の 2 つ目の名前が、この場所からは見つかりません。',
    checks: [
      { text: 'エラーが指す所で、使うつもりだった値を使っていますか。' },
      { text: "英語の文で `'` に挟まれた 1 つ目の名前は、使うつもりだった値の型ですか。", after: 'get-started/04-variables-and-types' },
      { text: '自分で作ったクラスなら、クラスの中に同じつづりの名前がありますか。', after: 'oop/01-classes' },
    ],
    learn: 'get-started/05-strings',
    section: 'よく使うメソッド',
    english: "'…' does not contain a definition for '…' and no accessible extension method '…' accepting a first argument of type '…' could be found (are you missing a using directive or an assembly reference?)",
    sample: 'Console.WriteLine("A".length);\n',
  },
  {
    id: 'CS0117',
    means: '英語の文の 1 つ目の名前の中に、2 つ目の名前がありません。',
    checks: [
      { text: "英語の文で `'` に挟まれた 2 つ目の名前の、つづりと大文字・小文字は合っていますか（`Writeline` ではなく `WriteLine`）。" },
      { text: "英語の文で `'` に挟まれた 1 つ目の名前は、ページの例と同じですか。" },
    ],
    learn: 'get-started/03-hello-world',
    section: 'よくあるコンパイルエラー',
    english: "'…' does not contain a definition for '…'",
    sample: 'Console.Writeline("A");\n',
  },
  {
    id: 'CS7036',
    means: '呼び出しに必要な値が足りません。',
    checks: [
      { text: 'かっこの中に値を渡す書き方なら、必要な値が抜けていませんか。' },
      { text: "英語の文で `'` に挟まれた 1 つ目の名前に当たる値を、渡していますか。" },
      { text: 'メソッドが受け取る値と、渡した値の並びや名前を比べましたか。', after: 'control-flow/06-methods' },
    ],
    learn: 'control-flow/06-methods',
    section: 'メソッドの定義と呼び出し',
    english: "There is no argument given that corresponds to the required parameter '…' of '…'",
    sample: 'Show();\n\nvoid Show(int count)\n{\n    Console.WriteLine(count);\n}\n',
  },
  {
    id: 'CS0161',
    means: '値を返すはずの処理に、値を返さずに最後の `}` まで進む道があります。',
    checks: [
      { text: '上から順にたどって、値を返さずに最後の `}` まで進む道がありますか。' },
      { text: '`if` の条件に合わなかったときに、次にどの行へ進むか確かめましたか。', after: 'control-flow/01-if' },
    ],
    learn: 'control-flow/06-methods',
    section: 'メソッドの定義と呼び出し',
    english: "'…': not all code paths return a value",
    sample: 'Console.WriteLine(Sign(1));\n\nint Sign(int value)\n{\n    if (value > 0) return 1;\n}\n',
  },
  {
    id: 'CS0165',
    means: '値が入っていないかもしれない変数を使っています。',
    checks: [
      { text: 'エラーに出ている名前に、使う行より前で値を入れていますか。' },
      { text: '`if` の中だけで値を入れていませんか。', after: 'control-flow/01-if' },
    ],
    learn: 'get-started/04-variables-and-types',
    section: '変数の宣言と代入',
    english: "Use of unassigned local variable '…'",
    sample: 'int count;\nConsole.WriteLine(count);\n',
  },
];
