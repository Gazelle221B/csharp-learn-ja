/**
 * コンパイルエラーの番号と、実行時の例外の型ごとの、日本語の補足。
 *
 * - `id` はコンパイルエラーなら `CS0103` のような番号、実行時の例外なら
 *   `System.FormatException` のような型の名前(ランナーが標準エラーに書く名前そのまま)。
 *   警告(CS8602・CS0219 など)は実行を止めないので、補足を付けない(表にも載せない)。
 * - `means` はいつも出す 1 文。`03-hello-world.mdx` の表と言い回しをそろえる。
 * - `means` はその番号のどの出方にも当てはまる言い方にする。`.` やメソッドなど、
 *   当てはまる場合が限られる話は `checks` に置く。
 * - `checks` は「まず確かめる所」に入る問い(3 つまで)。`after` の付いた問いは、
 *   読む順でそのページを読み終えてから(そのページより後のページで)出す。
 *   `from` の付いた問いは、そのページの中から出す。そのページで学ぶ書き方を使わないと
 *   起きない場合(`Substring` の範囲の外など)にだけ使う。学ぶ所より前で出ることがないため。
 *   `after` も `from` も無い問いは日常の言葉だけで書き、どの番号にも 1 つは置く
 *   (コースのページでも何か確かめられるように)。
 * - `learn` は、その番号や例外に最初に出会うページ。`section` はそのページの見出し。
 *   今いるページが学ぶページなら、ページを開き直す代わりにその見出しへ移る(書いたコードと診断を消さないため)。
 * - 学ぶページへのリンクは、候補のうち読む順で今いるページか、もう読んだページを選ぶ。その場で
 *   学べるのに先のページへ送らないため。どの候補にも着いていないページ(`learn` より前のページ、
 *   コース・リファレンス・毎日5問など読む順が決まらないページ)では、`learn` へ送る。
 * - `later` は、学ぶページを替える候補の並び。上から順に見て、着いている最初の 1 つに替わる。
 *   どれにも着いていなければ `learn`。同じ例外が、先に学ぶ書き方でも後で学ぶ書き方でも起きるときに使う。
 *   `message` の付いた候補は、止まった例外の文(ランナーが返すもの)がそれと同じときだけ選ぶ。
 *   同じ型の例外でも原因の違いが文で分かるときに使い、`sample` にその文が出るコードを書く。
 * - 補足は答えではなく、見る場所を示すだけにする。
 * - `english` はコンパイラや例外の英語の文の形(`…` は名前などが入る所)。引く鍵には使わない。
 *   例外の文は出し方で変わるので、`sample` で出る文を書く。
 * - `sample` は、その番号や例外が本当に出るコード。`npm run verify:browser` で確かめる。
 * - `alsoShown` は、同じ型の例外が、教材で学ぶ別の原因で出す英語の文(`english` と `later` の `message` 以外)と、
 *   その文が出る `sample`。一覧のページに載せて検索で見つかるようにするだけで、補足の選び方には使わない
 *   (原因ごとに学ぶページを替えるなら `later` の `message` に書く)。`npm run verify:browser` で文を確かめる。
 *
 * @typedef {{ text: string, after?: string, from?: string }} ErrorCheck
 * @typedef {{ learn: string, section: string, message?: string, sample?: string }} LaterLearn
 * @typedef {{ english: string, sample: string }} AlsoShown
 * @typedef {{ id: string, means: string, checks: ErrorCheck[], learn: string, section: string, later?: LaterLearn[], english: string, sample: string, alsoShown?: AlsoShown[] }} ErrorGuideEntry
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
  {
    id: 'CS0120',
    means: 'この名前は作った物ごとに付いているので、どの物のものかを書く必要があります。',
    checks: [
      { text: "英語の文で `'` に挟まれた名前を、どの物から使うのかが、エラーが指す所に書いてありますか。" },
      { text: '`.` の左が、`new` で作った物を入れた変数ではなく、クラスの名前になっていませんか。', after: 'oop/01-classes' },
      { text: '`static` の付いたメソッドの中で、`static` の付いていない名前をそのまま使っていませんか。', after: 'oop/04-static' },
    ],
    learn: 'oop/04-static',
    section: 'static メソッド',
    english: "An object reference is required for the non-static field, method, or property '…'",
    sample: 'Console.WriteLine(Counter.Count);\n\nclass Counter\n{\n    public int Count = 0;\n}\n',
  },
  {
    id: 'CS0122',
    means: 'この名前は、ここからは使えないように隠されています。',
    checks: [
      { text: "英語の文で `'` に挟まれた名前を作った行を開き、その行の頭に何が書いてあるか見ましたか。" },
      { text: '`private` の名前を、クラスの外から使っていませんか。', after: 'oop/03-properties' },
      { text: '外から使う所なら、代わりに外へ向けて用意されたプロパティやメソッドがありますか。', after: 'oop/03-properties' },
    ],
    learn: 'oop/03-properties',
    section: 'アクセス修飾子とカプセル化',
    english: "'…' is inaccessible due to its protection level",
    sample: 'var tank = new Tank();\nConsole.WriteLine(tank.water);\n\nclass Tank\n{\n    private int water = 0;\n}\n',
  },
  {
    id: 'CS0019',
    means: 'この記号は、この組み合わせの型の値どうしには使えません。',
    checks: [
      { text: '記号の左右のどちらかが、`"` で囲んだ文字になっていませんか。' },
      { text: "英語の文で `'` に挟まれた 2 つ目と 3 つ目の名前（記号の左右の値の型）は、思っていた型ですか。", after: 'get-started/04-variables-and-types' },
      { text: '文字を数に変えてから計算する所が、抜けていませんか。', after: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/06-operators',
    section: '算術演算子',
    english: "Operator '…' cannot be applied to operands of type '…' and '…'",
    sample: 'string text = "5";\nConsole.WriteLine(text - 1);\n',
  },
  {
    id: 'CS8803',
    means: '上から順に動かす文が、`class` などで始まるまとまりより後ろに書かれています。',
    checks: [
      { text: 'エラーが指す行より上に、`class` などで始まるまとまりがありませんか。' },
      { text: 'ファイルの中で、動かす文とクラスを作る所の並び順を、ページの例と比べましたか。', after: 'oop/01-classes' },
    ],
    learn: 'oop/01-classes',
    section: 'クラスを定義して使う',
    english: 'Top-level statements must precede namespace and type declarations.',
    sample: 'class Box\n{\n}\n\nConsole.WriteLine("A");\n',
  },
  // ここから実行時の例外。補足は「標準エラー・実行時例外」の欄に付き、止まった行も添える。
  {
    id: 'System.NullReferenceException',
    means: '何も指していない（`null` の）ものから、中身を使おうとしました。',
    checks: [
      { text: '入力を読む行があるなら、「標準入力」の欄に行を入れてから実行しましたか。' },
      { text: '止まった行で使っている名前に、その前で値を入れていますか。' },
      { text: '「コンパイル診断」に null についての警告（CS8602 など）が出ていたら、その行を見ましたか。', after: 'types/03-nullable' },
    ],
    learn: 'types/03-nullable',
    section: 'null とは何か',
    english: 'Object reference not set to an instance of an object.',
    sample: 'string? name = null;\nConsole.WriteLine(name.Length);\n',
  },
  {
    id: 'System.FormatException',
    // 「文字列」で学ぶ書式(`{number:Q}` など)でも、「型変換」で学ぶ `int.Parse` でも起きる
    means: '文字を数などに読み取るときか、見た目を整えるときに、決まった形に合わない所がありました。',
    checks: [
      { text: '入力を読む行があるなら、「標準入力」の欄の中身を 1 文字ずつ見直しましたか（全角の数字も読めません）。' },
      { text: '`{ }` の中で `:` の右に書いた書式のつづりを、「文字列」のページの書式の表と比べましたか。', from: 'get-started/05-strings' },
      { text: '`int.Parse` などに渡した文字が、空だったり、小数点や数字でない文字を含んだりしていませんか。', from: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/05-strings',
    section: '文字列補間と書式指定',
    later: [
      // 書式のつづりの誤りは、「型変換」に着いた後も「文字列」の書式の表へ送る(例外の文で分かる)
      { learn: 'get-started/05-strings', section: '文字列補間と書式指定', message: 'Format specifier was invalid.',
        sample: 'int number = 42;\nConsole.WriteLine($"{number:Q}");\n' },
      { learn: 'get-started/07-type-conversion', section: '文字列を数値に変える' },
    ],
    english: "The input string '…' was not in a correct format.",
    sample: 'int count = int.Parse("abc");\n',
  },
  {
    id: 'System.IndexOutOfRangeException',
    // 最初に出会うのは「文字列」の `word[0]`。配列を学んだ後は、配列の番号でも起きる
    means: '番号で取り出そうとした場所が、並びの範囲の外でした。',
    checks: [
      { text: '止まった行の `[ ]` の中の番号は、0 から数えていますか（3 個なら 0、1、2）。' },
      { text: '繰り返しの最後の回で、番号がいくつになるか確かめましたか。', after: 'control-flow/03-loops' },
    ],
    learn: 'get-started/05-strings',
    section: '文字列は不変',
    later: [{ learn: 'control-flow/04-arrays', section: '配列の宣言と初期化' }],
    english: 'Index was outside the bounds of the array.',
    sample: 'string word = "Hello";\nConsole.WriteLine(word[5]);\n',
  },
  {
    id: 'System.DivideByZeroException',
    means: '割る数が 0 のまま、割り算か余りの計算をしました。',
    checks: [
      { text: '止まった行の割り算で、右側の値はいくつになっていますか。' },
      { text: '入力から割る数を読んでいるなら、0 を入れていませんか。' },
    ],
    learn: 'get-started/06-operators',
    section: '算術演算子',
    english: 'Attempted to divide by zero.',
    sample: 'int zero = 0;\nConsole.WriteLine(10 / zero);\n',
  },
  {
    id: 'System.InvalidOperationException',
    // 最初に出会うのは「コレクション」の空の Queue・Stack や、foreach の途中で足す・消すこと
    means: '今の状態では、その操作はできません。',
    checks: [
      { text: '止まった行で使っている入れ物は、その時点で空になっていませんか。' },
      { text: '`foreach` で回している最中に、同じ入れ物へ足したり、そこから消したりしていませんか。', from: 'control-flow/05-collections' },
      { text: '`?` の付いた型の変数の `Value` を、値が無いまま読んでいませんか。', after: 'types/03-nullable' },
    ],
    learn: 'control-flow/05-collections',
    section: 'Queue<T> と Stack<T>',
    later: [{ learn: 'control-flow/07-exceptions', section: '状態に合う例外を選ぶ' }],
    english: 'Queue empty.',
    sample: 'var queue = new Queue<int>();\nConsole.WriteLine(queue.Dequeue());\n',
    alsoShown: [
      { english: 'Stack empty.', sample: 'var stack = new Stack<int>();\nConsole.WriteLine(stack.Pop());\n' },
      // foreach で回している最中に、同じリストへ足す・消す
      { english: 'Collection was modified; enumeration operation may not execute.',
        sample: 'var list = new List<int> { 1, 2 };\nforeach (int n in list)\n{\n    list.Add(n);\n}\n' },
      // 値の無い int? の Value を読む
      { english: 'Nullable object must have a value.', sample: 'int? count = null;\nConsole.WriteLine(count.Value);\n' },
      // LINQ の First で、条件に合う物が無い・Max や First で並びが空
      { english: 'Sequence contains no matching element',
        sample: 'int[] numbers = { 1, 2 };\nConsole.WriteLine(numbers.First(n => n > 5));\n' },
      { english: 'Sequence contains no elements', sample: 'int[] numbers = { };\nConsole.WriteLine(numbers.Max());\n' },
      // LINQ の Single で、条件に合う物が2つ以上ある
      { english: 'Sequence contains more than one matching element',
        sample: 'string[] names = { "くるみ", "くるみ" };\nConsole.WriteLine(names.Single(n => n == "くるみ"));\n' },
    ],
  },
  {
    id: 'System.ArgumentOutOfRangeException',
    // 最初に出会うのは「文字列」の `Substring`。リストを学んだ後は、リストの番号でも起きる
    means: '渡した値が、受け取る側の決めた範囲の外でした。',
    checks: [
      { text: '止まった行で、かっこの中に書いた数は、それぞれいくつになっていますか。' },
      { text: '`Substring` なら、始めの位置（0 から数える）から、書いた長さの分だけ文字が残っていますか。', from: 'get-started/05-strings' },
      { text: 'リストの番号は、0 から数えて `Count` より小さい数ですか。', from: 'control-flow/05-collections' },
    ],
    learn: 'get-started/05-strings',
    section: 'よく使うメソッド',
    later: [{ learn: 'control-flow/05-collections', section: 'List<T>: 増減できる配列' }],
    english: "startIndex cannot be larger than length of string. (Parameter '…')",
    sample: 'string word = "Hello";\nConsole.WriteLine(word.Substring(70, 2));\n',
    alsoShown: [
      // Substring の長さが、残りの文字より長い
      { english: "Index and length must refer to a location within the string. (Parameter '…')",
        sample: 'string word = "Hello";\nConsole.WriteLine(word.Substring(2, 9));\n' },
      // Substring の長さが負(IndexOf が見つからずに返した -1 を渡した)
      { english: "length ('…') must be a non-negative value. (Parameter 'length')\nActual value was ….",
        sample: 'string line = "abc";\nint end = line.IndexOf(\'\\n\');\nConsole.WriteLine(line.Substring(0, end));\n' },
      // Substring の始めの位置が負
      { english: "startIndex ('…') must be a non-negative value. (Parameter 'startIndex')\nActual value was ….",
        sample: 'string word = "Hello";\nConsole.WriteLine(word.Substring(-1));\n' },
      // リストの番号が Count 以上
      { english: "Index was out of range. Must be non-negative and less than the size of the collection. (Parameter '…')",
        sample: 'var list = new List<int> { 1 };\nConsole.WriteLine(list[3]);\n' },
      // 自分で throw new ArgumentOutOfRangeException(nameof(…)) と書いた
      { english: "Specified argument was out of the range of valid values. (Parameter '…')",
        sample: 'Check(-1);\n\nvoid Check(int age)\n{\n    if (age < 0) throw new ArgumentOutOfRangeException(nameof(age));\n}\n' },
    ],
  },
  {
    id: 'System.Collections.Generic.KeyNotFoundException',
    means: '`[ ]` で探した見出し（キー）が、辞書の中にありません。',
    checks: [
      { text: '止まった行の `[ ]` に書いた見出しの、つづりと大文字・小文字は、入れたときと同じですか。' },
      { text: 'その見出しで辞書に入れる行は、読む行より前に動いていますか。' },
    ],
    learn: 'control-flow/05-collections',
    section: 'Dictionary<TKey, TValue>: キーで引く辞書',
    english: "The given key '…' was not present in the dictionary.",
    sample: 'var ages = new Dictionary<string, int>();\nConsole.WriteLine(ages["Ann"]);\n',
  },
  {
    id: 'System.InvalidCastException',
    means: '値を、中身と合わない型として取り出そうとしました。',
    checks: [
      { text: '止まった行で、かっこに書いて変えようとした先と、本当に入っている値の種類は合っていますか。' },
      { text: '基底クラスの変数に入っているのは、どの派生クラスのインスタンスですか。', after: 'oop/06-polymorphism' },
    ],
    learn: 'oop/06-polymorphism',
    section: '型の判定とキャスト',
    english: 'Specified cast is not valid.',
    sample: 'Animal pet = new Cat();\nDog dog = (Dog)pet;\nConsole.WriteLine(dog);\n\nclass Animal\n{\n}\n\nclass Dog : Animal\n{\n}\n\nclass Cat : Animal\n{\n}\n',
  },
  {
    id: 'System.OverflowException',
    means: '数が、入れる先の型に収まる範囲を超えました。',
    checks: [
      { text: '入力から数を読んでいるなら、桁が多すぎませんか。' },
      { text: '止まった行の結果が、入れる先の型の範囲（`int` なら約 -21 億〜約 21 億）に収まるか確かめましたか。', after: 'get-started/07-type-conversion' },
    ],
    learn: 'get-started/07-type-conversion',
    section: '桁あふれと checked',
    english: 'Arithmetic operation resulted in an overflow.',
    sample: 'int max = int.MaxValue;\nConsole.WriteLine(checked(max + 1));\n',
    alsoShown: [
      // int.Parse に、int に収まらない桁の数を渡した
      { english: 'Value was either too large or too small for an Int32.', sample: 'int count = int.Parse("99999999999");\nConsole.WriteLine(count);\n' },
    ],
  },
];
