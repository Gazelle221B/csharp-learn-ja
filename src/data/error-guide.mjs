/**
 * コンパイルエラーの番号ごとの、日本語の補足。
 *
 * - `means` はいつも出す 1 文。`03-hello-world.mdx` の表と言い回しをそろえる。
 * - `checks` は「まず確かめる所」に入る問い(3 つまで)。`after` の付いた問いは、
 *   読む順でそのページに着いてから出す。`after` の無い問いは日常の言葉だけで書く。
 * - 補足は答えではなく、見る場所を示すだけにする。
 * - `english` はコンパイラの英語の文の形(`…` は名前などが入る所)。引く鍵には使わない。
 * - `sample` は、その番号が本当に出るコード。`npm run verify:browser` で確かめる。
 *
 * @typedef {{ text: string, after?: string }} ErrorCheck
 * @typedef {{ id: string, means: string, checks: ErrorCheck[], learn: string, english: string, sample: string }} ErrorGuideEntry
 * @type {ErrorGuideEntry[]}
 */
export const errorGuide = [
  {
    id: 'CS1002',
    means: '文の終わりの `;` がありません。',
    checks: [
      { text: 'エラーが指す行の終わりに `;` がありますか。' },
      { text: '`;` を全角の `；` で書いていませんか。' },
    ],
    learn: 'get-started/03-hello-world',
    english: '; expected',
    sample: 'Console.WriteLine("A")\n',
  },
  {
    id: 'CS1010',
    means: '文字列などが閉じられる前に行が終わりました。',
    checks: [
      { text: '文字の前と後ろの両方に `"` がありますか。' },
      { text: '`"` を全角の `”` で書いていませんか。' },
    ],
    learn: 'get-started/03-hello-world',
    english: 'Newline in constant',
    sample: 'Console.WriteLine("A);\n',
  },
  {
    id: 'CS0103',
    means: 'この名前が、その場所で使える名前の中に見つかりません。',
    checks: [
      { text: '大文字と小文字は合っていますか（`console` ではなく `Console`）。' },
      { text: '名前のつづりを、ページの例と 1 文字ずつ比べましたか。' },
      { text: 'その変数を、使う行より上で作っていますか。', after: 'get-started/04-variables-and-types' },
    ],
    learn: 'get-started/03-hello-world',
    english: "The name '…' does not exist in the current context",
    sample: 'console.WriteLine("A");\n',
  },
  {
    id: 'CS1503',
    means: 'かっこに書いた引数を、メソッドが受け取れる型に変えられません。',
    checks: [
      { text: '数を渡すつもりで、`"5"` のように `"` で囲んでいませんか。' },
      { text: '文字を数に変える所が抜けていませんか。', after: 'get-started/07-type-conversion' },
      { text: 'メソッドを作った所の引数の型と、渡す値の型を比べましたか。', after: 'control-flow/06-methods' },
    ],
    learn: 'get-started/07-type-conversion',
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
    english: "Cannot implicitly convert type '…' to '…'",
    sample: 'int count = "5";\n',
  },
  {
    id: 'CS0266',
    means: '値が欠けることがあるため、ここで求められている型に自動では変えません。',
    checks: [
      { text: '小数を、整数を入れる所に入れていませんか。' },
      { text: '変数を作ったときの型と、入れる値の型は同じですか。', after: 'get-started/04-variables-and-types' },
      { text: '小数点より下が消えてもよい値かどうか、確かめましたか。', after: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/07-type-conversion',
    english: "Cannot implicitly convert type '…' to '…'. An explicit conversion exists (are you missing a cast?)",
    sample: 'int count = 1.5;\n',
  },
  {
    id: 'CS0246',
    means: '書いた型の名前が、どこにも見つかりません。',
    checks: [
      { text: '名前のつづりと大文字・小文字を、ページの例と比べましたか。' },
      { text: '自分で作るクラスなら、同じ名前で作っていますか。', after: 'oop/01-classes' },
      { text: 'その型がある名前空間を、`using` で書いていますか。', after: 'oop/09-namespaces' },
    ],
    learn: 'oop/09-namespaces',
    english: "The type or namespace name '…' could not be found (are you missing a using directive or an assembly reference?)",
    sample: 'Strin name = "A";\n',
  },
  {
    id: 'CS1061',
    means: '`.` の前の値には、`.` の後ろに書いた名前の機能がありません。',
    checks: [
      { text: '`.` の後ろの名前のつづりと、大文字・小文字は合っていますか。' },
      { text: '`.` の前の値は、思っている型ですか。', after: 'get-started/04-variables-and-types' },
      { text: '自分で作ったクラスなら、その名前をクラスの中に作っていますか。', after: 'oop/01-classes' },
    ],
    learn: 'get-started/05-strings',
    english: "'…' does not contain a definition for '…' and no accessible extension method '…' accepting a first argument of type '…' could be found (are you missing a using directive or an assembly reference?)",
    sample: 'Console.WriteLine("A".length);\n',
  },
  {
    id: 'CS0117',
    means: '`.` の前の名前には、`.` の後ろに書いた名前の機能がありません。',
    checks: [
      { text: '`.` の後ろの大文字・小文字は合っていますか（`Writeline` ではなく `WriteLine`）。' },
      { text: '`.` の前の名前は、ページの例と同じですか。' },
    ],
    learn: 'get-started/03-hello-world',
    english: "'…' does not contain a definition for '…'",
    sample: 'Console.Writeline("A");\n',
  },
  {
    id: 'CS7036',
    means: '呼び出しに必要な値が、かっこの中に足りません。',
    checks: [
      { text: 'かっこの中の値の数は、足りていますか。' },
      { text: 'メソッドを作った所の引数の数と、呼ぶ所の値の数を比べましたか。', after: 'control-flow/06-methods' },
      { text: '`new` で作るときに、コンストラクターが受け取る値を渡していますか。', after: 'oop/02-constructors' },
    ],
    learn: 'control-flow/06-methods',
    english: "There is no argument given that corresponds to the required parameter '…' of '…'",
    sample: 'Show();\n\nvoid Show(int count)\n{\n    Console.WriteLine(count);\n}\n',
  },
  {
    id: 'CS0161',
    means: '`return` を通らずに、メソッドの最後まで進む場合があります。',
    checks: [
      { text: '`if` で分かれた先の、どちらにも `return` がありますか。', after: 'control-flow/06-methods' },
      { text: '最後の `}` に着く前に、必ず `return` を通りますか。', after: 'control-flow/06-methods' },
    ],
    learn: 'control-flow/06-methods',
    english: "'…': not all code paths return a value",
    sample: 'Console.WriteLine(Sign(1));\n\nint Sign(int value)\n{\n    if (value > 0) return 1;\n}\n',
  },
  {
    id: 'CS0165',
    means: 'まだ値を入れていない変数を使っています。',
    checks: [
      { text: 'その変数に、使う行より前で値を入れていますか。', after: 'get-started/04-variables-and-types' },
      { text: '`if` の中だけで値を入れていませんか。', after: 'control-flow/01-if' },
    ],
    learn: 'get-started/04-variables-and-types',
    english: "Use of unassigned local variable '…'",
    sample: 'int count;\nConsole.WriteLine(count);\n',
  },
];
