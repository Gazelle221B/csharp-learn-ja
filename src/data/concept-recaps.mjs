import { workshopLessons } from './workshops.mjs';

/**
 * 概念 ID をキーにする。recap は全角 70 字以内の 1〜2 文。
 * example は任意の短いコード。heading は列ごとの見出しの表示文字。
 * 見出しを省くと、学ぶページの先頭へリンクする。
 * @typedef {{ recap: string, example?: string, heading?: Partial<Record<'path' | 'course' | 'unity', string>> }} ConceptRecap
 */

/** @type {Record<string, ConceptRecap>} */
export const conceptRecaps = {
  ...Object.fromEntries(workshopLessons.map(({ id, heading, recap }) => [id, { recap, heading: { path: heading } }])),
  runtime: {
    recap: ".NET は、C# のプログラムを動かす土台です。動かす部分をランタイム、作る道具一式を SDK と呼びます。",
    heading: { path: "C#、.NET、ランタイム、SDK" },
  },
  compile: {
    recap: "書いた指示を実行用の形に訳す作業がコンパイルです。文は ; で終え、文字列は \" で囲みます。",
    example: "Console.WriteLine(\"発車\");",
    heading: { path: "コードが動くまでの流れ", course: "品名を読んで売り場の札を出す" },
  },
  "console-project": {
    recap: "コードと設定をまとめたものがプロジェクトです。文字でやりとりするアプリを作り、dotnet run で動かせます。",
    heading: { path: "コンソールアプリを作って動かす", course: "自分のパソコンで NuGet の道具を追加する" },
  },
  "console-write-line": {
    recap: "Console.WriteLine(...) は、かっこに渡した内容を表示して次の行へ移ります。",
    example: "Console.WriteLine(\"出発\");",
    heading: { path: "1行動かしてみる", course: "品名を読んで売り場の札を出す" },
  },
  "console-write": {
    recap: "Console.Write(...) は、表示した後も同じ行を使います。続けて表示すると、文字が横につながります。",
    example: "Console.Write(\"赤\");\nConsole.Write(\"青\");",
    heading: { path: "改行する WriteLine、しない Write", course: "品名を読んで売り場の札を出す" },
  },
  "console-read-line": {
    recap: "Console.ReadLine() は、入力から文字を1行受け取ります。数字を読んだ場合も、文字列になります。",
    example: "Console.WriteLine(Console.ReadLine());",
    heading: { path: "入力を受け取るプログラム", course: "品名を読んで売り場の札を出す" },
  },
  "top-level": {
    recap: "ファイルに文を直接書くと、上から順に動きます。自分で開始場所を書く場合は Main を使います。",
    example: "Console.WriteLine(\"開始\");",
    heading: { path: "トップレベルステートメント" },
  },
  variables: {
    recap: "値に名前を付けて覚えておけます。「型 名前 = 値;」で作り、あとから = で値を入れ直せます。",
    example: "int count = 4;\ncount = 7;",
    heading: { path: "変数の宣言と代入", course: "品名を読んで売り場の札を出す" },
  },
  "number-types": {
    recap: "整数は int、大きな整数は long を使います。小数は float や double、金額には decimal が向いています。",
    example: "int count = 8;\nlong total = 8000000000;",
    heading: { path: "よく使う型", course: "入力した数字でびんの合計を出す" },
  },
  bool: {
    recap: "「はい・いいえ」のような二つの答えを bool に入れられます。成り立つなら true、そうでなければ false です。",
    example: "bool isOpen = true;",
    heading: { path: "よく使う型", course: "比べた答えを bool に入れる" },
  },
  characters: {
    recap: "char は、'A' のように一重の引用符で囲んだ文字を入れます。絵文字などは、char 一つに収まらない場合があります。",
    example: "char mark = 'B';",
    heading: { path: "よく使う型" },
  },
  "number-literals": {
    recap: "数の末尾の m や f で種類を示し、_ で桁を見やすくできます。先頭を 0x や 0b にすると数の表し方も選べます。",
    example: "decimal price = 2_500m;\nint bits = 0b1100;",
    heading: { path: "リテラル", course: "入力した数字でびんの合計を出す" },
  },
  "type-inference": {
    recap: "型名を var にすると、最初に入れる値から型が決まります。値を入れ直しても、決まった型を使い続けます。",
    example: "var count = 6;\ncount = 9;",
    heading: { path: "var と const" },
  },
  constant: {
    recap: "const を付けると、あとから値を入れ直せない名前を作れます。途中で変わらない数などに使います。",
    example: "const int Seats = 12;",
    heading: { path: "var と const" },
  },
  scope: {
    recap: "変数を使える範囲は、宣言した { } の中です。内側から外側の変数も使えます。",
    example: "{ int count = 3;\n    Console.WriteLine(count); }",
    heading: { path: "スコープ", course: "回数を決めて番号を振る for" },
  },
  "string-concat": {
    recap: "文字列の間に + を書くと、一つにつながります。文字列と数をつなぐと、数も文字として並びます。",
    example: "Console.WriteLine(\"おはよう\" + \"ございます\");",
    heading: { path: "入力を受け取る", course: "入力した数字でびんの合計を出す" },
  },
  interpolation: {
    recap: "文字列の前に $ を付け、{ } に変数を書くと、その値を文の中へ入れられます。",
    example: "int count = 5;\nConsole.WriteLine($\"残り{count}個\");",
    heading: { path: "文字列補間と書式指定", course: "品名を読んで売り場の札を出す" },
  },
  "number-format": {
    recap: "値の後に :F2 などを書くと、表示の桁数を指定できます。小数点などの形は、地域の設定でも変わります。",
    example: "decimal weight = 3.5m;\nConsole.WriteLine($\"{weight:F2}\");",
    heading: { path: "文字列補間と書式指定", course: "受付番号と重さの見た目をそろえる" },
  },
  "invariant-format": {
    recap: "FormattableString.Invariant に補間の式を渡すと、地域設定にかかわらず小数点を . にそろえます。",
    example: "FormattableString.Invariant(\n    $\"{1.5:F2} km\")",
    heading: { path: "用意された約束 INumber<T>", course: "受付番号と重さの見た目をそろえる" },
  },
  "verbatim-strings": {
    recap: "普通の文字列では改行を \\n と書きます。@\"...\" なら、パスなどの \\ をそのまま書けます。",
    example: "string folder = @\"D:\\Photos\";",
    heading: { path: "エスケープと特別な文字列", course: "番号の形をまとめて書く" },
  },
  "raw-strings": {
    recap: "引用符を三つ以上並べて囲むと、\\ や \" をそのまま文字にできます。複数行の文字列も書けます。",
    example: "string label = \"\"\"商品は\"りんご\"です\"\"\";",
    heading: { path: "エスケープと特別な文字列", course: "JSON で届いた在庫を読む" },
  },
  "property-read": {
    recap: "文字列の長さを .Length で読めます。絵文字などは、見た目の1文字が2以上に数えられる場合があります。",
    example: "string word = \"ねこ\";\nConsole.WriteLine(word.Length);",
    heading: { path: "よく使うメソッド", course: "配列を foreach で一つずつ読む" },
  },
  "string-editing": {
    recap: "Trim() で両端の空白を除き、Replace(...) で文字を置き換えた文字列を作れます。",
    example: "string label = \" もも/なし \".Trim();\nlabel = label.Replace(\"/\", \"・\");",
    heading: { path: "よく使うメソッド", course: "札に印刷する文字を整える" },
  },
  "string-operations": {
    recap: "文字を探したり、一部を取り出したり、大文字・小文字を変えたりできます。変更した結果は別の文字列として受け取ります。",
    example: "string word = \"melon\";\nword = word.ToUpper();",
    heading: { path: "よく使うメソッド" },
  },
  split: {
    recap: "Split(...) で、指定した区切りごとに文字列を分けられます。結果は、切り出した順に並びます。",
    example: "var parts = \"春,夏\".Split(\",\");",
    heading: { path: "よく使うメソッド", course: "CSV の見出しとデータを分ける" },
  },
  "split-options": {
    recap: "Split に指定すると、区切りが続く場合などに生まれる空の項目を除けます。空白だけの項目は残ります。",
    example: "string[] parts = \"a  b\".Split(' ',\nStringSplitOptions.RemoveEmptyEntries);",
    heading: { path: "まず、判定に渡せる形にする", course: "問題" },
  },
  "string-join": {
    recap: "並べた文字列の間に区切りを挟み、一つの文字列にまとめます。",
    example: "var parts = \"赤,青\".Split(\",\");\nstring label = string.Join(\"/\", parts);",
    heading: { path: "よく使うメソッド", course: "集計結果を別の CSV に書く" },
  },
  arithmetic: {
    recap: "+、-、*、/ で計算し、% で余りを求めます。整数どうしの割り算では小数部分を捨てます。",
    example: "Console.WriteLine(11 / 4);\nConsole.WriteLine(11 % 4);",
    heading: { path: "算術演算子", course: "満杯の箱と余ったびんを分ける" },
  },
  comparison: {
    recap: "== は等しいか、< や > は大小を調べます。答えは true か false になります。",
    example: "Console.WriteLine(4 == 4);\nConsole.WriteLine(4 < 2);",
    heading: { path: "比較演算子と論理演算子", course: "比べた答えを bool に入れる" },
  },
  logical: {
    recap: "&& は両方、|| は少なくとも一方が成り立つか調べます。左側だけで答えが決まれば右側を飛ばします。",
    example: "int count = 0;\nbool ok = count != 0 && 8 / count > 1;",
    heading: { path: "短絡評価", course: "判断をメソッドにして組み合わせる" },
  },
  "compound-assignment": {
    recap: "+= や -= で、変数の値を使って計算し、その変数に結果を入れ直せます。",
    example: "int total = 3;\ntotal += 4;",
    heading: { path: "代入と複合代入、++ と --", course: "配列を foreach で一つずつ読む" },
  },
  increment: {
    recap: "++ は変数の値を1増やし、-- は1減らします。増減だけなら、一つの文にできます。",
    example: "int count = 2;\ncount++;",
    heading: { path: "代入と複合代入、++ と --", course: "終わるまで受け付ける while" },
  },
  cast: {
    recap: "値を別の型に変えられます。自動で変わらない場合は、(int) のように型名を付けて指定します。",
    example: "double weight = 6.8;\nint whole = (int)weight;",
    heading: { path: "暗黙の変換とキャスト", course: "道具を探して、必要な枚数を計算する" },
  },
  overflow: {
    recap: "整数が型に収まる範囲を超えると桁あふれです。checked ならエラーになり、unchecked なら値が折り返します。",
    example: "int limit = int.MaxValue;\nConsole.WriteLine(unchecked(limit + 1));",
    heading: { path: "桁あふれと checked", course: "数字でも整数に入らないことがある" },
  },
  parse: {
    recap: "数字を表す文字列を数値に変えます。int.Parse なら整数にでき、書き方や範囲が合わないと失敗します。",
    example: "int count = int.Parse(\"24\");\nConsole.WriteLine(count + 1);",
    heading: { path: "文字列を数値に変える", course: "入力した数字でびんの合計を出す" },
  },
  "try-parse": {
    recap: "文字列を数値に変え、できたかを true か false で返します。変換した値は out で指定した変数に入ります。",
    example: "bool ok = int.TryParse(\"24\", out int n);\nConsole.WriteLine(ok);",
    heading: { path: "文字列を数値に変える", course: "TryParse で成功したかを受け取る" },
  },
  "out-argument": {
    recap: "呼び出した処理に結果を入れてもらう変数を、out で指定します。呼び出し後にその値を使えます。",
    example: "int.TryParse(\"24\", out int count);\nConsole.WriteLine(count);",
    heading: { path: "文字列を数値に変える", course: "TryParse で成功したかを受け取る" },
  },
  "to-string": {
    recap: "値の後ろに .ToString() を付けると、その値を表す文字列を作れます。",
    example: "int count = 24;\nstring label = count.ToString();",
    heading: { path: "文字列を数値に変える" },
  },
  if: {
    recap: "if の条件が成り立つときに中の処理を実行します。else を付けると、それ以外のときに実行する処理も書けます。",
    example: "int count = 3;\nif (count > 0) { Console.Write(\"あり\"); }",
    heading: { path: "if と else で二つに分ける", course: "if で案内を切り替える" },
  },
  ternary: {
    recap: "条件 ? 成り立つときの値 : それ以外の値と書き、二つの候補から一つの値を選べます。",
    example: "int count = 3;\nstring label = count > 0 ? \"あり\" : \"なし\";",
    heading: { path: "条件演算子 ?: で値を選ぶ", course: "同じくじ引きを再現する" },
  },
  "switch-statement": {
    recap: "一つの値を case の候補と比べ、実行する処理を選びます。どれにも合わない場合は default で扱えます。",
    example: "switch (2)\n{ case 2: Console.Write(\"二\"); break; }",
    heading: { path: "switch 文の基本" },
  },
  "switch-expression": {
    recap: "値 switch { 候補 => 答え } の形で、候補に合う値を選べます。_ でそれ以外の答えを用意します。",
    example: "int code = 2;\nint n = code switch { 2 => 20, _ => 0 };",
    heading: { path: "switch 式で値を選ぶ", course: "switch 式で選んだ材料の値を決める" },
  },
  loops: {
    recap: "while や for で処理を繰り返せます。do-while は先に一度実行し、continue はその回の残りを飛ばします。",
    example: "for (int n = 1; n <= 3; n++)\n{ Console.WriteLine(n); }",
    heading: { path: "for: 回数が決まった繰り返し", course: "回数を決めて番号を振る for" },
  },
  break: {
    recap: "break を書くと、それを囲む一番内側の繰り返しか switch を終え、囲みの外へ進めます。",
    example: "switch (1) { default: break; }",
    heading: { path: "switch 文の基本", course: "終わるまで受け付ける while" },
  },
  arrays: {
    recap: "同じ型の値を決まった個数だけ並べて持てます。[0] から始まる番号で、一つずつ読み書きします。",
    example: "int[] counts = { 3, 6 };\nConsole.WriteLine(counts[0]);",
    heading: { path: "配列の宣言と初期化", course: "配列を foreach で一つずつ読む" },
  },
  foreach: {
    recap: "並んだ値を一つずつ取り出して、同じ処理を実行します。位置の番号を自分で増やす手間を省けます。",
    example: "int[] ids = { 3, 6 };\nforeach (int n in ids) Console.Write(n);",
    heading: { path: "配列とループ", course: "配列を foreach で一つずつ読む" },
  },
  "array-tools": {
    recap: "^1 で配列の最後を選び、.. で一部分を別の配列にできます。Array.Sort は元の配列を並べ替えます。",
    example: "int[] nums = { 6, 3 };\nArray.Sort(nums);",
    heading: { path: "末尾からの添字と範囲" },
  },
  list: {
    recap: "同じ型の値を並べて持ち、後から追加・削除できます。List<int> なら整数を入れ、Add で追加します。",
    example: "List<int> counts = new List<int>();\ncounts.Add(3);",
    heading: { path: "List<T>: 増減できる配列", course: "増えていく受付表には List" },
  },
  dictionary: {
    recap: "探す目印と値を組にして持てます。辞書の名前[目印] で、その目印に対応する値を読み書きします。",
    example: "Dictionary<string, int> stock =\n    new Dictionary<string, int>();",
    heading: { path: "Dictionary<TKey, TValue>: キーで引く辞書", course: "名前で数を探す Dictionary" },
  },
  "dictionary-lookup": {
    recap: "辞書に目印があるか調べ、見つかれば対応する値を out で受け取れます。あるかどうかは true か false で返ります。",
    example: "var map = new Dictionary<string, int>();\nmap.TryGetValue(\"紙\", out int count);",
    heading: { path: "Dictionary<TKey, TValue>: キーで引く辞書" },
  },
  "collection-types": {
    recap: "HashSet は重複を省けます。Queue は先に入れた順、Stack は後に入れた順に取り出せます。",
    example: "var queue = new Queue<int>();\nqueue.Enqueue(3);",
    heading: { path: "Queue<T> と Stack<T>" },
  },
  "collection-expression": {
    recap: "値を角かっこで囲むと、配列などを短く作れます。何を作るかは代入先の型で決まります。",
    example: "int[] counts = [2, 4, 6];",
    heading: { path: "配列の宣言と初期化" },
  },
  spread: {
    recap: "角かっこの中に .. と入れ物の名前を書くと、その中の値を順に取り込んだ新しい入れ物を作れます。",
    example: "int[] first = [2, 4];\nint[] all = [..first, 6];",
    heading: { path: "コレクション式とスプレッド" },
  },
  methods: {
    recap: "処理をまとめて名前を付けると、値を渡して何度も呼べます。計算した結果は return で呼んだ場所へ返します。",
    example: "int Twice(int n) { return n * 2; }\nConsole.WriteLine(Twice(6));",
    heading: { path: "メソッドの定義と呼び出し", course: "箱を数える処理に名前を付ける" },
  },
  void: {
    recap: "値を返さず、表示などの仕事をする処理には void を付けます。呼び出すと、その仕事だけを実行します。",
    example: "void Show() { Console.Write(\"開始\"); }\nShow();",
    heading: { path: "メソッドの定義と呼び出し", course: "小さな確認関数を作る" },
  },
  "named-arguments": {
    recap: "名前に続けて値を書くと、渡す値の役割が分かります。受け取り側に初期値を書けば、その値は省略できます。",
    example: "int Twice(int n = 1) { return n * 2; }\nConsole.WriteLine(Twice(n: 3));",
    heading: { path: "省略可能な引数と名前付き引数", course: "自分のパソコンで NuGet の道具を追加する" },
  },
  params: {
    recap: "受け取る値の型や数を変えて、同名の処理を用意できます。最後の配列に params を付けると、値を何個でも渡せます。",
    example: "int Count(params int[] values)\n{ return values.Length; }",
    heading: { path: "引数の数が決まっていない: params" },
  },
  "expression-body": {
    recap: "式が一つなら、波かっこと return の代わりに => で書けます。読むたびに計算する値にも使えます。",
    example: "int Triple(int n) => n * 3;",
    heading: { path: "式形式とローカル関数", course: "作ったときに必要な値をそろえる" },
  },
  recursion: {
    recap: "処理の中から自分自身を呼び、残りの計算を任せられます。呼ぶたびに終わる条件へ近づけます。",
    example: "int SumTo(int n) { if (n <= 0) return 0;\n    return n + SumTo(n - 1); }",
    heading: { path: "再帰" },
  },
  exceptions: {
    recap: "実行中に起きる問題に備え、try に処理を書きます。指定した問題が起きたときの対処を catch に書けます。",
    example: "try { int.Parse(\"空\"); }\ncatch (FormatException) { return; }",
    heading: { path: "try / catch で受け止める", course: "try と catch で案内を出す" },
  },
  "finally-filter": {
    recap: "finally には、try を抜けるときの後片付けを書きます。catch に when を足すと、対処する条件を絞れます。",
    example: "try { Console.WriteLine(\"作業\"); }\nfinally { Console.WriteLine(\"終了\"); }",
    heading: { path: "finally で後片付けをする" },
  },
  throw: {
    recap: "throw で処理を続けられない問題を知らせます。catch の中で throw; と書くと、同じ問題を伝え直せます。",
    example: "throw new ArgumentOutOfRangeException();",
    heading: { path: "throw で例外を発生させる", course: "問題" },
  },
  "get-type": {
    recap: "値に .GetType() を付けると、実際にどの型なのか調べられます。続けて .Name を読むと型名が分かります。",
    example: "int count = 3;\nConsole.WriteLine(count.GetType().Name);",
    heading: { path: "try / catch で受け止める" },
  },
  class: {
    recap: "class で関連する値と処理の設計図を書けます。new で作った一つひとつが、自分用の値を持ちます。",
    example: "Box box = new Box();\nclass Box { int count; }",
    heading: { path: "クラスを定義して使う", course: "クラスでカードの形を決める" },
  },
  "reference-types": {
    recap: "配列を別の変数に代入すると、二つの名前で同じ配列を扱います。片方で中身を変えると、もう片方にも変更が見えます。",
    example: "int[] a = { 2 }; int[] b = a;\nb[0] = 7; // a[0]も7になります",
    heading: { path: "配列を扱う便利なメソッド", course: "クラスでカードの形を決める" },
  },
  constructors: {
    recap: "new で作るときに値を渡し、準備できます。準備の処理にはクラスと同じ名前を付けて書きます。",
    example: "class Box { public int Size;\npublic Box(int n) { Size = n; } }",
    heading: { path: "コンストラクターとは", course: "作ったときに必要な値をそろえる" },
  },
  this: {
    recap: "this は今扱っている自分自身を指します。: this(...) と書くと、同じクラスの別の準備処理を先に呼べます。",
    example: "this.Count = count;",
    heading: { path: "this でフィールドを指す" },
  },
  "object-initializers": {
    recap: "new の後ろに波かっこで設定を並べると、作るときに値を入れられます。指定した値は準備の処理の後に入ります。",
    example: "Box box = new Box { Count = 3 };\nclass Box { public int Count; }",
    heading: { path: "オブジェクト初期化子" },
  },
  "primary-constructors": {
    recap: "クラス名の直後にかっこを書くと、作るときに値を受け取れます。保ちたい値は readonly 付きの欄に保存できます。",
    example: "class Box(int n)\n{ public readonly int Size = n; }",
    heading: { path: "プライマリコンストラクター" },
  },
  public: {
    recap: "クラスの中の値や処理に public を付けると、クラスの外からも名前を指定して使えます。",
    example: "public int Count;",
    heading: { path: "インスタンスは別々の状態を持つ", course: "ローカルで xUnit を試す" },
  },
  access: {
    recap: "private で外から直接使えないようにし、決めた操作で値を守れます。internal は一緒に作った範囲に公開します。",
    example: "private int count;",
    heading: { path: "アクセス修飾子とカプセル化", course: "ローカルで xUnit を試す" },
  },
  protected: {
    recap: "protected を付けると、そのクラスと、それをもとに作ったクラスの中から使えます。",
    example: "class Box { protected int count; }",
    heading: { path: "アクセス修飾子とカプセル化" },
  },
  properties: {
    recap: "値を読み書きする入り口を作れます。get は読むとき、set は書くときの処理を決めます。",
    example: "public int Count { get; set; }",
    heading: { path: "プロパティ", course: "クラスでカードの形を決める" },
  },
  "required-init-field": {
    recap: "init は作るときだけの設定、required は設定必須の印です。field でその値の保存先を使えます。",
    example: "public required string Name\n{ get; init; }",
    heading: { path: "自動実装プロパティ、init、required" },
  },
  "math-clamp": {
    recap: "Math.Clamp に値、下限、上限を渡すと、範囲に収められます。範囲外なら近い方の端の値を返します。",
    example: "int count = Math.Clamp(15, 0, 10);",
    heading: { path: "field キーワード(C# 14)", course: "スタンプの数を範囲に収める" },
  },
  static: {
    recap: "static を付けると、値や処理をクラス全体で使えます。new で一つずつ作らず、クラス名に続けて呼べます。",
    example: "static int Twice(int n)\n{ return n * 2; }",
    heading: { course: "staticで全体に共通する決まりを書く" },
  },
  math: {
    recap: "Math に数を渡すと、大小の比較や端数の切り上げなどの計算ができます。",
    example: "double sheets = Math.Ceiling(17 / 6.0);",
    heading: { path: "static クラス", course: "道具を探して、必要な枚数を計算する" },
  },
  "math-round": {
    recap: "Math.Round で小数を丸めます。丸め方を指定しないと、ちょうど中間の値は末尾が偶数になる方へ丸めます。",
    example: "decimal n = Math.Round(2.25m, 1);",
    heading: { path: "暗黙の変換とキャスト", course: "ヒント" },
  },
  inheritance: {
    recap: "元のクラスの値や処理を受け継ぎ、違う部分を足せます。クラス名の後ろに「: 元のクラス名」と書きます。",
    example: "class Cup { }\nclass Mug : Cup { }",
    heading: { path: "基底クラスと派生クラス", course: "継承で共通部分を受け継ぐ" },
  },
  "sealed-object": {
    recap: "sealed を付けると、そのクラスを受け継げなくなります。どのクラスも最後は object を土台にします。",
    example: "sealed class Stamp { }",
    heading: { path: "sealed と object" },
  },
  override: {
    recap: "元の処理に virtual、受け継ぐ側に override を付けると、実際に作った種類に合う処理が呼ばれます。",
    example: "public override string ToString()\n{ return \"受付票\"; }",
    heading: { path: "virtual と override", course: "継承で共通部分を受け継ぐ" },
  },
  abstract: {
    recap: "abstract を付けると、受け継ぐ側に処理の中身を任せられます。作るときは受け継いだクラスを指定します。",
    example: "abstract class Shape\n{ public abstract double Area(); }",
    heading: { path: "抽象クラスと abstract メソッド" },
  },
  "type-test": {
    recap: "is で値の種類を確かめ、合えばその種類の変数で使えます。as は、その種類で扱えないと null を返します。",
    example: "object value = \"空\";\nif (value is string s) Console.Write(s);",
    heading: { path: "型の判定とキャスト" },
  },
  interfaces: {
    recap: "interface に共通してできる操作を書き、使うクラス側で処理を用意します。別々の種類を同じ操作で扱えます。",
    example: "interface IOpen { void Open(); }",
    heading: { path: "インターフェースを定義して実装する" },
  },
  enumerables: {
    recap: "IEnumerable<T> は、値を一つずつ取り出せる並びを表します。配列もリストも同じ形で受け取れます。",
    example: "IEnumerable<int> items = new int[] { 2, 5 };",
    heading: { path: "IEnumerable<T>", course: "結果を取り出すタイミングを決める" },
  },
  "generic-declaration": {
    recap: "クラス名などに <T> を付けると、扱う値の型を後から選べます。T の場所に int などを指定して使います。",
    example: "class Holder<T> { public T Value; }",
    heading: { path: "ジェネリッククラス" },
  },
  "generic-constraint": {
    recap: "where T : 条件と書くと、T に指定できる型を絞れます。条件を満たす型に共通する操作を使えます。",
    example: "class Holder<T> where T : class { }",
    heading: { path: "型パラメーターの制約" },
  },
  variance: {
    recap: "out T は取り出すだけ、in T は受け取るだけの約束です。犬の箱を、動物の箱として使えます。",
    example: "interface IReadBox<out T> { T Read(); }",
    heading: { path: "型パラメーターの out と in" },
  },
  typeof: {
    recap: "typeof(型名) で、その型についての情報を取り出せます。Name を読むと型の名前が分かります。",
    example: "Console.WriteLine(typeof(int).Name);",
    heading: { path: "ジェネリッククラス" },
  },
  namespace: {
    recap: "namespace で型を名前ごとに整理できます。using にその名前を書くと、中の型を短い名前で使えます。",
    example: "using System.Text;",
    heading: { path: "名前空間で型をまとめる", course: "JSON で届いた在庫を読む" },
  },
  "using-static-alias": {
    recap: "using static でクラス名を省いて呼べます。using で型に短い別名を付けることもできます。",
    example: "using static System.Math;\nusing Text = System.String;",
    heading: { path: "using の使い方" },
  },
  partial: {
    recap: "同じクラスの宣言に partial を付けると、複数の場所に分けて書けます。実行前に一つのクラスにまとまります。",
    example: "partial class Note { public int Pages; }\npartial class Note { public int Count; }",
    heading: { path: "partial クラス" },
  },
  struct: {
    recap: "struct で座標などをひとまとめにできます。代入すると中身をコピーし、readonly を付けると変更を防げます。",
    example: "struct Point { public int X, Y; }",
    heading: { path: "struct を定義する" },
  },
  "defensive-copy": {
    recap: "in で渡した struct は、中身を変えるかもしれないメソッドを呼ぶと写しの上で動きます。readonly を付けると防げます。",
    example: "public readonly string Show() => Name;",
    heading: { path: "in で起きる隠れたコピー" },
  },
  "reference-arguments": {
    recap: "呼び出すときに ref を付けると、渡した変数の値を処理の中から書き換えられます。",
    example: "int[] values = { 4, 6 };\nArray.Resize(ref values, 3);",
    heading: { path: "配列を扱う便利なメソッド" },
  },
  "default-value": {
    recap: "default で、型ごとに決まった値を使えます。数値なら 0、bool なら false です。",
    example: "int count = default;\nbool ready = default;",
    heading: { path: "既定値 default" },
  },
  enum: {
    recap: "enum で、状態などを表す名前の一覧を作れます。「型名.名前」と書いて、選んだ値を使います。",
    example: "State state = State.Ready;\nenum State { Ready, Busy }",
    heading: { path: "enum の定義と使い方", course: "決まった状態には列挙型を使う" },
  },
  flags: {
    recap: "1、2、4 のような値を | で組み合わせます。[Flags] で複数を選べる型だと示します。",
    example: "Mode mode = Mode.Read | Mode.Write;\n[Flags] enum Mode { Read=1, Write=2 }",
    heading: { path: "[Flags]: 複数の値を組み合わせる" },
  },
  "enum-api": {
    recap: "Enum.Parse で文字列を列挙型の値に変えます。TryParse なら、変換できたかも分かります。",
    example: "Day day = Enum.Parse<Day>(\"Rest\");\nenum Day { Work, Rest }",
    heading: { path: "文字列から enum へ変換する", course: "問題" },
  },
  null: {
    recap: "null は、値が入っていない状態を表します。ReadLine は読む行が尽きると null を返します。",
    example: "Console.ReadLine(); // 行が尽きると null",
    heading: { path: "入力を受け取る", course: "品名を読んで売り場の札を出す" },
  },
  "nullable-reference": {
    recap: "string? のように ? を付けると、文字列のほかに null も入る可能性があることを示せます。",
    example: "string? text = Console.ReadLine();",
    heading: { path: "入力を受け取る", course: "正しい入力まで聞き直す" },
  },
  "nullable-value": {
    recap: "int? と書くと、整数と null の両方を入れられます。0 と、まだ値がない状態を区別できます。",
    example: "int? score = null;",
    heading: { path: "null 許容値型 int?" },
  },
  "null-coalescing": {
    recap: "?? の左が null なら右の値を使います。左に値があれば、その値をそのまま使います。",
    example: "string name = Console.ReadLine() ?? \"\";",
    heading: { path: "null を安全に扱う演算子", course: "品名を読んで売り場の札を出す" },
  },
  "null-operators": {
    recap: "?. は null なら操作を飛ばし、??= は null のときだけ代入します。! は null の警告だけを消します。",
    example: "string? title = null;\nConsole.WriteLine(title?.Length);",
    heading: { path: "null を安全に扱う演算子" },
  },
  "null-flow-attributes": {
    recap: "[NotNullWhen(true)] は、true を返したとき引数が null でないと伝えます。if の中の警告が消えます。",
    example: "bool TryFind([NotNullWhen(true)]\n    out string? place)",
    heading: { path: "「見つかったら null ではない」を伝える" },
  },
  tuple: {
    recap: "複数の値をかっこでまとめて、一組として扱えます。取り出すときも、かっこに変数を並べて一度に受け取れます。",
    example: "(string, int) item = (\"鉛筆\", 80);\nvar (name, price) = item;",
    heading: { path: "タプルを作る" },
  },
  record: {
    recap: "record で、中身の値を比べられるデータの型を短く作れます。with で一部を変えた新しいデータも作れます。",
    example: "record Ticket(string Name, int Price);",
    heading: { path: "record を定義する", course: "recordで予定の値をまとめる" },
  },
  patterns: {
    recap: "is や switch に、値の範囲や中身の条件を書いて調べられます。and や or で条件を組み合わせられます。",
    example: "int count = 4;\nbool few = count is >= 1 and <= 5;",
    heading: { path: "型・定数・関係・論理のパターン", course: "値の範囲や中身で案内を変える" },
  },
  equality: {
    recap: "Equals で「同じ」とする基準を決めます。同じ値には、検索の目印となる GetHashCode の数もそろえます。",
    example: "Console.WriteLine(\"青\".Equals(\"青\"));",
    heading: { path: "Equals と GetHashCode はセットで" },
  },
  "operator-overload": {
    recap: "operator で自作の型の足し算などを決められます。this[...] を定義すると、角かっこで値を扱えます。",
    example: "public static Num operator +(Num a,\n    Num b) => new Num(a.N + b.N);",
    heading: { path: "演算子のオーバーロード" },
  },
  "generic-math": {
    recap: "static abstract で + なども約束にできます。INumber<T> を条件にすると、数の種類を問わず計算できます。",
    example: "T Add<T>(T a, T b)\n    where T : INumber<T> => a + b;",
    heading: { path: "数の種類を問わない計算" },
  },
  delegates: {
    recap: "後で呼ぶ処理を変数に入れて渡せます。値を返すなら Func、返さないなら Action で、受け渡す値の型を決めます。",
    example: "Action<string> show = Console.WriteLine;\nshow(\"確認しました\");",
    heading: { path: "関数を値として扱う" },
  },
  lambda: {
    recap: "その場で使う短い処理を、名前を付けずに書けます。=> の左に受け取る値、右にその値を使う処理を書きます。",
    example: "var next = (int n) => n + 1;\nConsole.WriteLine(next(4));",
    heading: { path: "ラムダ式の書き方", course: "一覧から名前を取り出す" },
  },
  "capture-method-group": {
    recap: "ラムダ式は外側の変数の、その時点の値を使えます。既存のメソッドは名前だけで渡せます。",
    example: "int extra = 3;\nFunc<int, int> add = n => n + extra;",
    heading: { path: "変数のキャプチャ" },
  },
  events: {
    recap: "event で、何かが起きたときに登録先へ知らせられます。+= で通知先を登録し、-= で解除します。",
    example: "public event EventHandler? Changed;",
    heading: { path: "イベントの基本形" },
  },
  "extension-method": {
    recap: "既存の型の値に、ドットで続けて呼べる処理を足せます。static クラスのメソッドで、最初の引数に this を付けます。",
    example: "public static int Twice(this int n)\n    => n * 2;",
    heading: { path: "拡張メソッドを書く" },
  },
  yield: {
    recap: "yield return で値を一つ渡して休み、次を求められると続きから動きます。yield break で終了します。",
    example: "IEnumerable<int> Numbers()\n{ yield return 8; yield break; }",
    heading: { path: "yield return でイテレーターを書く" },
  },
  "deferred-execution": {
    recap: "値を取り出すときまで、計算や条件の確認を待つ仕組みです。必要な分だけ処理し、取り出す時点の値を使えます。",
    heading: { path: "遅延評価", course: "結果を取り出すタイミングを決める" },
  },
  linq: {
    recap: "一覧から条件に合うものを選び、値の取り出しや並べ替え、合計などができます。Where などをドットでつないで書きます。",
    example: "int[] scores = { 5, 8, 3 };\nvar chosen = scores.Where(n => n > 4);",
    heading: { path: "Where と Select", course: "一覧から名前を取り出す" },
  },
  "advanced-linq": {
    recap: "GroupBy で同じ目印ごとにまとめ、Join で二つの一覧をつなげられます。from から始める書き方も使えます。",
    example: "int[] numbers = { 1, 2, 1 };\nvar groups = numbers.GroupBy(n => n);",
    heading: { path: "GroupBy でまとめる" },
  },
  "anonymous-type": {
    recap: "new { 項目名 = 値 } で、型の名前を決めずに複数の値をまとめられます。項目は作成後に読み取れます。",
    example: "var note = new { Text = \"集合\", Day = 4 };",
    heading: { path: "GroupBy でまとめる" },
  },
  "garbage-collection": {
    recap: "どこからも使えなくなったデータの保存場所を、自動で回収して再利用します。回収する時期は .NET が決めます。",
    heading: { path: "ガベージコレクションが面倒を見るもの、見ないもの" },
  },
  dispose: {
    recap: "Dispose を呼ぶと、開いたファイルなどを片付けられます。IDisposable は、その片付けを用意する約束です。",
    example: "var w = new System.IO.StringWriter();\nw.Dispose();",
    heading: { path: "IDisposable と Dispose" },
  },
  "using-statement": {
    recap: "using (...) の中で使うものを指定すると、中かっこを抜けるときに片付けられます。例外で抜ける場合も同じです。",
    example: "using (writer)\n{ writer.WriteLine(\"準備中\"); }",
    heading: { path: "using 文で確実に片付ける", course: "using で閉じる場所を決める" },
  },
  "using-declaration": {
    recap: "変数の宣言に using を付けると、その変数を使える範囲の終わりで片付けられます。専用の中かっこを省けます。",
    example: "using var writer = source;",
    heading: { path: "using 宣言でもっと簡潔に", course: "JSON で届いた在庫を読む" },
  },
  "async-await": {
    recap: "async を付けたメソッドで、待つ処理に await を付けます。待つ間は別の処理が進められ、完了すると続きが動きます。",
    example: "await Task.Delay(10);\nConsole.WriteLine(\"待ち終わりました\");",
    heading: { path: "await の前後で何が起きるか", course: "読み込みが終わるのを await で待つ" },
  },
  "task-composition": {
    recap: "先に始めた複数の処理をまとめて待てます。WhenAll は全ての完了、WhenAny は最初の一つの完了を待ちます。",
    example: "await Task.WhenAll(\n    Task.Delay(10), Task.Delay(20));",
    heading: { path: "複数の Task を扱う: WhenAll と WhenAny" },
  },
  "async-streams": {
    recap: "await foreach で届く値を一つずつ待って受け取れます。await using なら、後片付けの完了も待てます。",
    example: "await foreach (int n in ReadAsync())\n    Console.WriteLine(n);",
    heading: { path: "非同期ストリームとは" },
  },
  cancellation: {
    recap: "CancellationToken で中止の依頼を伝えます。処理側が依頼を確認して止まる仕組みです。",
    example: "CancellationToken token = source.Token;\nsource.Cancel();",
    heading: { path: "CancellationToken で処理を途中でやめる" },
  },
  "span": {
    recap: "元の並びの一部分を指す窓です。窓から値を書き換えると、元の並びの同じ場所も変わります。",
    example: "Span<int> window = numbers.AsSpan(1, 2);",
    heading: { path: "最小の例 — 元の配列を指す窓" },
  },
  "readonly-span": {
    recap: "元の並びの一部分を読む窓です。元の文字をコピーせずに、必要な範囲を読めます。",
    heading: { path: "読むだけの窓で数字を取り出す" },
  },
  "stackalloc": {
    recap: "その場で使い切る小さな作業場所を取り、Span で使えます。読み取る前に使う場所へ値を書きます。",
    heading: { path: "その場で終わる小さな作業場所" },
  },
  "memory": {
    recap: "元の並びの一部分を覚えておけます。待ち時間をまたいで持っておき、必要なときに Span を作れます。",
    heading: { path: "待った後も使いたいとき" },
  },
  "ref-struct": {
    recap: "値を使う場所を制限する型です。クラスの中に保存したり、await をまたいでその値を使ったりできません。",
    heading: { path: "窓を持つ型を作る" },
  },
  "stopwatch": {
    recap: "計りたい処理の直前に始め、直後に止めます。何回か測り、結果が同じ仕事の時間を比べます。",
    heading: { path: "気をつけること — 速くなったかを測る" },
  },
  "reflection": {
    recap: "実行中に型の項目名や型を調べるしくみです。項目の名前を先に並べておく手間を減らせます。",
    example: "var properties = typeof(LoanCard).GetProperties();",
    heading: { path: "GetProperties で項目を取り出す" },
  },
  "custom-attribute": {
    recap: "属性は型や項目に付けられる目印です。Attribute を引き継いで、読み取れる目印を自分で作れます。",
    heading: { path: "属性を定義する" },
  },
  "trimming": {
    recap: "配るアプリを軽くするため、使っていないと判断された部分を取り除きます。実行中に探す項目には注意します。",
    heading: { path: "気をつけること — 調べる手間と配布時の変化" },
  },
  "source-generator": {
    recap: "コードを実行できる形に直す途中で働きます。目印などを読み取り、不足する C# のコードを書き足します。",
    heading: { path: "なぜ必要か — 決まりが変わるたびに二か所を直す" },
  },
  "partial-method": {
    recap: "メソッドの名前を書く行と、中身を書く行を別々に置けます。両方に partial を付けます。",
    heading: { path: "最小の例 — 名前を書いて中身を別の場所に置く" },
  },
  "generated-regex": {
    recap: "文字の並びの決まりを属性に書くと、その決まりを調べるメソッドの中身が実行前に用意されます。",
    heading: { path: "札の確認に使うコードを生成する" },
  },
  "json-source-generation": {
    recap: "JSON にする型を目印で指定すると、名前や型など、書き出す項目の情報を実行前に用意できます。",
    heading: { path: "JSON に書き出す項目を先に伝える" },
  },
  "library-import": {
    recap: ".NET の外にある関数を指定する目印です。値を渡して結果を受け取る処理が実行前に用意されます。",
    heading: { path: "外にある関数への橋渡しも作れる" },
  },
  "incremental-generator": {
    recap: "コードを作る仕事を組み立てる道具です。入力が変わらない工程では、前の結果を使い回せます。",
    heading: { path: "自分のジェネレーターで受付の札を作る" },
  },
  "unsafe": {
    recap: "保存場所を直接扱うなど、一部の安全確認を自分で引き受ける範囲に付ける目印です。",
    heading: { path: "最小の例 — 保存場所を直接指す" },
  },
  "pointer": {
    recap: "値が置かれている場所を持ちます。その場所を使って、中の値を読み取ったり書き換えたりできます。",
    heading: { path: "最小の例 — 保存場所を直接指す" },
  },
  "fixed": {
    recap: "配列などの置き場所を、中かっこの間だけ動かないようにします。その間に住所を使います。",
    heading: { path: "配列の住所を使う間は fixed で止める" },
  },
  "dll-import": {
    recap: ".NET の外にある部品の名前と、呼びたい関数の名前を伝える目印です。",
    heading: { path: "LibraryImport で外の関数を呼ぶ" },
  },
  "marshal": {
    recap: "C# と外の関数の間で値を受け渡す道具です。外に渡す値が何バイトになるかも調べられます。",
    heading: { path: "まず C# の範囲で値と長さを確かめる" },
  },
  "bit-converter": {
    recap: "数とバイトの並びを行き来できます。外から受け取るデータは、バイトの順番も確かめます。",
    heading: { path: "まず C# の範囲で値と長さを確かめる" },
  },
  "calling-convention": {
    recap: "外の関数と値をやり取りする約束です。呼ぶ側と呼ばれる側が同じ約束を使います。",
    heading: { path: "LibraryImport で外の関数を呼ぶ" },
  },
  "threads": {
    recap: "プログラムの中で命令を順番に進める道筋です。複数あれば、別々の仕事が同じ時間に進められます。",
    heading: { path: "なぜ必要か — 仕事を分けると困る場面" },
  },
  "task-run": {
    recap: "渡した処理を実行に回します。結果を使いたいときは、返ってきた Task を await で待ちます。",
    example: "int area = await Task.Run(() => 4 * 7);",
    heading: { path: "Task.Run で計算を頼む" },
  },
  "parallel-for": {
    recap: "繰り返しを分担して実行します。何番目の回から終わるかに頼らなくてもよい計算に使います。",
    heading: { path: "Parallel.For で独立した計算を分ける" },
  },
  "data-race": {
    recap: "同じ場所を複数の仕事が読み書きし、進む順番によって更新が消えるなど、結果が変わることがあります。",
    heading: { path: "まず更新が失われる隙間を見る" },
  },
  "lock": {
    recap: "同じ鍵を使う仕事を順番に通します。先の仕事が中かっこから出るまで、次の仕事は待ちます。",
    heading: { path: "lock で順番を守る" },
  },
  "threading-lock": {
    recap: "lock に渡すための鍵です。同じデータを守る仕事には、同じ Lock を渡します。",
    heading: { path: "lock で順番を守る" },
  },
  "interlocked": {
    recap: "数を一つ増やす仕事などを、ほかの仕事が途中に割り込めない形で実行します。",
    heading: { path: "Interlocked で1つの数を更新する" },
  },
  "concurrent-dictionary": {
    recap: "複数の仕事が使える辞書です。AddOrUpdate で、項目がなければ追加し、あれば値を更新します。",
    heading: { path: "ConcurrentDictionary で名前別に数える" },
  },
  "deadlock": {
    recap: "仕事どうしが、相手が持っている鍵を待って止まることです。複数の鍵は全員が同じ順に取ります。",
    heading: { path: "気をつけること — 待ち合ったままにしない" },
  },
  "immutable-collections": {
    recap: "作った後に並びを変えられません。Add などは元を残し、足した後の新しい版を返します。",
    example: "ImmutableList<string> winter = tools.Add(\"毛布\");",
    heading: { path: "変更できない一覧 — 直すたびに新しい版を作る" },
  },
  "frozen-collections": {
    recap: "作るときに手間をかけ、探しやすい形に整えます。一度作り、その後に何度も探す表に向いています。",
    example: "var catalog = draft.ToFrozenDictionary();",
    heading: { path: "FrozenDictionary で早見表を作る" },
  },
  "string-builder": {
    recap: "書き足せる下書き帳です。何度も文字をつなぐ繰り返しで使い、最後に ToString で文字列にします。",
    example: "memo.AppendLine(\"ベガ\");",
    heading: { path: "StringBuilder — 文字列を少しずつ組み立てる" },
  },
  "string-comparison": {
    recap: "文字列の比べ方を指定します。合言葉などは、大文字と小文字を区別するかを決めて Ordinal の仲間を選びます。",
    example: "string.Equals(saved, typed, StringComparison.OrdinalIgnoreCase)",
    heading: { path: "StringComparison — 何を「同じ」とみなすか決める" },
  },
  "date-and-time-types": {
    recap: "日付は DateOnly、時刻は TimeOnly、長さは TimeSpan で表せます。全体の分は TotalMinutes で読みます。",
    example: "var day = new DateOnly(2027, 1, 31);",
    heading: { path: "日付・時刻・長さを分ける" },
  },
  "date-time-offset": {
    recap: "日付と時刻に、共通の時刻 UTC からのずれを添えます。場所の違う時計が同じ瞬間を指すか比べられます。",
    example: "DateTimeOffset utc = tokyo.ToUniversalTime();",
    heading: { path: "DateTimeOffset — 場所の違う時計をそろえる" },
  },
  "http-client": {
    recap: "ほかのコンピューターへ問い合わせを送る窓口です。new HttpClient() を問い合わせのたびに書かず、1 つを使い回します。",
    example: "string answer = await client.GetStringAsync(url);",
    heading: { path: "HttpClient は使い回す" },
  },
  "http-status-code": {
    recap: "返事の番号が 200〜299 なら成功です。例外の StatusCode が null なら番号が付いていません。回線の不通はその一例です。",
    example: "if (!response.IsSuccessStatusCode) { return \"失敗\"; }",
    heading: { path: "失敗を 2 つに分ける" },
  },
  "http-timeout": {
    recap: "時間切れも取りやめも、取り消しの例外です。自分の合図と中の TimeoutException を見て、違えば呼んだ側へ渡します。",
    example: "bool timedOut = ex.InnerException is TimeoutException;",
    heading: { path: "待つのをやめる — 時間切れと取りやめ" },
  },
  "json-deserialize": {
    recap: "JSON の文字列を、指定した C# の型に直します。項目の名前の決まりはオプションでそろえます。",
    example: "var report = JsonSerializer.Deserialize<SkyReport>(json, options);",
    heading: { path: "JsonSerializer — 届いた文字を型に直す" },
  },
  "json-missing-values": {
    recap: "既定では欠けた項目を例外にしません。欠けを断るなら required、? のない項目に書かれた null を断るなら設定を加えます。",
    example: "public required int Cloud { get; init; }",
    heading: { path: "欠けた項目と null を見つける" },
  },
  "await-continuation": {
    recap: "未完了なら、次の手順の番号と変数を控えて戻ります。終わると、登録した続きが番号の所から始まります。",
    heading: { path: "続きを覚える — 手順の番号と変数を控える" },
  },
  "synchronization-context": {
    recap: "await の続きを入れる受付箱です。画面のあるアプリの多くにはあり、コンソールアプリには初めはありません。",
    heading: { path: "SynchronizationContext — 続きを入れる受付箱" },
  },
  "configure-await": {
    recap: "false にした await は、止まるときに元の行き先を控えません。別のスレッドへ移す命令ではありません。",
    example: "await delivery.ConfigureAwait(false);",
    heading: { path: "ConfigureAwait(false) — 元の行き先を控えない" },
  },
  "async-local": {
    recap: "流れごとに持つ値です。await の先へ付いていきますが、async メソッド内で入れ替えても呼んだ側へ戻りません。",
    example: "var tag = new AsyncLocal<string?>();",
    heading: { path: "値を運ぶ — AsyncLocal で流れごとに持つ" },
  },
  "value-task": {
    recap: "すぐ返せる結果を軽く渡す型です。結果の受け取り方は 1 つ選んで 1 回だけ使い、AsTask() 後は返された Task を使います。",
    example: "int price = await PriceAsync(\"ベル\");",
    heading: { path: "ValueTask — すぐ返せる結果を軽く渡す" },
  },
  "semaphore-slim": {
    recap: "同時に入れる数を絞ります。WaitAsync で入り、使い終えたら finally の中の Release で場所を返します。",
    example: "await ovens.WaitAsync();",
    heading: { path: "SemaphoreSlim — 同時に入れる数を絞る" },
  },
  channel: {
    recap: "作る側と使う側をつなぐベルトです。容量を決めると置ける数を制限でき、既定なら満杯の WriteAsync は空くまで待ちます。",
    example: "var belt = Channel.CreateBounded<string>(2);",
    heading: { path: "Channel — 作る側と使う側をつなぐ" },
  },
  "thread-pool": {
    recap: "使い回すスレッドの控室です。係員を止めて待つと、ほかの仕事が列で待たされます。待つなら await にします。",
    heading: { path: "ThreadPool — 係員の控室を使い回す" },
  },
  "parallel-foreach-async": {
    recap: "await のある処理は ForEachAsync で手分けします。ForEach に async を渡すと、終わるのを待ちません。",
    example: "await Parallel.ForEachAsync(shops, options, async (shop, token) => { await AskAsync(shop); });",
    heading: { path: "待つ仕事は ForEachAsync" },
  },
  plinq: {
    recap: "LINQ の計算を手分けします。速くなるとは限りません。元の順番が要るなら AsOrdered も付けます。",
    example: "int count = numbers.AsParallel().Count(IsPrime);",
    heading: { path: "重い計算を手分けする — PLINQ" },
  },
  "expression-tree": {
    recap: "引数と戻り値の型が合い、本体が式ツリーにできる書き方のラムダ式を、Expression が必要な所に直接書くと、部品の木になります。",
    example: "Expression<Func<int, bool>> tree = price => price > 100;",
    heading: { path: "Func と Expression" },
  },
  "expression-compile": {
    recap: "式ツリーから呼べる処理を作ります。呼ぶたびに作り直すので、何度も使うなら結果を変数に残します。",
    example: "Func<int, bool> check = tree.Compile();",
    heading: { path: "Compile で呼べる処理に戻す" },
  },
  "expression-nodes": {
    recap: "BinaryExpression は左右を持ち、f.Price の部品には読み取り先の f が入っています。同じ方法でたどって読みます。",
    example: "var body = (BinaryExpression)tree.Body;",
    heading: { path: "枝と葉に分けて読む" },
  },
  iqueryable: {
    recap: "条件を式ツリーでためて相手に渡せる並びです。ラムダ式を直接渡すと、受け取る変数の型で Where が変わり、Func なら手元で調べます。",
    example: "IQueryable<Fruit> query = shelf.AsQueryable();",
    heading: { path: "IQueryable のまま頼む" },
  },
  dynamic: {
    recap: "操作ができるかの確かめを、実行するときまで待つ型です。打ち間違いも、その行を実行するまで見つかりません。",
    example: "dynamic box = \"かき\";",
    heading: { path: "コンパイルでは確かめない" },
  },
  "expando-object": {
    recap: "後から項目を足せる入れ物です。IDictionary<string, object?> として読めば、ある項目かを例外なしで確かめられます。",
    example: "dynamic card = new ExpandoObject();",
    heading: { path: "ExpandoObject — 後から項目を足せる入れ物" },
  },
  "solution-file": {
    recap: "プロジェクトを並べた目録です。.NET 10 SDK は .slnx を作ります。古い道具を使う人がいるなら .sln のままにします。",
    example: "dotnet new sln -n Bakery",
    heading: { path: ".sln と .slnx" },
  },
  "project-reference": {
    recap: "使う側の .csproj に ProjectReference を足します。使う側から使われる側へ、向きを 1 つにそろえます。",
    example: "dotnet add Bakery.Shop reference Bakery.Prices",
    heading: { path: "参照でつなぐ" },
  },
  "internals-visible-to": {
    recap: "名前で選んだアセンブリにだけ internal を見せます。見せる側に強い名前があるなら、友達にも強い名前が要ります。",
    example: "[assembly: InternalsVisibleTo(\"Bakery.Check\")]",
    heading: { path: "友達を選ぶ" },
  },
  "lang-version": {
    recap: "TargetFramework は部品を、LangVersion は C# の版を決めます。版を上げても部品は増えません。",
    example: "<LangVersion>14</LangVersion>",
    heading: { path: "LangVersion を上げても部品は増えない" },
  },
  "preprocessor-if": {
    recap: "#if は、コンパイルの前に残す行を選びます。DEBUG や NET9_0_OR_GREATER は、ビルドの設定で作られます。",
    example: "#if TRIAL",
    heading: { path: "#define と #if" },
  },
  "pragma-region": {
    recap: "#pragma warning で警告を止めると、本当の間違いも見えなくなります。番号を書き、範囲を狭くし、restore で戻します。",
    example: "#pragma warning disable CS0219",
    heading: { path: "#region と #pragma warning" },
  },
  "xml-doc-comment": {
    recap: "/// に summary・param・returns で使い方を書きます。設定すれば、説明の XML ファイルもできます。",
    example: "/// <summary>税込みの合計を返します。</summary>",
    heading: { path: "/// で説明を書く" },
  },
  "gc-generations": {
    recap: "ふつうの大きさの新しい物は世代 0 から始まり、残るたびに上がります。既定では 85,000 バイト以上の物が LOH に置かれます。",
    example: "GC.GetGeneration(order)",
    heading: { path: "世代 — 生き残った回数で分ける" },
  },
  "finalizer-timing": {
    recap: "呼ばれる時期も順番も決まらず、.NET 5 以降はプロセスの終了をきっかけには呼びません。メモリを返すのも遅れます。",
    example: "GC.WaitForPendingFinalizers();",
    heading: { path: "ファイナライザーの負担と約束のなさ" },
  },
  "dispose-pattern": {
    recap: "片付けを Dispose(bool) にまとめます。false なら .NET の物に触らず、派生側は最後に基底へ続けます。",
    example: "protected virtual void Dispose(bool disposing)",
    heading: { path: "2 つの入口を 1 つの片付けにまとめる" },
  },
  "weak-reference": {
    recap: "弱く指すだけの物は、GC が片付けてかまいません。TryGetTarget で確かめ、なければ作り直します。",
    example: "weak.TryGetTarget(out Picture? picture)",
    heading: { path: "強い参照と弱い参照" },
  },
  "struct-layout": {
    recap: "外へ渡す構造体の並べ方を選びます。Pack = 1 はすき間を詰めますが、相手が決めているときだけ使います。",
    example: "[StructLayout(LayoutKind.Sequential, Pack = 1)]",
    heading: { path: "StructLayout 属性で選ぶ" },
  },
  "boxing-avoid": {
    recap: "構造体を object やインターフェイスの変数に入れると、写しの箱ができます。ジェネリックの制約で避けます。",
    example: "static void StepAll<T>(T[] items) where T : IStep",
    heading: { path: "ジェネリックで箱を作らない" },
  },
  shell: {
    recap: 'シェルは打った 1 行を空白で区切り、最初の言葉の名前のコマンドを動かします。" で囲むと 1 つの言葉です。',
    heading: { path: 'シェルに 1 行頼む' },
  },
  'shell-navigation': {
    recap: 'pwd で今いる場所を出し、ls で中身を並べ、cd で別のフォルダへ移ります。',
    heading: { path: '今いる場所を知り、移る' },
  },
  'shell-paths': {
    recap: '/ で始まるパスはいちばん上から、それ以外は今いる場所からの道順です。.. は 1 つ上、~ はホームです。',
    heading: { path: '道順の書き方: 絶対パスと相対パス' },
  },
  'shell-files': {
    recap: 'mkdir でフォルダ、touch で空のファイルを作り、cp で写し、mv で名前を変え、rm で消します。',
    heading: { path: 'ファイルを作る・写す・名前を変える・消す' },
  },
  'shell-redirect': {
    recap: '> は出力をファイルへ書き(前の中身は消える)、>> は書き足し、< はファイルの中身を入力にします。',
    heading: { path: '出力の行き先を変える' },
  },
  'shell-pipe': {
    recap: '| は左のコマンドの出力を、右のコマンドの入力へ流します。画面に出るのは最後の出力だけです。',
    heading: { path: 'パイプで次のコマンドへ流す' },
  },
  'shell-script': {
    recap: 'コマンドを並べたファイルを bash で動かせます。1 行目の #!/bin/bash は bash で動かす印です。',
    heading: { path: 'コマンドをファイルにまとめる' },
  },
  grep: {
    recap: 'grep は、渡した文字を含む行だけを出します。ファイルを渡さないと、流れてきた行から選びます。',
    heading: { path: 'パイプで次のコマンドへ流す' },
  },
  'shell-arguments': {
    recap: '引数はコマンドに渡す言葉で、C# では args の配列で受け取ります。- で始まるものはオプションです。',
    heading: { path: '引数: コマンドに渡す言葉' },
  },
  'shell-glob': {
    recap: '* は「どんな文字の並びでも」です。シェルが名前の並びに広げてから、プログラムに渡します。',
    heading: { path: 'ワイルドカード: 名前の並びをまとめて書く' },
  },
  'shell-streams': {
    recap: '出口は標準出力(1 番)と標準エラー出力(2 番)。> は 1 番、2> は 2 番の行き先を変えます。',
    heading: { path: '2 つの出口: 標準出力と標準エラー出力' },
  },
  'shell-variables': {
    recap: 'export した変数は環境変数として子のプログラムに写ります。C# は GetEnvironmentVariable で読みます。',
    heading: { path: '環境変数: 子のプログラムに渡す値' },
  },
  'shell-path-variable': {
    recap: 'シェルは PATH に並んだフォルダを左から順に探して、名前の合うプログラムを動かします。',
    heading: { path: 'PATH: コマンドを探す場所' },
  },
  'exit-code': {
    recap: 'プログラムは終わるときに数を返し、0 が成功です。$? で読み、&& と || で次の動きを変えます。',
    heading: { path: '終了コード: 成功か失敗かを返す' },
  },
  'shell-jobs': {
    recap: '& で後ろで動かし、jobs で見て、kill で合図を送ります。Ctrl-C は中断、Ctrl-Z は一時停止です。',
    heading: { path: '動いているプログラムを止める' },
  },
  'shell-alias': {
    recap: 'alias で長いコマンドに短い名前を付けます。シェルが起動時に読む .bashrc に書いておけます。',
    heading: { path: 'よく使う設定をファイルに書く' },
  },
  'grep-options': {
    recap: 'grep -v は文字を含まない行を、grep -c は選んだ行の数だけを出します。',
    heading: { path: 'grep で行を選ぶ' },
  },
  sed: {
    recap: "sed 's/前/後/' は、流れてくる各行で最初に当たった所を置き換えます。後ろに g で全部です。",
    heading: { path: 'sed で行の一部を置き換える' },
  },
  'shell-regex': {
    recap: '正規表現は文字の形の書き方です。. は 1 文字、* は 0 回以上、[ ] は中のどれか、^ $ は行の頭と終わり。',
    heading: { path: '正規表現: 文字の形を書く' },
  },
  'sort-uniq': {
    recap: 'uniq -c は隣どうしの同じ行をまとめて数えます。先に sort し、最後に sort -nr で多い順にします。',
    heading: { path: '数える: sort | uniq -c | sort -nr' },
  },
  awk: {
    recap: 'awk は 1 行を空白で区切り、$1、$2 で列を使います。前に条件、END で読み終えたあとの処理を書けます。',
    heading: { path: 'awk で列を扱う' },
  },
  xargs: {
    recap: 'xargs は、流れてきた言葉を後ろのコマンドの引数に並べて動かします。',
    heading: { path: 'xargs: 出力を引数にする' },
  },
  'build-warnings': {
    recap: 'ビルドの警告は「ファイル(行,列): warning 番号: 説明」の形です。動いても、あとで止まる所を教えます。',
    heading: { path: 'dotnet build の警告を読む' },
  },
  'language-server': {
    recap: 'エディターは言語サーバーに聞いて、波線や定義へ移る機能を出します。F12 で定義、F2 で名前を変えます。',
    heading: { path: 'エディターに知らせを届ける: 言語サーバー' },
  },
  editorconfig: {
    recap: '.editorconfig に dotnet_diagnostic.番号.severity を書き、知らせを警告やエラーに変えます。',
    heading: { path: '知らせの重さを決める: .editorconfig' },
  },
  'dotnet-format': {
    recap: 'dotnet format は空白や字下げを決まりどおりに直します。--verify-no-changes なら直さずに調べます。',
    heading: { path: '書き方をそろえる: フォーマッター' },
  },
  'vim-modes': {
    recap: 'Vim は打つモードと命令のモードを切り替えます。i で打ち、Esc で戻り、:wq で保存、:q! で捨てて閉じます。',
    heading: { path: '3 つのモード' },
  },
  'vim-motions': {
    recap: 'w で次の言葉、0 と $ で行の頭と終わり、gg と G でファイルの頭と終わりへ。数を前に付けるとくり返します。',
    heading: { path: '動き: カーソルを狙った所へ' },
  },
  'vim-operators': {
    recap: 'd は消す、c は消して打つ。後ろに動きを付けて dw、cw のように使い、dd は 1 行、ci" は " の中です。',
    heading: { path: '操作 + 動き: d で消す' },
  },
  'vim-search': {
    recap: '/ の後に文字を打つと探し、n で次へ進みます。:%s/前/後/g は sed と同じ書き方で全部置き換えます。',
    heading: { path: '探す・置き換える' },
  },
  vimrc: {
    recap: '~/.vimrc の set number などは、Vim が起動のたびに読みます。bash も set -o vi で Vim 風に。',
    heading: { path: '設定ファイル .vimrc と、ほかの道具の Vim モード' },
  },
  'printf-debugging': {
    recap: '気になる所に、その時の値を出す行を足します。Console.Error に出すと、結果と分けて読めます。',
    heading: { path: '途中の値を出す: printf デバッグ' },
  },
  'log-levels': {
    recap: 'ログは debug・info・error のように重さの段階を付け、どの段階から出すかを動かすときに選びます。',
    heading: { path: 'ログ: 段階を付けて出す' },
  },
  debugger: {
    recap: 'F9 でブレークポイントを置き、F5 で止まるまで動かし、F10 で 1 行進めて変数の値を見ます。',
    heading: { path: 'デバッガー: 止めて、中を見る' },
  },
  'stack-trace': {
    recap: '例外の知らせは、1 行目が何が起きたか。at の行は、上が止まった所、下へ行くほど呼んだ側です。',
    heading: { path: '例外の知らせを読む' },
  },
  'time-command': {
    recap: 'time は real(壁の時計)、user(計算した時間)、sys(OS の仕事の時間)を出します。待つ時間は real だけ。',
    heading: { path: '時間を測る: time' },
  },
  profiling: {
    recap: 'プロファイラーは、どのメソッドが時間を使ったかを自動で調べます。のぞき見るサンプリングが主です。',
    heading: { path: 'プロファイラー: 時間の使い道を自動で調べる' },
  },
  'git-commit': {
    recap: 'git add で次の記録に入れる物を台に載せ、git commit で 1 回分の記録にします。git status で今を見ます。',
    heading: { path: 'ステージと記録: git add と git commit' },
  },
  'git-objects': {
    recap: '記録は中身・フォルダの一覧・コミットの 3 種類で、中身から計算した番号で呼びます。main は番号を書いた紙です。',
    heading: { path: '中身をのぞく: 3 種類の記録と名前' },
  },
  'git-branch': {
    recap: 'ブランチはコミットを指す名前の紙です。git switch -c で作って移り、git merge で取り込みます。',
    heading: { path: '枝を分ける: git branch と git switch' },
  },
  'merge-conflict': {
    recap: '同じ所を違うように変えると merge が止まります。印の行を消して残したい形にし、add と commit で終えます。',
    heading: { path: '同じ所を変えたとき: 衝突を解く' },
  },
  'git-remote': {
    recap: '共有の棚(リモート)へ git push で送り、git clone で写し、git pull で受け取ります。',
    heading: { path: 'ほかの場所とやり取りする: clone・push・pull' },
  },
  gitignore: {
    recap: '作り直せる bin や obj、秘密のファイルは、.gitignore に書いて記録から外します。',
    heading: { path: '記録しないファイル: .gitignore' },
  },
  'dotnet-pack': {
    recap: 'dotnet pack はビルドして .nupkg の包みを作ります。中には dll と、名前と版を書いた nuspec が入ります。',
    heading: { path: '包みを作る: dotnet pack' },
  },
  semver: {
    recap: '版の番号は大.中.小。小は直しただけ、中は足しただけ、大は前の呼び方が使えなくなる変更です。',
    heading: { path: '版の番号の決まり' },
  },
  'lock-file': {
    recap: 'packages.lock.json は実際に使った版を書き留めます。--locked-mode は食い違いを見つけると止めます。',
    heading: { path: '借りる版を固定する: packages.lock.json' },
  },
  'dotnet-publish': {
    recap: 'publish は、ランタイムを別に入れるフレームワーク依存と、全部入りの自己完結の 2 通りで配れます。',
    heading: { path: 'できたプログラムを配る: dotnet publish' },
  },
  ci: {
    recap: 'CI は push のたびに、別のパソコンで最初から作り直して確かめます。GitHub では Actions で動かします。',
    heading: { path: '自動でビルドする: GitHub Actions' },
  },
  entropy: {
    recap: '当てにくさは、作り方の選べる数からビットで数えます。1 ビット増えると、試す数は 2 倍です。',
    heading: { path: 'パスワードの当てにくさ: エントロピー' },
  },
  hash: {
    recap: 'ハッシュは中身の指紋です。同じ入力なら同じ数で、数から元に戻せず、同じ数の別の入力も探せません。',
    heading: { path: 'ハッシュ: 中身の指紋' },
  },
  kdf: {
    recap: 'パスワードは、塩を混ぜて何十万回も重ねる PBKDF2 で鍵にして保存し、FixedTimeEquals で比べます。',
    heading: { path: 'パスワードを保存する: 鍵導出' },
  },
  'symmetric-encryption': {
    recap: 'AES は同じ鍵で閉じて開けます。鍵は先を読まれない乱数で作り、nonce は使い回しません。',
    heading: { path: '同じ鍵で閉じて開ける: AES' },
  },
  'public-key': {
    recap: '公開鍵は配ってよく、閉じるのに使います。開けられるのは、組の秘密鍵を持つ本人だけです。',
    heading: { path: '公開鍵と秘密鍵: RSA' },
  },
  signature: {
    recap: '署名は秘密鍵で付け、公開鍵で確かめます。組の秘密鍵で署名され、書き換えが無いことが分かります。',
    heading: { path: '署名: 署名した鍵と、書き換えの有無' },
  },
  'code-coverage': {
    recap: 'カバレッジは、テストを動かしたときに通った行の割合です。通らなかった行に、テストの足りない所があります。',
    heading: { path: 'テストで動かなかった行: カバレッジ' },
  },
  'check-script': {
    recap: '書き方の確認とテストを、早く終わる順に 1 つのファイルへ並べます。フックと CI で同じファイルを使います。',
    heading: { path: 'まとめて確かめる: check.sh' },
  },
  'git-hook': {
    recap: '.git/hooks の pre-commit は commit の前に動き、失敗すると commit を止めます。記録には入りません。',
    heading: { path: 'commit の前に動かす: Git のフック' },
  },
  'agent-loop': {
    recap: 'エージェントは、考えて道具を 1 つ使い、結果を読んで次を決める、を終わるまで繰り返します。',
    heading: { path: 'エージェントの中で起きていること' },
  },
  'agent-context': {
    recap: '頼みの文に目的と確かめ方を書き、毎回の決まりは AGENTS.md に書いて渡します。',
    heading: { path: '文脈を渡す: 頼みの文と AGENTS.md' },
  },
  'agent-review': {
    recap: '返った変更は、git diff で何が変わったかを読み、テストで確かめてから採用します。だめなら git restore です。',
    heading: { path: '返ってきた変更を確かめる' },
  },
  'commit-message': {
    recap: 'コミットの説明は 1 行目に何をしたか、空の行の後の本文に問題・直し方・影響を書きます。',
    heading: { path: 'コミットの説明: 本文に「なぜ」を書く' },
  },
  'git-add-patch': {
    recap: 'git add -p は変更をかたまりごとに見せ、y で載せ n で残します。1 つの commit に 1 つの変更です。',
    heading: { path: '1 つの commit に 1 つの変更: git add -p' },
  },
  'minimal-repro': {
    recap: '関係ない所を外し、同じことが起きる最小のプログラムを作ります。Issue には環境・期待・実際・手順を書きます。',
    heading: { path: 'Issue を書く: 小さくした再現を付ける' },
  },
  "game-loop": {
    recap: "ゲームループは、入力を見る・進める・描くを、入力を待たずにくり返します。1 周を 1 フレームとも呼びます。",
    heading: { path: "1 周でする 3 つのこと" },
  },
  "fixed-timestep": {
    recap: "経った時間を lag に貯め、刻み 1 つ分たまるごとに 1 回進めます。どの機械でも同じ時間で同じだけ進みます。",
    heading: { path: "決まった刻みで進める" },
  },
  "catch-up-limit": {
    recap: "遅れはまとめて進めて取り戻しますが、1 周で進める回数に上限を付け、超えた遅れは捨てます。",
    heading: { path: "1 周だけ重かったら" },
  },
  "update-method": {
    recap: "物ごとに 1 フレーム分進む Update を持たせ、ループは並んだ物の Update を順に呼ぶだけにします。",
    heading: { path: "物ごとに Update を持たせる" },
  },
  "deferred-spawn": {
    recap: "回している最中のリストは変えません。生まれた物と消える物は、全員の Update の後でまとめて扱います。",
    heading: { path: "生まれた物は後で足し、消える物は後で取り除く" },
  },
  "update-order": {
    recap: "Update は 1 つずつ順に呼ぶので、先に呼ばれた物の変化が後の物から見え、結果が順番で変わります。",
    heading: { path: "呼ぶ順番で結果が変わる" },
  },
  "double-buffer": {
    recap: "読む置き場と書く置き場を分け、書き終えたら入れ替えます。描きかけが見えず、全員を同時に進められます。",
    heading: { path: "2 枚の画面を使う" },
  },
  "buffer-swap": {
    recap: "配列は参照型なので、入れ替えは指す先を付け替えるだけです。(a, b) = (b, a) で一瞬で終わります。",
    heading: { path: "入れ替えは、指す先を変えるだけ" },
  },
  command: {
    recap: "したいこと 1 つを、後で実行できるオブジェクト(命令)にします。キーとの対応は辞書で持ちます。",
    heading: { path: "したいことをオブジェクトにする" },
  },
  "key-rebind": {
    recap: "辞書の中のキーを付け替えるだけで、命令のクラスも呼ぶ側も変えずに操作を変えられます。",
    heading: { path: "したいことをオブジェクトにする" },
  },
  "undo-redo": {
    recap: "命令ごとにする前の様子を覚え、した命令と取り消した命令を 2 つの Stack に積みます。",
    heading: { path: "取り消しとやり直し" },
  },
  "command-replay": {
    recap: "出た命令をフレームの番号と一緒に記録し、同じフレームに出し直すと、同じ結果を再生できます。",
    heading: { path: "記録して再生する" },
  },
  "state-pattern": {
    recap: "様子ごとにクラスを作り、キーへの反応や毎フレームの仕事を、今の様子のオブジェクトに任せます。",
    heading: { path: "様子ごとにクラスを作る" },
  },
  "enter-exit": {
    recap: "様子を入れ替える所を 1 か所にし、出る仕事 → 入れ替え → 入る仕事 の順に必ず呼びます。",
    heading: { path: "入るときと出るときの仕事" },
  },
  "state-data": {
    recap: "その様子の間だけ意味がある値は、様子のクラスのフィールドに持たせます。入るたびに 0 から始まります。",
    heading: { path: "様子ごとの値" },
  },
  observer: {
    recap: "知らせる側は聞きたい相手の一覧だけを持ち、出来事が起きたら一覧の全員を順に呼びます。",
    heading: { path: "聞きたい相手が一覧に入る" },
  },
  "lapsed-listener": {
    recap: "解除を忘れた相手は一覧に残り、使い終わった後も呼ばれ続けます。使い終わったら自分で解除します。",
    heading: { path: "解除を忘れる" },
  },
  "notify-during": {
    recap: "event は呼び始めたときの一覧で最後まで呼び、途中の += と -= は次の知らせから効きます。",
    heading: { path: "知らせの途中で解除する" },
  },
  "event-queue": {
    recap: "出来事を待ち行列に積むだけにして、処理する係が後で 1 フレームに決まった数ずつ取り出します。",
    heading: { path: "積んでおいて、後で出す" },
  },
  "queue-merge": {
    recap: "積むときに同じ要求がもう待っていれば、新しく積まずに数を 1 増やしてまとめます。",
    heading: { path: "同じお知らせをまとめる" },
  },
  "queue-per-frame": {
    recap: "取り出す前に数を決め、その数だけ取り出します。途中で積まれた物は次のフレームに回ります。",
    heading: { path: "出している途中に積まれる" },
  },
  "component-pattern": {
    recap: "物は名前や位置と部品の一覧だけを持ち、Update で部品を上から順に呼びます。仕事は部品に分けます。",
    heading: { path: "部品に分ける" },
  },
  "component-shared": {
    recap: "部品どうしは持ち主の値でやり取りできます。書く部品を読む部品より前に置きます。",
    heading: { path: "持ち主の値でやり取りする" },
  },
  "component-message": {
    recap: "持ち主の Send が部品全員の Receive を呼びます。送る部品は聞く相手を知りません。",
    heading: { path: "知らせを送り合う" },
  },
  "type-object": {
    recap: "種類を 1 つのクラスのオブジェクトにし、物はそれを指します。種類の値は種類が持ちます。",
    heading: { path: "種類をオブジェクトにする" },
  },
  "type-data": {
    recap: "種類が値だけなら、文字のデータから読めます。値を変えてもコードは変わりません。",
    heading: { path: "種類を文字から読む" },
  },
  "type-parent": {
    recap: "種類に親を持たせ、空いている値は ?? で親から読みます。親を変えると受け継いだ種類も変わります。",
    heading: { path: "親の種類から受け継ぐ" },
  },
  "type-behavior": {
    recap: "動きはデータに書けません。コードの辞書に用意し、データには動きの名前だけを書きます。",
    heading: { path: "データとコードの境目" },
  },
  prototype: {
    recap: "棚の見本を with で写し、位置など違う所だけを変えて新しい物を作ります。見本は変わりません。",
    heading: { path: "見本を写して、違う所だけ変える" },
  },
  "deep-copy": {
    recap: "with はリストを分け合います。new List<string>(Items) で中身ごと新しく作って写します。",
    heading: { path: "リストも新しく作って写す" },
  },
  "copy-vs-kind": {
    recap: "写した物は写したときの値のまま、種類を指す物は種類の今の値を読みます。",
    heading: { path: "写す形と、種類を指す形" },
  },
  "subclass-sandbox": {
    recap: "基底クラスが protected の道具をそろえ、サブクラスは道具だけで Perform を書きます。",
    heading: { path: "基底クラスに道具をそろえる" },
  },
  "sandbox-rule": {
    recap: "決まりが基底クラスの 1 か所にあれば、変えるのもそこだけで、サブクラスは変えません。",
    heading: { path: "決まりを変える" },
  },
  "sandbox-helper": {
    recap: "増えた道具は係のクラスに分け、基底クラスは係を protected のプロパティで渡します。",
    heading: { path: "道具を係に分ける" },
  },
  bytecode: {
    recap: "動きを数の命令の並びで書き、機械が先頭から 1 つずつ読んで動かします。",
    heading: { path: "命令を数の並びで書く" },
  },
  "stack-machine": {
    recap: "機械は途中の数をスタックに積み、命令ごとに上から取り出して計算し、答えを積みます。",
    heading: { path: "命令を数の並びで書く" },
  },
  assembler: {
    recap: "命令を文字で 1 行ずつ書き、名前の辞書で数に直します。書きまちがいは動かす前に見つかります。",
    heading: { path: "命令を文字で書く" },
  },
  "vm-guard": {
    recap: "外から来る命令に備え、スタックの数と手数に上限を決め、超えたら機械が止めます。",
    heading: { path: "まちがった命令からゲームを守る" },
  },
  flyweight: {
    recap: "種類ごとに同じ値を 1 つだけ作って分け合い、物には位置など 1 つずつ違う値だけを持たせます。",
    heading: { path: "種類ごとに同じ値を、1 つだけ作る" },
  },
  "flyweight-shelf": {
    recap: "棚は初めて頼まれた種類だけを作り、2 回目からは辞書にある物を返します。",
    heading: { path: "要るときに作る棚" },
  },
  "flyweight-readonly": {
    recap: "分け合う物を書き換えると、指す物みんなが変わります。get だけにして読むだけにします。",
    heading: { path: "分け合う物は書き換えない" },
  },
  "object-pool": {
    recap: "使う物を前もって作って棚に並べ、空いている物を借り、使い終わったら捨てずに返します。",
    heading: { path: "前もって作り、借りて、返す" },
  },
  "pool-full": {
    recap: "空きがないときは、作らない・一番古い物を使う・棚を増やす から、ゲームに合わせて選びます。",
    heading: { path: "棚に空きがないとき" },
  },
  "pool-return": {
    recap: "返し忘れた物は貸したままになり、二度と貸せません。出ていく道を 1 つにして必ず返します。",
    heading: { path: "返し忘れると" },
  },
  "pool-reset": {
    recap: "借りた物には前の値が残っています。借りるたびに全部の値をはじめに戻します。",
    heading: { path: "前に使ったときの値が残る" },
  },
  "data-locality": {
    recap: "一緒に使う値を、使う順にすき間なく並べます。並んだ値を順に読むと、取りに行く回数が減ります。",
    heading: { path: "使う値だけを並べる" },
  },
  "ecs-selection": {
    recap: "どの物かを示す印、データ、処理を分けます。速さの欄がある物を選ぶと、速さが 0 の物も含まれます。",
    heading: { path: "速さを持つ雨粒だけを選ぶ" },
  },
  "array-layout": {
    recap: "class の配列には物を指す矢印が、struct の配列には値そのものが並びます。",
    heading: { path: "class の配列と struct の配列" },
  },
  "split-arrays": {
    recap: "毎フレーム使う値だけを、値ごとの配列に分けます。同じ番号が同じ物という約束を守ります。",
    heading: { path: "使う値だけを並べる" },
  },
  "dirty-flag": {
    recap: "もとの値を変えたら印を付け、作った値が要るときに印があれば計算し直して印を消します。",
    heading: { path: "変わったら印を付け、要るときに計算する" },
  },
  "dirty-forgot": {
    recap: "印を付け忘れると古い値のまま描きます。書き換える道を 1 つにまとめ、そこで必ず印を付けます。",
    heading: { path: "印を付け忘れると" },
  },
  "dirty-spread": {
    recap: "親が動くと子の位置も古くなります。MarkDirty で子と孫にも印を広げます。",
    heading: { path: "親子につながった値" },
  },
  "when-compute": {
    recap: "作った値は、すぐ・要るとき・区切りで、のどれかで計算します。待たせたくない値は早めにします。",
    heading: { path: "いつ計算するか" },
  },
  "spatial-partition": {
    recap: "物をいる場所の区画に分けておき、探す範囲に重なる区画の物とだけ比べます。",
    heading: { path: "区画に分けて、近くの区画だけ調べる" },
  },
  "grid-neighbors": {
    recap: "近いかどうかは区画の境目と関係ありません。自分の区画だけでなく隣の区画も調べます。",
    heading: { path: "自分の区画だけでは見落とす" },
  },
  "grid-cell-size": {
    recap: "区画が小さいと調べる区画が増え、大きいと比べる物が増えます。探す範囲くらいから試します。",
    heading: { path: "区画の大きさ" },
  },
  "grid-move": {
    recap: "動いて区画が変わったら、前の区画の一覧から除き、今の区画の一覧に入れます。",
    heading: { path: "動いた物は、区画を移す" },
  },
  singleton: {
    recap: "コンストラクターを private にして 1 つだけにし、static の Instance でどこからでも使えるようにします。",
    heading: { path: "1 冊だけにして、どこからでも使う" },
  },
  "global-write": {
    recap: "どこからでも書き換えられる値が違っていたら、書く所を全部読むことになります。",
    heading: { path: "どこからでも書き換えられる" },
  },
  "lazy-instance": {
    recap: "??= で、はじめて使うときに作れます。作るときにほかの値を読むと、誰が先に使うかで中身が変わります。",
    heading: { path: "作られる順番に頼る" },
  },
  "pass-in": {
    recap: "使う物を自分で探さず、作るときに引数で受け取ります。テストでは別の物を渡せます。",
    heading: { path: "代わりの選び方" },
  },
  "service-locator": {
    recap: "約束をインターフェースにし、案内所に担当を登録します。使う側は案内所に聞いて頼みます。",
    heading: { path: "案内所に聞く" },
  },
  "null-object": {
    recap: "登録がないときは、約束を守るけれど何もしない代役を返します。頼む側は null を確かめずに済みます。",
    heading: { path: "何もしない代役" },
  },
  "wrap-service": {
    recap: "今の担当を中に持つ係で包むと、担当を書き換えずに記録などを足せます。",
    heading: { path: "記録を足す係で包む" },
  },
  random: {
    recap: "Random で、くじのように数を選べます。同じ実行環境で同じ初期値を使い、同じ順に呼ぶと数の並びを再現できます。",
    example: "Random draw = new Random(17);\nConsole.WriteLine(draw.Next(1, 7));",
    heading: { course: "同じくじ引きを再現する" },
  },
  json: {
    recap: "JSON は、項目名と値を文字で受け渡す書き方です。JsonDocument で読み、項目を選んで値を取り出せます。",
    example: "using JsonDocument doc =\n    JsonDocument.Parse(\"\"\"{\"n\":3}\"\"\");",
    heading: { path: "C# の値を本文にして、もう一度読む", course: "JSON で届いた在庫を読む" },
  },
  nuget: {
    recap: "NuGet を使うと、他の人が公開した便利な道具を、自分のプロジェクトに追加できます。",
    heading: { path: "包みを借りる: dotnet add package", course: "自分のパソコンで NuGet の道具を追加する" },
  },
  "unit-test": {
    recap: "計算などの小さな部分に値を渡し、予想した答えと比べます。xUnit で確認の実行と合否の記録を任せられます。",
    example: "Assert.Equal(12, 3 * 4);",
    heading: { path: "テストを書く: dotnet new xunit", course: "ローカルで xUnit を試す" },
  },
  nameof: {
    recap: "nameof(変数名) と書くと、その名前を文字列で取り出せます。入力の間違いを知らせるときなどに使えます。",
    example: "int count = 3;\nConsole.WriteLine(nameof(count));",
    heading: { path: "希望と棚を混ぜずに試す", course: "問題", unity: "設定の名前をエラーに出す" },
  },
  "file-io": {
    recap: "File で文字を保存し、行ごとに読めます。CSV はカンマで列を分け、StreamWriter で一行ずつ書けます。",
    example: "File.WriteAllText(\"list.txt\", \"茶,2\");",
    heading: { course: "文字をファイルに残し、行ごとに読む" },
  },
  regex: {
    recap: "文字の並び方を記号で指定し、合う部分を探したり置き換えたりできます。丸かっこで囲むと、その部分を取り出せます。",
    example: "Regex.IsMatch(\"AB\", @\"\\A[A-Z]{2}\\z\");",
    heading: { course: "番号の形をまとめて書く" },
  },
  "game-object": {
    recap: "ゲームに置く物を GameObject として作ります。Inspector で設定し、Prefab にして再利用できます。",
    heading: { unity: "学べること" },
  },
  shader: {
    recap: "シェーダーで表面の色や描き方を決めます。この教材では形や光から画面を作る仕組みに URP を使います。",
    heading: { unity: "学べること" },
  },
  profiler: {
    recap: "Profiler で処理にかかった時間や使ったメモリの量を調べ、動きが重くなる原因を探せます。",
    heading: { unity: "学べること" },
  },
  component: {
    recap: "MonoBehaviour から物に付ける部品を作れます。SerializeField を付けた値は Inspector で設定できます。",
    example: "public class Marker : MonoBehaviour {}",
    heading: { unity: "コンポーネントの型を定義する" },
  },
  transform: {
    recap: "Transform で位置・向き・大きさを変えます。親を基準にした値を使うと、親を動かしたときに子もついてきます。",
    example: "transform.localRotation =\n    Quaternion.Euler(0f, 0f, 45f);",
    heading: { unity: "親になる空のオブジェクト" },
  },
  "awake-update": {
    recap: "Awake は読み込み時などに一度、Update は有効な間、毎フレーム呼ばれます。Debug.Log で値を確認できます。",
    example: "void Update() { Debug.Log(\"動作中\"); }",
    heading: { unity: "Update で毎フレーム動かす" },
  },
  "clock-time": {
    recap: "DateTime.Now で今の日時を読めます。TimeOfDay で午前0時からの時間を取り出し、秒や分に直せます。",
    example: "TimeSpan elapsed =\n    DateTime.Now.TimeOfDay;",
    heading: { unity: "なめらかに回す" },
  },
  instantiate: {
    recap: "Instantiate でひな型を複製し、Vector3 で位置を指定できます。SetParent で親を決め、まとめて動かせます。",
    example: "var copy = Instantiate(pointPrefab);\ncopy.SetParent(transform, false);",
    heading: { unity: "x を -1 〜 1 に収める" },
  },
  "graph-math": {
    recap: "Mathf.Sin は角度から波の高さを求めます。Time.time を式に入れると、経過時間に合わせて波が進みます。",
    example: "float wave =\n    Mathf.Sin(Mathf.PI * Time.time);",
    heading: { unity: "グラフを動かす" },
  },
  mesh: {
    recap: "三角形を組み合わせた形のデータがメッシュです。表面の描き方は、HLSL のコードや Shader Graph で作れます。",
    heading: { unity: "色を付ける" },
  },
  surfaces: {
    recap: "二つの数から表面の位置を計算すると、球などの曲面を描けます。Cos で円の位置、Sqrt で平方根を求められます。",
    example: "float height = Mathf.Cos(0f);\nfloat root = Mathf.Sqrt(9f);",
    heading: { unity: "パラメーターで曲面を描く" },
  },
  "frame-rate": {
    recap: "1秒に描く枚数で動きの滑らかさを測ります。描画を一つずつ確認したり、同じ形をまとめて描いたりできます。",
    example: "float seconds = Time.unscaledDeltaTime;\nfloat fps = 1f / seconds;",
    heading: { unity: "フレームの予算" },
  },
  "unity-interpolation": {
    recap: "Lerp は二つの値の間を求めます。SmoothStep は両端で変化をゆるめ、Random.Range は数をランダムに選びます。",
    example: "float blend =\n    Mathf.SmoothStep(0f, 1f, 0.3f);",
    heading: { unity: "Morph" },
  },
  compute: {
    recap: "Dispatch で GPU に計算を頼めます。結果を置く ComputeBuffer は Release で片付けます。",
    example: "var data = new ComputeBuffer(8, 12);\ndata.Release();",
    heading: { unity: "ComputeBuffer: GPU 上の配列" },
  },
  "instanced-rendering": {
    recap: "同じ形をまとめて描けます。RenderParams に描く設定を入れ、Bounds で全体を囲む範囲を指定できます。",
    example: "var rp = new RenderParams(material);\nrp.worldBounds = bounds;",
    heading: { unity: "RenderMeshPrimitives" },
  },
  jobs: {
    recap: "計算を分けて CPU に同時に進めさせます。専用の配列 NativeArray を渡し、JobHandle で完了を待てます。",
    example: "handle = job.ScheduleParallel(n, 5, h);\nhandle.Complete();",
    heading: { unity: "Job とは" },
  },
  burst: {
    recap: "Burst は計算用の C# を速く動く命令に変えます。複数の数への同じ計算をまとめて進められる場合もあります。",
    heading: { unity: "Burst と Mathematics" },
  },
  gradient: {
    recap: "Gradient に色の移り変わりを設定し、0 から 1 の位置で色を選べます。Color は色、Vector4 は4つの数を持ちます。",
    example: "Color middle = gradient.Evaluate(0.5f);",
    heading: { unity: "レベルごとのグラデーション" },
  },
  "unity-random": {
    recap: "Random.value は 0〜1 の数を選びます。InitState で同じ並びを再現でき、番号から色の違いも作れます。",
    example: "Random.InitState(27);\nfloat choice = Random.value;",
    heading: { unity: "instance ID で個体差を作る" },
  },
  "on-validate": {
    recap: "エディターで設定が変わったときなどに Unity が呼びます。入力した値を確認する処理を書けます。",
    example: "void OnValidate()\n{ if (count < 1) count = 1; }",
    heading: { unity: "完成形" },
  },
  "lossy-scale": {
    recap: "親の拡大や縮小も含めた、おおよその倍率を読み取れます。軸ごとの値を x、y、z で取り出せます。",
    example: "float scaleX = transform.lossyScale.x;",
    heading: { unity: "完成形" },
  },
  "min-attribute": {
    recap: "数値を入れる欄に Min を付けると、Inspector で入力できる値に下限を設けられます。",
    example: "[SerializeField, Min(0f)]\nfloat delay = 1f;",
    heading: { unity: "順番に切り替える" },
  },
  "rotation-identity": {
    recap: "Quaternion.identity は、回転を加えない指定です。子のローカル回転に使うと、子を親と同じ向きにそろえられます。",
    example: "transform.localRotation =\n    Quaternion.identity;",
    heading: { unity: "まず再帰で作ってみる" },
  },
  "trail-renderer": {
    recap: "球が通った道に線を残す部品です。Time を 1 にすると、1 秒前より古い部分が消えます。",
    heading: { unity: "通った道を残す" },
  },
  "input-action": {
    recap: "キーやスティックを「移動」など一つの操作に結び付けます。操作を有効にしてから値を読みます。",
    example: "moveAction.Enable();\nVector2 input = moveAction.ReadValue<Vector2>();",
    heading: { path: "手元の Unity で、遅い PC を作る", unity: "入力を二つの数で受け取る" },
  },
  "movement-velocity": {
    recap: "速度は 1 秒でどちらへどれだけ進むかです。たとえば右へ毎秒 3 なら、0.1 秒で右へ 0.3 進みます。",
    example: "Vector3 step = velocity * Time.deltaTime;",
    heading: { unity: "速さから位置を求める" },
  },
  "movement-acceleration": {
    recap: "加速度は 1 秒での速度の変わり方です。目標との差を一度に埋めず、アクセルのように少しずつ増やします。",
    heading: { unity: "少しずつ速くする" },
  },
  "movement-bounds": {
    recap: "Rect に長方形の左下と幅・高さを入れられます。球の中心が入る範囲は、床より球の半径だけ内側です。",
    example: "var area = new Rect(-4.5f, -4.5f, 9f, 9f);",
    heading: { unity: "床の端で跳ね返す" },
  },
  "collider": {
    recap: "物がどこで触れるかを決める形です。球の当たりを調べるには Sphere Collider を使えます。",
    heading: { unity: "床と壁にぶつかる球" },
  },
  "rigidbody": {
    recap: "重力やぶつかり方を見て、Unity が物を動かすための部品です。linearVelocity で移動の速度を扱えます。",
    example: "Vector3 velocity = body.linearVelocity;",
    heading: { unity: "床と壁にぶつかる球" },
  },
  "physics-material": {
    recap: "表面がどれだけ滑り、ぶつかるとどれだけ跳ね返るかを決めます。氷のように滑らせるなら摩擦を小さくします。",
    heading: { unity: "摩擦と跳ね返りをそろえる" },
  },
  "fixed-update": {
    recap: "物の動きを計算する前に、Unity が一定の時間刻みで呼びます。前の計算から進む秒数は fixedDeltaTime です。",
    heading: { path: "Unity で使う", unity: "物理の時計に合わせる" },
  },
  "contact-normal": {
    recap: "触れた面からまっすぐ離れる向きです。平らな床なら上向き、垂直な壁なら真横です。",
    example: "Vector3 normal = collision.GetContact(i).normal;",
    heading: { unity: "地面の向きを調べる" },
  },
  "ground-angle": {
    recap: "面から離れる矢印の上向きの強さで、床になるか決めます。ゆるい坂は床になり、急な壁は別の接触として扱えます。",
    heading: { unity: "地面の向きを調べる" },
  },
  "sphere-jump": {
    recap: "跳びたい高さと重力から、踏み切る速さを求めます。すでに上へ進む速さがあるときは、足りない分だけ加えます。",
    heading: { unity: "高さからジャンプを作る" },
  },
  "unity-raycast": {
    recap: "目に見えない直線を伸ばし、何に当たるかを調べます。球の中心から下へ伸ばすと近くの床を探せます。",
    heading: { unity: "地面までの距離を測る" },
  },
  "unity-layers": {
    recap: "物を目印のグループに分け、調べたいグループにチェックを入れます。床だけ選ぶと、球は床の候補から外れます。",
    heading: { unity: "調べる物を選ぶ" },
  },
  "unity-snap-ground": {
    recap: "床から離れた直後に近くの床を探し、進む向きを床に沿わせます。自分で跳んだ直後はこの補正を休みます。",
    heading: { unity: "地面から離れた直後を調べる" },
  },
  "steep-contacts": {
    recap: "V字の溝では、左右の急な面から離れる向きを足します。上向きが強く残るなら、球は両側から支えられています。",
    heading: { unity: "急な面が2つあるとき" },
  },
  "xr-origin": {
    recap: "機器が位置を測るときの基準点を、会場のどこに置くかを決めます。頭が基準点より右にあるなら、基準点は目標より左に置きます。",
    heading: { path: "VR で鳥の正面に移ったのに、少し右にいる" },
  },
  "bundle-dependency": {
    recap: "花瓶と模様の絵を別の束にしたら、先に絵を読みます。花瓶の束を読み込んでから、模様に使う絵がそろった状態で花瓶を取り出します。",
    heading: { path: "配信した会場でだけ模様が消えたら" },
  },
  "player-preferences": {
    recap: "利用者が決めた値を名前付きで端末に残します。音量を 0 と記録したときは 0 が戻り、記録がないときだけ初期値を使います。",
    heading: { path: "次に開いたときの音量を覚える" },
  },
  "tile-spacing": {
    recap: "マスの幅と絵の幅を比べます。両方が同じでも、マスどうしを離していると、絵の間にすき間ができます。",
    heading: { path: "床の絵にすき間ができたら" },
  },
  "unity-late-update": {
    recap: "Update が済んでから Unity が呼びます。動いた後の球を見てカメラを置くと、球の動きに遅れにくくなります。",
    heading: { path: "空のシーンで確かめる", unity: "球が動いたあとで追いかける" },
  },
  "body-interpolation": {
    recap: "物理計算と次の計算の間を、前後の位置でつなぎます。画面に出る球の動きが、カメラから滑らかに見えます。",
    heading: { unity: "注目する相手を指定する" },
  },
  "unity-orbit-camera": {
    recap: "球の方を見たまま、周りから見る角度を変えます。たとえば横向きの角度を 90 度変えると、真横から見られます。",
    heading: { unity: "見る角度を変える" },
  },
  "unity-camera-relative": {
    recap: "カメラが見る先を球の前にします。同じキーでも、カメラが右を向けば球はその向きへ進みます。",
    heading: { unity: "画面の奥へ進む" },
  },
  "unity-boxcast": {
    recap: "線の代わりに箱を動かし、壁に当たるか調べます。カメラの画面の端で壁が切れるのを防ぐために使います。",
    heading: { unity: "壁の手前で止める" },
  },
  "unity-custom-gravity": {
    recap: "落ちる向きの反対が、その場所の上です。星の中心へ引くなら、星の反対側では上も逆になります。",
    heading: { unity: "その場所の上を決める" },
  },
  "unity-gravity-relative-movement": {
    recap: "カメラの右と前を、その場所の床に沿う向きへ写します。重力が傾いても、球を足元に沿って動かせます。",
    heading: { unity: "新しい上に沿って動く" },
  },
  "unity-gravity-camera": {
    recap: "カメラの上を、今いる場所の上へ回します。星を歩いて反対側まで行っても、足元が画面の下に見えます。",
    heading: { unity: "カメラの上もそろえる" },
  },
  "unity-custom-gravity-body": {
    recap: "Rigidbody の Use Gravity を切り、その場所で求めた重力を自分で足します。質量が違う物も同じ速さで落ち始めます。",
    heading: { unity: "操作しない物体にも加える" },
  },
  "unity-gravity-sources": {
    recap: "重力の源は、その場所で物を引く向きと強さを返します。届いた矢印をすべて足して、最後に上の向きを決めます。",
    heading: { unity: "重力の源を足し合わせる" },
  },
  "unity-gravity-plane": {
    recap: "板の表から裏へ向かう重力です。裏側では強さが一定で、表側では板から離れるほど弱くなります。",
    heading: { unity: "平面から引く" },
  },
  "unity-gravity-gizmos": {
    recap: "Scene ビューに確認用の線を描きます。重力の源では、どこまで力が届くかを色の違う枠で見られます。",
    heading: { unity: "線で範囲を見えるようにする" },
  },
  "unity-gravity-camera-speed": {
    recap: "上が急に変わっても、カメラは一度に少しだけ回ります。毎秒360度なら、上が逆になっても半秒かけて向き直ります。",
    heading: { unity: "重力が変わったらゆっくり見上げる" },
  },
  "unity-gravity-sphere": {
    recap: "中心までの距離で、引く力が一定の帯、弱まる帯、届かない場所を分けます。力の符号を変えると外向きになります。",
    heading: { unity: "球の内側と外側を分ける" },
  },
  "unity-gravity-box": {
    recap: "箱の外では近い面や角へ引きます。箱の中では近い面から離れる向きです。力の符号で向きが反対になります。",
    heading: { unity: "箱の面と角へ引く" },
  },
  "unity-kinematic-platform": {
    recap: "床を決めた道筋で動かすには Is Kinematic を選びます。床はぶつかっても押し返されず、触れた球は押されます。",
    heading: { unity: "物理と同じ刻みで床を動かす" },
  },
  "unity-animation-clip": {
    recap: "時刻とそのときの位置を目印として記録します。Unity が目印の間をつなぎ、床を行ったり来たりさせられます。",
    heading: { unity: "時刻ごとの位置を記録する" },
  },
  "unity-connection-velocity": {
    recap: "球の速度から床の速度を引くと、床に立つ人から見た球の動きが分かります。乗ったまま止まると、この差はゼロです。",
    heading: { unity: "床と同じ速さを差し引く" },
  },
  "unity-moving-connection-point": {
    recap: "床に付けた印を覚え、その印が次に来た場所との差を測ります。床が回ると、中心から遠い印ほど大きく動きます。",
    heading: { unity: "回る床の上の一点を追う" },
  },
  "unity-climb-contact": {
    recap: "球が触れた面の傾きと目印のグループを調べます。両方が条件を満たすと、登れる面として覚えます。",
    heading: { unity: "登れる壁を見分ける" },
  },
  "unity-wall-relative-input": {
    recap: "壁に沿う上と横を作り、入力の向きに使います。見ている向きが変わっても、上へ入れれば壁を登ります。",
    heading: { unity: "壁の上と横を入力の向きにする" },
  },
  "unity-climb-adhesion": {
    recap: "球を壁のほうへ少しずつ押すと、外角でも壁から離れにくくなります。ジャンプ直後はこの押す力を止めます。",
    heading: { unity: "角を回り込む力を加える" },
  },
  "unity-water-volume": {
    recap: "Is Trigger を選んだ箱は、物を止めずに出入りを知らせます。水のレイヤーを目印にして、ほかの箱と区別します。",
    heading: { unity: "水の体積を決める" },
  },
  "unity-water-submergence": {
    recap: "球の上から下へ線を伸ばして水面を探します。水面が近いほど、球は深く沈んでいるとみなします。",
    heading: { unity: "沈んだ割合を調べる" },
  },
  "unity-water-drag": {
    recap: "水に深く入るほど、今の速度を多く減らします。水面を出ると、この減らし方は止まります。",
    heading: { unity: "抵抗と浮力を加える" },
  },
  "unity-buoyancy": {
    recap: "浮力は物を水の上へ押し返す働きです。浮力が重力より強くなると、物は水の中で上がります。",
    heading: { unity: "抵抗と浮力を加える" },
  },
  "unity-swim-input": {
    recap: "球が決めた割合まで沈むと、前後と左右に加えて上下へ動かせます。浅い間は地面を歩く操作が続きます。",
    heading: { unity: "上下へ泳ぐ" },
  },
  "unity-water-connection": {
    recap: "水の箱が動くときは、動く床と同じようにその速さを測ります。水の中では、その水から見た速度で泳ぎます。",
    heading: { unity: "動く水と浮かぶ箱を作る" },
  },
  "unity-stable-floating": {
    recap: "箱の四すみを水で支えると、深く沈んだ側が強く押されます。この力で、傾いた箱が水平へ戻りやすくなります。",
    heading: { unity: "大きい箱を四点で支える" },
  },
  "unity-acceleration-zone": {
    recap: "箱に入った物の速度を、箱の上向きだけ変えます。横向きの速さや、設定より速い上向きの速さはそのままです。",
    heading: { unity: "入った物を押し上げる" },
  },
  "unity-detection-zone": {
    recap: "中にいる物を記録し、空の状態から一つ入ったときと、最後の一つが出て空になったときだけ知らせます。",
    heading: { unity: "最初に入ったときと最後に出たとき" },
  },
  "unity-events": {
    recap: "UnityEvent は、Inspector で知らせの行先を登録する仕組みです。入った知らせに、色の切り替えをつなげます。",
    heading: { unity: "通知の行先を Inspector でつなぐ" },
  },
  "unity-automatic-slider": {
    recap: "進み具合を物理の更新ごとに足し引きします。端に着いたら止めるか、向きを逆にして往復させます。",
    heading: { unity: "進み具合を0から1へ動かす" },
  },
  "unity-position-interpolation": {
    recap: "進み具合が0なら出発点、1なら到着点です。途中では二点の間の位置を求め、床をそこへ動かします。",
    heading: { unity: "進み具合を床の位置へ変える" },
  },
  "unity-velocity-vector-adjustment": {
    recap: "今の速度と目標の差を一本の矢印にします。その長さだけを短くすれば、斜めに進むときも向きがずれません。",
    heading: { unity: "速度の差をまとめて制限する" },
  },
  "unity-visual-rolling": {
    recap: "進んだ距離と球の半径から、模様を何度回すかを求めます。同じ距離なら小さい球ほど多く回ります。",
    heading: { unity: "移動距離から見た目を転がす" },
  },
  "unity-roll-alignment": {
    recap: "面の上と進む向きから回る軸を決めます。曲がったら、タイヤの横をその軸へ少しずつ向けます。",
    heading: { unity: "回転軸へ模様をそろえる" },
  },
  "unity-connected-rolling": {
    recap: "床が運んだ分を球の動きから引きます。床が回るときは、球がその場に留まっていても床の回転に合わせます。",
    heading: { unity: "動く床に乗せる" },
  },
  "unity-binary-save": {
    recap: "物の位置や向きを数に分け、決めた順で書きます。同じ順で読むと、終了前の姿を作り直せます。",
    heading: { unity: "数をファイルへ順番に書く" },
  },
  "unity-persistent-path": {
    recap: "Unity が保存に使えるフォルダーを教えます。そこへファイル名を足し、作品を閉じても残る場所を決めます。",
    heading: { unity: "保存先を決める" },
  },
  "unity-persistable-object": {
    recap: "形自身に保存と読み込みの仕事を持たせます。管理する側は一覧を順にたどって、その仕事を呼べます。",
    heading: { unity: "物に保存の仕事を任せる" },
  },
  "unity-shape-factory": {
    recap: "工場は、頼まれた種類のひな型を選んで形を渡す役目です。作り方を一か所に集めます。",
    heading: { unity: "工場から種類を選んで作る" },
  },
  "unity-scriptable-object": {
    recap: "場面の中に置く物とは別に、設定を Project のファイルとして残せます。工場で使うひな型の一覧を入れます。",
    heading: { unity: "工場から種類を選んで作る" },
  },
  "unity-shape-identity": {
    recap: "ひな型と材質に番号を付けます。保存した番号で同じ候補を選び、見た目を戻せます。",
    heading: { unity: "番号は誰が覚えるか" },
  },
  "unity-save-version": {
    recap: "ファイルの先頭に版を記録します。読む側は版を見て、どの順で何が入っているかを判断します。",
    heading: { unity: "保存形式に版を付ける" },
  },
  "unity-shape-color": {
    recap: "同じ形でも色の値を変えると見分けられます。URP の材質では _BaseColor に色を渡します。",
    heading: { unity: "形ごとの色を変える" },
  },
  "unity-object-pool": {
    recap: "使い終えた形を消さず、見えない待機場所に戻します。次に必要になったら、待っている形を再び使います。",
    heading: { unity: "使い終えた形を取り置きする" },
  },
  "unity-creation-rate": {
    recap: "一秒に作る数と経過時間を掛けて進み具合をためます。一個分たまるたびに作ると、描画の速さに左右されません。",
    heading: { unity: "時間に合わせて生成と回収を進める" },
  },
  "unity-multiple-scenes": {
    recap: "シーンは物をまとめて置く場面です。今の場面を残して別の場面を読み込むと、共通の管理役とレベルを分けられます。",
    heading: { unity: "共通の場面と二つのレベルを作る" },
  },
  "unity-async-scene": {
    recap: "読み込みは開始直後には終わりません。終わるまで処理を休み、そのあとで場面を使います。",
    heading: { unity: "読み込みが終わるまで待つ" },
  },
  "unity-pool-scene": {
    recap: "使い回す形をレベルとは別のシーンに置きます。レベルを取り替えても、待機している形を残せます。",
    heading: { unity: "取り置きの物を別のシーンへ移す" },
  },
  "unity-level-save": {
    recap: "形の記録と一緒にレベル番号を保存します。そのレベルを読み込んでから、記録した形を戻します。",
    heading: { unity: "保存したレベルへ戻る" },
  },
  "unity-spawn-zone": {
    recap: "形を出す範囲を部品として分けます。位置・回転・拡大縮小を変えると、形が現れる範囲もそのまま変わります。",
    heading: { unity: "生成ゾーンで形を出す場所を決める" },
  },
  "unity-singleton-level": {
    recap: "別シーンの物は直接つなげません。ゲームに一つだけの入り口を用意し、読み込み後にレベルから渡します。",
    heading: { unity: "シーンをまたいでつなぐ" },
  },
  "unity-composite-zone": {
    recap: "複数の生成ゾーンを配列で持ち、その中から一つを選んで位置を返します。複雑な形の範囲を作れます。",
    heading: { unity: "複数のゾーンを一つにまとめる" },
  },
  "unity-random-state": {
    recap: "乱数の途中経過を取り出して JSON 文字列で保存します。読み込み後に戻すと、同じ並びで形が出ます。",
    heading: { unity: "乱数の続きを保存する" },
  },
  "unity-buffered-load": {
    recap: "ファイルを先に配列へ読み込んで閉じ、メモリの流れから順に取り出します。シーン読み込み後も続けられます。",
    heading: { unity: "読み込みが終わるまでデータを保つ" },
  },
  "unity-level-state": {
    recap: "回転する物や順番に出すゾーンをレベルの一覧へ登録します。シーンを開いたあと、同じ順で状態を戻します。",
    heading: { unity: "レベルの順番と回転を保存する" },
  },
  "unity-centralized-update": {
    recap: "形ごとに FixedUpdate を呼ばせず、一覧を持つ Game から順番に更新を呼ぶと処理の負担を減らせます。",
    heading: { unity: "形を回して動かす" },
  },
  "unity-spawn-config": {
    recap: "向き・速さ・回転・大きさ・色の範囲を構造体へまとめ、ゾーンごとに違う動きの形を出せます。",
    heading: { unity: "ゾーンごとに動きと色を設定する" },
  },
  "unity-property-drawer": {
    recap: "Editor フォルダーに描画クラスを置くと、最小と最大を1行やスライダーで編集しやすくできます。",
    heading: { unity: "Inspector の表示を1行に整える" },
  },
  "unity-composite-shape": {
    recap: "親子にした複数のメッシュを配列で管理し、部品ごとに違う色を塗れます。色の数も一緒に保存します。",
    heading: { unity: "複数の部品を持つ形を作る" },
  },
  "unity-multi-factory": {
    recap: "工場ごとに番号を振り、形は作り元の工場を覚えます。回収や保存でも正しい工場へ戻せます。",
    heading: { unity: "複数の工場を使い分ける" },
  },
  "unity-shape-behavior": {
    recap: "移動や回転を別々のクラスにします。形は必要な動きだけを一覧に持ち、順に呼びます。",
    heading: { unity: "必要な振る舞いだけを形に付ける" },
  },
  "unity-behavior-pool": {
    recap: "皿を重ねるように動きを種類ごとに積みます。借りるときは一番上から取り出します。",
    heading: { unity: "使い終えた振る舞いを取り置く" },
  },
  "unity-shape-oscillation": {
    recap: "生まれてからの秒数で波を進めます。位置には前回と今回のずれの差だけを足します。",
    heading: { unity: "前回との差だけを足して往復させる" },
  },
  "unity-shape-orbit": {
    recap: "二本の直角な矢印で円を描きます。親の今の位置へ、円を描く分を足します。",
    heading: { unity: "親を中心に円を描く" },
  },
  "unity-shape-instance": {
    recap: "形を返すたびに貸出番号を進めます。古い番号を持つ衛星は借り直された形を追いません。",
    heading: { unity: "借り直された親から離れる" },
  },
  "unity-shape-link-save": {
    recap: "ファイルには一覧の番号を書きます。全員を保存順に読み終えてから親を探します。",
    heading: { unity: "全部読み終えてから親を探す" },
  },
  "unity-shape-population": {
    recap: "形が増えて上限を超えたら、上限に収まるまで回収します。0 以下では上限を使いません。",
    heading: { unity: "レベルで形の数に上限を付ける" },
  },
  "unity-shape-lifecycle": {
    recap: "小さな形を育て、決めた年齢に届くと縮ませます。親と衛星で別々の時間も設定できます。",
    heading: { unity: "成長後の時間を足して一生にする" },
  },
  "unity-deferred-removal": {
    recap: "更新の途中では回収を控えておき、全員が終わってから貸出番号を確かめて返します。",
    heading: { unity: "回収の頼みごとは、全員の更新が終わってから片付ける" },
  },
  "unity-dying-prefix": {
    recap: "一つの一覧を前後に分けます。縮む形を先頭へ移し、後ろの形だけを個数制限に数えます。",
    heading: { unity: "縮み始めた形を一覧の先頭へ集める" },
  },
  "unity-auto-spawn": {
    recap: "あとどれだけで出すかをゾーンごとに覚えます。途中で保存しても残りの時間で出せます。",
    heading: { unity: "ゾーンが自分で形を出す" },
  },
  "unity-shape-zone-entry": {
    recap: "形がトリガーに入ったら回収を頼みます。縮んでから返す時間も設定できます。",
    heading: { unity: "入った形を回収する" },
  },
  "unity-shape-zone-exit": {
    recap: "形が範囲の内側から外へ出ると回収します。一度も中に入らなかった形は影響を受けません。",
    heading: { unity: "出た形を回収する" },
  },
  "unity-shape-layer-collision": {
    recap: "形に生成ゾーンと同じ札を付けます。札の組み合わせごとに触れた通知を通すか決めます。",
    heading: { unity: "反応する形をレイヤーで選ぶ" },
  },
  "unity-level-object-update": {
    recap: "形の更新が済んだら、登録しておいた回転台や生成ゾーンを一覧の前から動かします。",
    heading: { unity: "レベルの仕掛けを決めた順で動かす" },
  },
  "unity-former-field-name": {
    recap: "欄の古い名前を書いておくと、前に保存したシーンを開いても新しい欄へ値を入れ直せます。",
    heading: { path: "名前を変えても、9 時を失わない", unity: "レベルの仕掛けを決めた順で動かす" },
  },
  "unity-mesh-winding": {
    recap: "頂点を番号で三つ選びます。表から見て時計回りに結ぶと、その側から三角形が見えます。",
    heading: { unity: "点をつないで表を作る" },
  },
  "unity-mesh-normal": {
    recap: "法線は面の外へ向く矢印です。光の方向との関係で面の明るさを計算します。",
    heading: { unity: "光が当たる向きを決める" },
  },
  "unity-mesh-uv": {
    recap: "画像の左下を (0, 0)、右上を (1, 1) と数えます。頂点ごとに画像のどこを置くかを決めます。",
    heading: { unity: "画像を四角に貼る" },
  },
  "unity-mesh-tangent": {
    recap: "画像の右へ進む向きを頂点に添えます。凹凸の画像を使うとき、面に沿う右の目印になります。",
    heading: { unity: "光で細かな凹凸を見せる" },
  },
  "unity-mesh-data": {
    recap: "値の型と個数を先に指定します。書き込みが終わったら、メッシュに渡して作業用の領域を片付けます。",
    heading: { unity: "同じ四角を別の並べ方で作る" },
  },
  "unity-mesh-stream": {
    recap: "一列なら一人の持ち物をまとめて並べます。別々の列なら、座標だけを続けて並べる列などを作ります。",
    heading: { unity: "同じ四角を別の並べ方で作る" },
  },
  "unity-mesh-bounds": {
    recap: "番号のどこからどこまで描くかを区切ります。その形を囲む箱で、画面に入りそうかを調べられます。",
    heading: { unity: "同じ四角を別の並べ方で作る" },
  },
  "unity-grid-resolution": {
    recap: "端から端までの幅を保ったまま、小さな正方形を縦横にいくつ並べるかを指定します。",
    heading: { unity: "四角を床に並べる" },
  },
  "unity-mesh-generator": {
    recap: "点を置いてつなぐ手順と、決まった値を保存する手順を分けます。値の並べ方だけを取り替えられます。",
    heading: { unity: "形を決める仕事と書く仕事を分ける" },
  },
  "unity-mesh-row-job": {
    recap: "一行分の長さから書き始める番号を決めます。どの行から書いても別の行の値を上書きしません。",
    heading: { unity: "行ごとに書く場所を決める" },
  },
  "unity-shared-mesh-vertices": {
    recap: "二つの四角が同じ角の番号を使います。解像度 4 なら、頂点は 5 × 5 個で足ります。",
    heading: { unity: "境目の頂点を共用する" },
  },
  "unity-vertex-ripple": {
    recap: "波の中心からの距離と時刻で点の高さを決め、描く直前に点を上下へ動かします。",
    heading: { unity: "点の高さを波に合わせる" },
  },
  "unity-ripple-normal": {
    recap: "右と奥へ少し進むときの坂を求めます。両方の坂に直角な向きを法線にします。",
    heading: { unity: "波の坂に合わせて光を当てる" },
  },
  "unity-triangle-grid": {
    recap: "隣の行を横へ半マスずらし、短い斜めの辺を選びます。奥行きの間隔を縮めて三辺をそろえます。",
    heading: { unity: "行を半マスずらす" },
  },
  "unity-hexagon-grid": {
    recap: "中心と六つの角を順に結びます。角と辺がかみ合う場所に次の六角形を並べます。",
    heading: { unity: "正三角形を六枚つないで六角形にする" },
  },
  "unity-uv-sphere": {
    recap: "格子の横を一周、縦を半周にします。縦の位置に合わせて輪の半径と高さを変えると球になります。",
    heading: { unity: "輪を上下の端でしぼる" },
  },
  "unity-sphere-poles": {
    recap: "球の上下では面積がある三角形だけを残します。模様の横の位置を底辺の中央にそろえます。",
    heading: { unity: "極では一枚だけ結ぶ" },
  },
  "unity-sphere-seam": {
    recap: "長方形を巻くと左右の端が重なります。同じ場所の頂点を分けて、画像の両端を使います。",
    heading: { unity: "継ぎ目で同じ位置に二つの番号を置く" },
  },
  "unity-sine-cosine": {
    recap: "同じ角度の正弦と余弦をまとめて計算します。結果を入れたい二つの変数を渡します。",
    heading: { unity: "継ぎ目で同じ位置に二つの番号を置く" },
  },
  "unity-lat-lon-map": {
    recap: "横長の地図を球へ巻きます。画像の横線は球の輪、縦線は極から極へ伸びる線になります。",
    heading: { unity: "球に貼る画像を切り替える" },
  },
  "unity-cube-map": {
    recap: "六面に画像を貼った箱を考えます。中心から矢印を伸ばし、当たった面の色を拾います。",
    heading: { unity: "球に貼る画像を切り替える" },
  },
  "unity-cube-sphere": {
    recap: "箱の表面に格子を作り、一つずつ半径1の球の上へ移します。六面の並びは同じままです。",
    heading: { unity: "点までの距離を 1 にそろえる" },
  },
  "unity-cube-equally-spaced": {
    recap: "三つの座標を別々の割合で縮めます。球の半径を保ちながら、元の箱の角への偏りを減らします。",
    heading: { unity: "球の上の間隔をそろえやすくする" },
  },
  "unity-position-stream": {
    recap: "頂点に位置だけを保存します。球の中心からその位置までの向きで、光と模様を計算できます。",
    heading: { unity: "位置だけを頂点にしまう" },
  },
  "unity-sphere-share-faces": {
    recap: "面に点を一度だけ書きます。境目の三角形は隣の面の番号も使い、同じ場所の点を重ねずに結びます。",
    heading: { unity: "隣の面を参照して四角を閉じる" },
  },
  "unity-mesh-optimization": {
    recap: "三角形の組や頂点が並ぶ順を変えます。三角形が同じ場所を指すようにするので、形は保たれます。",
    heading: { unity: "三角形を並べる順番を比べる" },
  },
  "unity-octasphere": {
    recap: "八面体の面を二枚ずつ組にし、赤道で折った四枚のひし形と考えます。点を球へ移して丸くします。",
    heading: { unity: "折れ目をはさんで位置を求める" },
  },
  "unity-sphere-inverse-angles": {
    recap: "球の高さから縦の角度、水平の向きから横の角度を取り出して、画像の位置を決めます。",
    heading: { unity: "球の位置から模様の場所を求める" },
  },
  "unity-meridian": {
    recap: "地球儀で南極から北極まで伸びる縦の線です。中心から見た角度を等しく分けると、球の上で点の間隔がそろいます。",
    heading: { unity: "子午線を等しい角度で分ける" },
  },
  "unity-geodesic-line": {
    recap: "球の表面を離れずに二点を結ぶ最短の道です。二点と中心を通る平面で球を切り、断面の円の短い側をたどります。",
    heading: { unity: "球の上を最短で結ぶ" },
  },
  "unity-arc-angle": {
    recap: "長さ1の二本の矢印の内積を acos に渡すと、開いた角度が求まります。その半分だけ回すと、円弧の真ん中に着きます。",
    heading: { unity: "軸と角度から回転を作る" },
  },
  "unity-icosahedron": {
    recap: "同じ正三角形20枚でできた立体です。上下の極が二つ、その間の輪に五つずつ、合わせて12個の角があります。",
    heading: { unity: "正二十面体の角を二つの輪に置く" },
  },
  "unity-icosahedron-strip": {
    recap: "南極から北極へ続く四枚の面を一組にします。同じ組を周りに五つ並べ、境目の点の番号を共用します。",
    heading: { unity: "四枚の面を一つの帯にする" },
  },
  "unity-icosphere": {
    recap: "正二十面体の三角形を小さく分け、その点を球の上に置いた形です。元の角の周りに小さな三角形が並びます。",
    heading: { unity: "面を分けて二十面体球へ移す" },
  },
  "unity-unsigned-bits": {
    recap: "uint は32個の0と1で、0から4,294,967,295までを表します。左端からはみ出した桁を捨てると、最大値の次は0です。",
    heading: { unity: "32個の0と1を扱う" },
  },
  "unity-bit-shift-xor": {
    recap: "シフトは0と1の列を左右にずらします。XORは同じ位置の桁が違うと1なので、ずらした桁の影響を元の数に混ぜられます。",
    heading: { unity: "32個の0と1を扱う" },
  },
  "unity-small-hash": {
    recap: "種から始め、座標を一つずつ混ぜて32桁の数にします。同じ種と座標からは、いつも同じ数が出ます。",
    heading: { unity: "種と二つの座標を混ぜる" },
  },
  "unity-noise-domain": {
    recap: "箱の位置を模様用の目盛りで読み直します。模様の目盛りだけ細かくすると、箱を動かさずに細かい模様が出ます。",
    heading: { unity: "模様を読む場所を決める" },
  },
  "unity-normal-transform": {
    recap: "横だけ伸ばした面にも法線が垂直に立つよう、変形を戻す表の行と列を入れ替えた計算を使います。",
    heading: { unity: "平面の点を球と輪に移す" },
  },
  "unity-quad-hash": {
    recap: "四つの点のX、Y、Zを成分ごとに並べ替えます。Xの切り下げなどを同時にしても、結果は一点ずつの場合と同じです。",
    heading: { unity: "四つの座標を一度に計算する" },
  },
  "unity-value-noise": {
    recap: "等間隔の目盛りに、ハッシュから取り出した高さを置きます。目盛りと目盛りの間は、左右の高さをつないで求めます。",
    heading: { unity: "一本の線から始める" },
  },
  "unity-lattice-blend": {
    recap: "四隅なら二辺をZに沿ってつなぎ、次にXでつなぎます。八隅なら、途中にYの計算を足します。",
    heading: { unity: "四隅から中の一点を求める" },
  },
  "unity-quintic-fade": {
    recap: "距離を五次式で重みに直すと、0と1で傾きも傾きの変化も0です。隣のマスへ移るときに曲がり方が飛びません。",
    heading: { unity: "端で急に折れないようにする" },
  },
  "unity-noise-visualization": {
    recap: "形の点や法線を用意する仕事は共通です。箱の色と高さに使う数だけ、模様の種類ごとの処理に任せます。",
    heading: { unity: "形を描く部分を共用する" },
  },
  "unity-noise-gradient": {
    recap: "値が増える向きを矢印で表します。矢印が長いほど、同じ一歩で大きく値が変わります。",
    heading: { unity: "角の数を矢印に替える" },
  },
  "unity-perlin-noise": {
    recap: "角に置いた矢印と、角から調べる点までの差を掛け合わせます。角そのものでは差が0なので、高さも0です。",
    heading: { unity: "四隅の矢印と点までの差を比べる" },
  },
  "unity-perlin-amplitude": {
    recap: "矢印から作る高さの最大値を求めて、その数で割ります。二次元と三次元では、出せる高さの幅が異なります。",
    heading: { unity: "すべての方向の強さをそろえる" },
  },
  "unity-noise-octaves": {
    recap: "大きなうねりに、細かくて弱い模様を重ねます。各層を別の種で作り、足した値を重みの合計で割ります。",
    heading: { unity: "大きな模様に細かな模様を重ねる" },
  },
  "unity-noise-turbulence": {
    recap: "一層の値を出すたびに絶対値を取ります。谷が上へ折り返され、元の高さが0になる所に細い谷ができます。",
    heading: { unity: "谷を上へ折り返す" },
  },
  "unity-noise-tiling": {
    recap: "角の番号を格子の区切り数で折り返します。座標が1離れていてもハッシュに渡す番号と角からの差がそろいます。",
    heading: { unity: "左右の端で同じ番号を使う" },
  },
  "unity-voronoi-noise": {
    recap: "マスごとにハッシュで点を置きます。自分のマスと隣のマスの点までの距離を比べ、いちばん近い点を見つけます。",
    heading: { unity: "隣のマスに近い点がある" },
  },
  "unity-voronoi-second": {
    recap: "最短距離を更新したら、それまでの一番を二番に移します。二つの距離が等しい所では、引き算の結果が0になります。",
    heading: { unity: "二番目も覚えて境目を出す" },
  },
  "unity-voronoi-distance": {
    recap: "斜めの直線の長さは、各方向の差を二乗して足してから平方根を取ります。チェビシェフ距離は方向ごとのずれの最大です。",
    heading: { unity: "定規とチェスの王で比べる" },
  },
  "unity-simplex-kernel": {
    recap: "角の近くでは影響を強くし、離れると弱くします。範囲の外は0にし、調べる点まで届いた角の寄与を足します。",
    heading: { unity: "角から離れるほど薄くする" },
  },
  "unity-simplex-grid": {
    recap: "斜めにずらした座標でマスを選び、どの軸の小数部分が大きいかで角を選びます。選んだ角を元の座標へ戻して距離を測ります。",
    heading: { unity: "三角形の三つの角を選ぶ" },
  },
  "unity-surface-displacement": {
    recap: "各頂点の座標でノイズを読みます。値に変位の倍率を掛け、頂点の高さに使います。",
    heading: { unity: "高さを動かす変位" },
  },
  "unity-noise-derivative": {
    recap: "微分は、その点で横に少し進んだときの高さの変わり方です。高さと各軸の傾きを一組で返します。",
    heading: { unity: "値と微分を一組にする" },
  },
  "unity-noise-product-rule": {
    recap: "二つの数を掛けた結果の傾きは、前の傾きと後ろの値の積、前の値と後ろの傾きの積を足して求めます。",
    heading: { unity: "一つの角の重みを微分する" },
  },
  "unity-noise-chain-rule": {
    recap: "座標を2倍してから模様を読むと、同じ一歩で模様の中を2倍進みます。傾きにもその倍率を掛けます。",
    heading: { unity: "倍率を追う連鎖律" },
  },
  "unity-analytic-normal": {
    recap: "X と Z の傾きに負号を付け、間に上向きの1を入れます。長さを1にそろえると、面に垂直な矢印ができます。",
    heading: { unity: "傾きから解析的な法線を作る" },
  },
  "unity-smooth-turbulence": {
    recap: "絶対値で折り返した谷を三次式に通します。元の値が0に近づくほど傾きが小さくなり、谷底が丸くなります。",
    heading: { unity: "滑らかなタービュランス" },
  },
  "unity-interpolation-derivative": {
    recap: "二つの値を混ぜるときは、値そのものの変化と、混ぜる割合の変化を別々に求めて足します。",
    heading: { unity: "補間の微分" },
  },
  "unity-distance-derivative": {
    recap: "直線距離では、置いた点から調べる点への差を距離で割ります。各成分は、その方向へ進んだときの距離の傾きです。",
    heading: { unity: "距離の微分" },
  },
  "unity-smooth-minimum": {
    recap: "近い候補の値と傾きを混ぜます。いちばん近い点が替わる場所でも、傾きが急に反対向きになるのを防げます。",
    heading: { unity: "滑らかな最小値" },
  },
  "unity-log-sum-exp": {
    recap: "近い点ほど大きな重みになるよう、距離を指数へ変えます。重みを足してから対数を取り、距離の大きさへ戻します。",
    heading: { unity: "滑らかな最小値" },
  },
  "unity-spherical-displacement": {
    recap: "半径1の球でノイズを読み、1を足した倍率で元の位置を伸ばします。値が0.2なら、半径は1.2です。",
    heading: { unity: "球の半径を変える" },
  },
  "unity-bitangent": {
    recap: "面に沿う接線と、面から出る法線の両方に垂直な向きを作ります。もう一本の接線として面の向きを調べられます。",
    heading: { unity: "もう一本の接線を立てる" },
  },
  "unity-derivative-projection": {
    recap: "傾きの矢印から、球の中心から外へ向く分を引きます。残った面に沿う分で、起伏のある球の法線を傾けます。",
    heading: { unity: "傾きを接平面へ写す" },
  },
  "unity-particle-system": {
    recap: "小さな粒を生み、位置や色を時間で変え、寿命が来たら消します。たくさんの粒で面の上の流れを見せられます。",
    heading: { path: "空中に、いま何枚あるか", unity: "粒子を生んで消す" },
  },
  "unity-particle-job": {
    recap: "粒子ごとの位置と速さを、別々の欄から読み書きします。粒子の更新時にジョブを予約し、計算を分担させます。",
    heading: { unity: "粒子の位置と速さを更新する" },
  },
  "unity-surface-flow": {
    recap: "高さが増える向きの反対へ粒子を動かします。面から浮かないよう、高さも同じノイズから求め直します。",
    heading: { unity: "斜面を下る速さを求める" },
  },
  "unity-curl-noise": {
    recap: "高さの傾きを横へ90度向けると、同じ高さの線に沿って進めます。球では中心からの向きと傾きの外積を使います。",
    heading: { unity: "傾きを横へ向けて流す" },
  },
  "prototypes-hit-factor": {
    recap: "板の中心から球までの横の差を、板と球の半幅の和で割ります。−1以上1以下なら届き、数の符号と大きさで返す向きを決めます。",
    heading: { unity: "パドルのどこへ当たったかを数にする" },
  },
  "prototypes-game-loop": {
    recap: "今が開始待ちか対戦中かを数や名前で覚えます。対戦中は板、球、当たりと得点の順に計算し、最後に結果を描きます。",
    heading: { unity: "得点から次の試合までをつなぐ" },
  },
  "prototypes-reactive-light": {
    recap: "明るさの高い場所から周囲に光を足し、発光がにじむように見せます。球や得点側の明るさを上げると、どこで何が起きたか伝わります。",
    heading: { unity: "光とカメラで接触を伝える" },
  },
  "prototypes-spring-camera": {
    recap: "元の位置との差が大きいほど強く引き戻し、揺れの速さに応じて勢いを弱めます。短い時間に分けて計算すると戻り方が安定します。",
    heading: { unity: "光とカメラで接触を伝える" },
  },
  "unity-hex-neighbors": {
    recap: "六角盤の隣は上下左右と斜め2つです。偶数列の斜めは行を1増やし、奇数列の斜めは行を1減らして調べます。",
    heading: { unity: "六つの隣を数える" },
  },
  "unity-bitmap-symbol": {
    recap: "横5個、縦7個の点を35個のスイッチにします。数字や印ごとに、スイッチが入った場所だけ立方体を置きます。",
    heading: { unity: "35個の立方体で数字を描く" },
  },
  "unity-flood-fill": {
    recap: "隣に地雷がないマスから、未公開の隣を調べます。数字のあるマスも開きますが、次に調べる候補を増やすのは0のマスです。",
    heading: { unity: "印を付け、空いた領域を開く" },
  },
  "unity-variable-jump": {
    recap: "押している間は、決めた時間まで上向きの力を足します。早く離すと加速が短くなり、長く押すと高く跳びます。",
    heading: { unity: "押した長さでジャンプを変える" },
  },
  "unity-skyline-pooling": {
    recap: "建物を右隣の参照でつなぎます。左端から画面外へ出た建物を返し、右端に置く次の建物として使えます。",
    heading: { unity: "建物を列につなぎ再利用する" },
  },
  "unity-substep-collision": {
    recap: "一度に大きく進まず、1フレームの時間を細かく分けます。進むたびに屋上の床や天井を調べて、壁を通り抜けるのを防ぎます。",
    heading: { unity: "1フレームを短く刻む" },
  },
  "unity-character-controller": {
    recap: "プレイヤーを細長いカプセルで囲みます。動かす向きと速さを渡すと、カプセルが壁にぶつかり、壁に沿って滑ります。",
    heading: { unity: "壁に沿って歩く" },
  },
  "maze-growing-tree": {
    recap: "通路を伸ばせるマスを候補に入れます。まだ来ていない隣へ通路を開き、残りの候補がなくなるまで繰り返します。",
    heading: { unity: "通路を一本ずつ伸ばす" },
  },
  "unity-job-random": {
    recap: "ジョブへ種を渡し、その中で乱数を作る道具を用意します。同じ種と同じ順の呼び出しから、同じ地雷の配置を作れます。",
    heading: { unity: "地雷のくじを引き直さない" },
  },
  "maze-scent": {
    recap: "開いた通路の先と、匂いの差の20%を交換してから半分にします。プレイヤーのいるマスには匂いを1と書きます。",
    heading: { unity: "前回の匂いから次の匂いへ" },
  },
  "maze-double-buffering": {
    recap: "前回の値を読む配列と次の値を書く配列を分けます。全てのマスを書き終えてから、配列の役目を入れ替えます。",
    heading: { unity: "前回の匂いから次の匂いへ" },
  },
  "maze-agent": {
    recap: "赤と青は移動できる隣の中で匂いが強い方へ進みます。黄色は匂いが弱い方へ進むので、プレイヤーが近づくと逃げます。",
    heading: { unity: "匂いを比べて追う・逃げる" },
  },
  "unity-native-list": {
    recap: "ジョブへ渡せる、長さを変えられる入れ物です。Add で一つ足し、Clear で空にします。使い終わったら Dispose で返します。",
    heading: { unity: "増えていく道を入れ物に足す" },
  },
  "unity-tile-path": {
    recap: "一枚に入り口が8個、橋が4本あります。入った番号の相手へ進み、渡った橋に印を付けます。印が付いた橋に来ると得点を足さずに止まります。",
    heading: { unity: "使用済みの橋には入れない" },
  },
  "unity-match-board": {
    recap: "Match3Game が盤面の数字を変え、Game が駒の動きを受け持ちます。消す場所は先に決まり、画面では縮む動きで結果を伝えます。",
    heading: { unity: "盤面の数字と見た目を分ける" },
  },
  "unity-match-cascade": {
    recap: "そろった列を消し、上にある駒を穴の数だけ下げます。上に駒を足したら、また同じ駒が3個以上並んでいないかを調べます。",
    heading: { unity: "穴の数だけ落とし、三連を探し直す" },
  },
  "unity-match-scoring": {
    recap: "得点は列の長さに倍率を掛けます。一手の中で列ごとに倍率を1増やします。長さ3の列が二つ交差すると、駒は5個消え、得点は3＋6で9です。",
    heading: { unity: "五マスを消して九点を得る" },
  },
  "unity-match-move-search": {
    recap: "隣り合う駒を一時的に交換し、同じ駒が3個以上並ぶかを調べます。盤面は元に戻し、そろう交換だけを次に打てる手として覚えます。",
    heading: { unity: "次の手がなくなったら終える" },
  },
  "unity-wrapped-distance": {
    recap: "幅10の場所では、一方の端を越えると反対側へ出ます。右端の4.8から左端の−4.8へは、端をまたいで右に0.4進むと届きます。",
    heading: { unity: "端を越える世界を作る" },
  },
  "unity-soft-bounce": {
    recap: "二つの球が重なると、重なりの分だけ互いから遠ざかる速さを加えます。小さな重さの球の方が、大きく速さが変わります。",
    heading: { unity: "重なった分だけ押し戻す" },
  },
  "unity-smooth-damp": {
    recap: "目標へ近づくほど速さを落とし、行き過ぎを抑えます。今の位置と目標、今の速さ、追い付く時間の目安を渡します。",
    heading: { unity: "プレイヤーを動かして後ろへ撃つ" },
  },
  "unity-render-extrapolation": {
    recap: "次に計算する時刻まで少し時間が残ったら、最後の位置へ速さと余り時間を掛けた分を足します。その場所へ絵を描くと、画面でも球が少しずつ進みます。",
    heading: { unity: "0.01秒の計算と画面をつなぐ" },
  },
  "unity-native-reference": {
    recap: "得点のように数が一つだけのときに使う入れ物です。ジョブが書いた値は、ジョブの完了を待ってから Value で読みます。",
    heading: { unity: "プレイヤーを動かして後ろへ撃つ" },
  },
  "tower-breadth-first-search": {
    recap: "目的地に0を書き、そこから一歩のマスに1、次に二歩のマスに2を書きます。各マスの矢印は、一歩近いマスを指します。",
    heading: { unity: "目的地から一歩ずつ距離を広げる" },
  },
  "tower-tile-exit": {
    recap: "道をマスとマスの境で区切ります。出口に着いた位置を次の入り口に使うので、マスが変わっても敵が飛びません。",
    heading: { unity: "タイルの境から次の境へ進む" },
  },
  "tower-quarter-turn": {
    recap: "角では円を四分の一だけ回ります。半径0.5なら道は約0.785。速さが毎秒1なら、曲がりきるまで約0.785秒です。",
    heading: { unity: "曲がる道の長さで時間を決める" },
  },
  "tower-target-range": {
    recap: "射程は塔から光線が届く距離です。円の端に敵の当たり判定が重なる間は狙えます。中心の距離と半径の和を比べます。",
    heading: { unity: "敵の大きさも射程に含める" },
  },
  "tower-physics-sync": {
    recap: "敵を動かした後、その位置を当たり判定の計算へ一度伝えます。塔はそのあとに調べるので、今の敵の位置で狙えます。",
    heading: { unity: "移動した位置を物理の計算へ渡す" },
  },
  "tower-damage-rate": {
    recap: "一秒で10減る塔なら、0.2秒の更新では体力から2を引きます。同じ長さだけ照らせば、何回に分けて更新しても同じ量です。",
    heading: { unity: "一秒あたりのダメージを渡す" },
  },
  "tower-ballistic-path": {
    recap: "横は毎秒同じ距離を進み、高さは上へ進む分から重力で落ちる分を引きます。高さから引く量は秒数を二回掛けて求めます。",
    heading: { unity: "横へ進む量と落ちる量を分ける" },
  },
  "tower-launch-angle": {
    recap: "同じ速さで同じ床へ届く角度が二つあれば、高い方を使います。発射から着弾までに敵が移動しても、狙った床は変わりません。",
    heading: { unity: "狙った床へ届く角度を求める" },
  },
  "tower-blast-radius": {
    recap: "着地した瞬間に、爆発の円に触れる敵から一度だけ体力を引きます。そのあと円に入っても、この爆発では体力が減りません。",
    heading: { unity: "爆発の境目に触れた敵をまとめて撃つ" },
  },
  "tower-animation-curve": {
    recap: "時刻と値を組にして置き、目印の間は曲線から読みます。0.5秒で消える絵なら、0.25秒後は曲線の0.5の位置を読みます。",
    heading: { unity: "爆発の境目に触れた敵をまとめて撃つ" },
  },
  "tower-spawn-wave": {
    recap: "一つの出現列に敵の種類・数・間隔を書きます。出現列を順に並べると波になり、波を順に並べると一試合になります。",
    heading: { unity: "列を波に、波をシナリオに並べる" },
  },
  "tower-wave-remainder": {
    recap: "1.2秒の更新で最初の波が1秒で終われば、残り0.2秒で次の波を進めます。余りを捨てないので出現が遅れません。",
    heading: { unity: "余った時間を次の列へ渡す" },
  },
  "tower-game-outcome": {
    recap: "先に体力が0かを見ます。体力が残っていて、全波の出現を終え、盤面から敵がいなくなったら勝利です。",
    heading: { unity: "目的地へ抜けた敵を数え、勝敗を決める" },
  },
  "tower-playable-graph": {
    recap: "クリップから今の姿を読み、必要なら二つの姿を混ぜ、最後に敵の見た目を動かす Animator へ送ります。",
    heading: { unity: "動きと表示をつなぎ、再生の速さを変える" },
  },
  "tower-animation-blend": {
    recap: "前の動きの割合を下げ、次の動きの割合を上げます。0.2秒で切り替えるなら、0.1秒の時点では半分ずつです。",
    heading: { unity: "二つの姿を少しずつ混ぜる" },
  },
  "tower-root-motion": {
    recap: "歩く姿に合わせてモデル自体を移動させる機能です。道に沿う位置を親の側で決めるときは、見た目の子ではこの機能を切ります。",
    heading: { unity: "別のモデルへ動きを付け替える" },
  },
  "flow-uv-distortion": {
    recap: "右へ0.1進んで見せたいときは、今の位置より0.1左の絵を読みます。場所ごとに引く方向を変えると、模様がゆがみます。",
    heading: { unity: "模様を読む場所だけを動かす" },
  },
  "flow-data-texture": {
    recap: "赤と緑に横と縦の向きを入れます。読み取った0.5をちょうど0として使うため、明るさの補正を切っておきます。",
    heading: { unity: "画像を数字の入れ物にする" },
  },
  "flow-two-phases": {
    recap: "同じ模様を別の時刻で二枚読みます。一枚が0に戻る瞬間にはその重みも0になり、もう一枚が重み1で見えます。",
    heading: { unity: "二枚を交代させて巻き戻しを隠す" },
  },
  "flow-derivative-map": {
    recap: "場所ごとに、横と縦へ進むと高さがどれだけ増えるかを画像に入れます。二つの傾きから、面に垂直な向きを戻せます。",
    heading: { unity: "高さの増え方から光の向きを決める" },
  },
  "directional-flow-uv": {
    recap: "流れに平行な向きと横切る向きを決め、その二本を物差しにして絵を読みます。絵の上で得た傾きは板の向きへ戻します。",
    heading: { unity: "流れる方向へ模様を向ける" },
  },
  "tiled-directional-flow": {
    recap: "横と縦に半区画ずらした四組を重ねます。各組は自分の端で重みが0になり、その場所は隣の組から読んだ模様が埋めます。",
    heading: { unity: "半区画ずつ重ねて境目を消す" },
  },
  "dual-flow-grid": {
    recap: "四分の一区画ずれたもう一つの格子を作り、二つを半分ずつ混ぜます。一方の光が弱い場所を、もう一方が補います。",
    heading: { unity: "二つの格子で光のむらを散らす" },
  },
  mipmap: {
    recap: "遠くの物には、小さく作っておいた画像を使います。画面の一点に入りきらない細かな模様がちらつくのを抑えます。",
    heading: { unity: "半区画ずつ重ねて境目を消す" },
  },
  "gerstner-wave": {
    recap: "水面を組む点を、元の場所のまわりで円を描くように動かします。山では点が集まり、谷では点が離れます。",
    heading: { unity: "同じ点を円に沿って動かす" },
  },
  "wave-steepness": {
    recap: "波長が同じなら、この値を上げるほど山が鋭くなります。波を重ねるときは値の合計を1未満にして折り返しを防ぎます。",
    heading: { unity: "波長に合わせて高さと速さを決める" },
  },
  "wave-phase-speed": {
    recap: "波長から水面の山が何秒でどこまで移るかを決めます。同じ重力で比べると、長い波ほど山が速く進みます。",
    heading: { unity: "波長に合わせて高さと速さを決める" },
  },
  "unity-transparent-order": {
    recap: "透ける水を描く前に、床や石のような透けない物を描きます。水の描画でその色を読み、計算した色を書きます。",
    heading: { unity: "背景を描いてから水を重ねる" },
  },
  "unity-depth-texture": {
    recap: "カメラから手前の物までの距離が入った画像です。底が9、水面が5なら、水の中を通る分は9−5で4です。",
    heading: { unity: "水の中を通る長さを測る" },
  },
  "unity-opaque-texture": {
    recap: "透けない物を描いた時点の画面を、色の画像として残します。水を描くときは見たい画面の位置を渡して背景色を読みます。",
    heading: { unity: "すでに描いた背景の色を読む" },
  },
  "unity-water-fog": {
    recap: "同じ濃さなら、水の中を長く通るほど背景が見えにくくなります。濃さ0.25で長さ4なら、背景と霧の色を半分ずつ混ぜます。",
    heading: { unity: "深いほど青い色へ近づける" },
  },
  "unity-screen-refraction": {
    recap: "水の傾きで底の絵を読む位置を少しずらします。そこに水面より手前の物があれば、ずらす前の位置から読み直します。",
    heading: { unity: "水面の傾きで背景をずらす" },
  },
  "render-pipeline": {
    recap: "カメラに映る物を選び、空や物をどの順番で描くか決める一連の手順です。カメラが二台なら二台の視点で順に行います。",
    heading: { unity: "描画の手順を自分で受け持つ" },
  },
  "render-pipeline-asset": {
    recap: "Project に保存する設定です。そこから描画を受け持つクラスを作り、Unity が毎フレーム描くカメラを渡します。",
    heading: { unity: "描画の手順を自分で受け持つ" },
  },
  "render-graph": {
    recap: "描く作業と、各作業が扱う色や奥行きを先に登録します。空を描く作業は、物が残した奥行きを使って空の見える場所を決めます。",
    heading: { unity: "一枚の画面に必要な仕事を登録する" },
  },
  "command-buffer": {
    recap: "絵を描く側へ渡す命令の控えです。作業中は『このリストの物を描く』と書き、まとめて渡した命令を順に実行します。",
    heading: { unity: "一枚の画面に必要な仕事を登録する" },
  },
  "depth-buffer": {
    recap: "画面の場所ごとに、いちばん手前に描いた物の近さを残します。同じ画素の奥にある物は、その記録を使って見分けます。",
    heading: { unity: "一枚の画面に必要な仕事を登録する" },
  },
  culling: {
    recap: "カメラに映りようがない物を描く候補から外します。全体が画面より右にある箱なら、描く指示を出さずに済みます。",
    heading: { unity: "カメラに映る候補を選ぶ" },
  },
  "renderer-list": {
    recap: "映る候補から、その作業で描く物を選び、順番を決めたリストです。透ける板は遠い物からリストに並べます。",
    heading: { unity: "カメラに映る候補を選ぶ" },
  },
  "render-queue": {
    recap: "材質に付ける、描く順番の目安となる番号です。たとえば2000の箱は透けない物、3000の板は透ける物の組に入ります。",
    heading: { unity: "不透明な物から空と半透明へ進む" },
  },
  "camera-clear-flags": {
    recap: "カメラが描き始める前に消す物を決めます。Depth Only なら一台目の色を残し、物の近さだけ調べ直します。",
    heading: { unity: "二台のカメラで同じ画像を描く" },
  },
  "draw-call": {
    recap: "画面を描く側の GPU への『この形を描いて』という一回の指示です。まとめずに球を三つ描くなら三回の指示を送ります。",
    heading: { unity: "一回の描画指示を数える" },
  },
  "srp-batcher": {
    recap: "同じ描き方を使う指示のあいだで、材質の値を準備し直す手間を減らします。球三つに対する三回の指示はそのままです。",
    heading: { unity: "材質の準備を繰り返さずに済ませる" },
  },
  "shader-constant-buffer": {
    recap: "いっしょに GPU へ渡す値を入れるまとまりです。材質に共通の色と、物ごとに変わる位置を別の組に置けます。",
    heading: { unity: "材質の準備を繰り返さずに済ませる" },
  },
  "srp-instancing": {
    recap: "同じ形と共通の材質を使う物を、色や場所の列と一緒に渡します。一回の指示で色違いの球をいくつも並べられます。",
    heading: { unity: "同じ形を一度の指示で並べる" },
  },
  "alpha-clipping": {
    recap: "不透明さが境目より小さい部分を描かず、穴を開けます。境目が0.5なら0.2は穴になり、0.8の部分は残ります。",
    heading: { unity: "透明に混ぜるか穴を開けるか選ぶ" },
  },
  "directional-light": {
    recap: "太陽のような遠い光を、どこでも同じ向きから届く光として扱います。光の位置を動かしても明るい面は変わりません。",
    heading: { unity: "遠くの光を向きで表す" },
  },
  "light-incidence": {
    recap: "面から出る向きと光が来る向きの内積を求めます。向きの開きが60度なら光の半分を使い、裏からの光は0にします。",
    heading: { unity: "二本の矢印から光の量を求める" },
  },
  brdf: {
    recap: "面が受けた光を、広く返す分と見る向きに集めて返す分に分けます。つるつるした金属では狭い範囲に光沢が見えます。",
    heading: { unity: "広がる光と光沢へ配分する" },
  },
  "premultiplied-alpha": {
    recap: "広く返す光だけを先にアルファ倍します。アルファが0.25なら広がる光は四分の一になり、光沢の強さは保ちます。",
    heading: { unity: "透明になっても光沢を残す" },
  },
  "unity-shadow-map": {
    recap: "光から見た手前の物までの距離を画像に残します。床がその距離より奥にあれば、手前の物が光を遮ります。",
    heading: { unity: "光から見た距離を保存する" },
  },
  "unity-shadow-atlas": {
    recap: "光や距離の区切りごとに、影の画像を一枚の大きな画像へ並べます。光が違えば読む区画も変わります。",
    heading: { unity: "一枚へ複数の影を詰める" },
  },
  "unity-shadow-cascades": {
    recap: "カメラから近い範囲を小さく切り出し、同じ数のマスを割り当てます。手前の影を細かく描けます。",
    heading: { unity: "近くの影へ細かいマスを使う" },
  },
  "unity-shadow-bias": {
    recap: "光からの距離の小さな誤差で、床が自分の影に入り込むことがあります。比べる値や場所を少しずらして防ぎます。",
    heading: { unity: "面が自分に影を落とす誤差を減らす" },
  },
  "unity-shadow-pcf": {
    recap: "影の画像の近くのマスでも光が届くか比べます。比べた結果を混ぜるので、影の端が少しずつ明るくなります。",
    heading: { unity: "影の境目を数回比べて混ぜる" },
  },
  "unity-baked-light": {
    recap: "壁や床に当たって跳ね返る光を、エディターで先に調べて保存します。画面を描くときは保存した値を読みます。",
    heading: { unity: "動かない光を先に計算する" },
  },
  "unity-lightmap": {
    recap: "床や壁の場所ごとに届いた光を画像へ保存します。同じ材質の床でも、壁の脇と部屋の中央で違う光を読めます。",
    heading: { unity: "面ごとに保存先の場所を決める" },
  },
  "unity-light-probe": {
    recap: "空間に置いた測定点へ、周囲の光を保存します。動く球は周りの点を混ぜて、今いる場所の光を求めます。",
    heading: { unity: "動く物は空間の光を受け取る" },
  },
  "unity-light-probe-proxy-volume": {
    recap: "長い物のあちこちで光を読めるよう、周りの測定値を物の中の細かい格子に移して使います。",
    heading: { unity: "長い物は場所ごとに光を読む" },
  },
  "unity-meta-pass": {
    recap: "光を先に計算する側へ、面が返す色や自分から出す光を教えます。保存する光を計算するときに使います。",
    heading: { unity: "焼くための材質の色を渡す" },
  },
  "unity-emission": {
    recap: "自分から光る面は、光を当てなくても明るく見えます。事前計算にその光を渡せば周りの物にも届きます。",
    heading: { unity: "自分から光る面を作る" },
  },
  "unity-shadow-mask": {
    recap: "屋根などが直接光を通す割合を、床や壁の場所ごとに保存します。0.25の地点には、その光の四分の一が届きます。",
    heading: { unity: "屋根が直接光を遮る割合を保存する" },
  },
  "unity-occlusion-probe": {
    recap: "空間の測定点ごとに、直接光を通す割合も保存します。球を屋根の下へ動かすと、近くの暗い点の値が強く効きます。",
    heading: { unity: "動く球は周りの点から読む" },
  },
  "unity-distance-shadow-mask": {
    recap: "カメラ近くでは毎回描く影、離れた所では保存した影を使います。境目では両方を少しずつ混ぜます。",
    heading: { unity: "距離に合わせて影を渡す" },
  },
  "unity-lod-group": {
    recap: "画面で小さく映る看板は、金具のない簡略な形でも見分けられます。各段に使う物を登録しておきます。",
    heading: { unity: "小さく見える物は簡略な形に替える" },
  },
  "unity-lod-crossfade": {
    recap: "形を替える途中では、古い形が空けた画素を新しい形が使います。色と影の両方へ同じ判定を入れます。",
    heading: { unity: "切り替えの途中は二つの形で画素を分ける" },
  },
  "unity-reflection-probe": {
    recap: "置いた場所から六方向を撮影し、箱の六面へ保存します。見る向きと面の向きで、読む色が変わります。",
    heading: { unity: "折り返した向きの景色を読む" },
  },
  "unity-reflection-mip": {
    recap: "同じ景色を細かい画像からぼかした画像まで用意します。粗い面ほどぼかした段から色を読みます。",
    heading: { unity: "面の粗さと見る角度で、映り込みを変える" },
  },
  "unity-fresnel-reflection": {
    recap: "正面から見る面より、横から見る面で映り込みを強めます。球では輪郭に近いほど影響が大きくなります。",
    heading: { unity: "面の粗さと見る角度で、映り込みを変える" },
  },
  "unity-albedo-map": {
    recap: "光を受ける前の地の色です。基板の緑と金属の色を画像で分けても、光を受けてできる暗さは別に求めます。",
    heading: { unity: "模様の色と光る場所を別々に読む" },
  },
  "unity-material-mask-map": {
    recap: "画像の赤、緑、青、アルファを別々の設定として読みます。赤は金属らしさ、緑は回り込む光、青は細部の強さ、アルファは滑らかさです。",
    heading: { unity: "一枚の画像から光の返し方を読む" },
  },
  "unity-detail-map": {
    recap: "大きな模様を貼った面へ、細かな傷を何度も繰り返して重ねます。元の UV から二枚の画像の読み先を別々に求めます。",
    heading: { unity: "傷は地の模様より細かく繰り返す" },
  },
  "unity-tangent-space": {
    recap: "矢印を、面の右、上、正面を基準に表します。板を回すと三本の基準も回るので、同じ画像でも世界での矢印の向きが変わります。",
    heading: { unity: "溝の向きを画像から読み取る" },
  },
  "unity-point-light": {
    recap: "電球のように一点から全方向へ光が広がります。各画素から光の位置までを結び、そこでの光の向きを求めます。",
    heading: { unity: "電球と面を結んで光の向きを求める" },
  },
  "unity-inverse-square": {
    recap: "距離を二乗した値で、光の強さを割ります。距離が2倍なら同じ広さの面に届く光は四分の一です。",
    heading: { unity: "離れた面へ届く光を弱める" },
  },
  "unity-spot-light": {
    recap: "懐中電灯のように円すいの中へ光を出します。中心から外へ向かうほど弱め、外側の境目で0にします。",
    heading: { unity: "懐中電灯は中心の向きから外れると弱める" },
  },
  "unity-per-object-light-list": {
    recap: "物の近くにある光の番号だけを、その物を描くシェーダーへ渡します。離れた部屋にある光を毎回調べる必要がなくなります。",
    heading: { unity: "物ごとに、候補にする光を減らす" },
  },
  "unity-local-shadows": {
    recap: "スポットライトは一方向、点光源は六方向から遮る物を描きます。光から見た距離を比べ、面へ光が届くか調べます。",
    heading: { unity: "点光源には六方向が必要" },
  },
  "unity-perspective-divide": {
    recap: "光から遠い物を小さく写す変換では、最後の成分でも割ります。変換後の座標を割ってから、影の画像を読む場所を決めます。",
    heading: { unity: "遠くほど広く写る位置を読み戻す" },
  },
  "unity-perspective-projection": {
    recap: "窓から見る景色のように、離れた物ほど小さく写します。光から離れるほど、同じ画像の横幅へ入る範囲が広がります。",
    heading: { unity: "スポットライトの位置から距離を描く" },
  },
  "unity-post-processing": {
    recap: "物を描き終えた画像を一度保存し、その色を読んで表示用の色を作ります。設定がないカメラでは加工を飛ばします。",
    heading: { unity: "描いた画像を加工する" },
  },
  "unity-bloom": {
    recap: "画像の明るい部分を取り出し、周りへぼかして元の色へ足します。光源の近くに光が広がって見える効果を作ります。",
    heading: { unity: "明るい所をにじませる" },
  },
  "unity-bloom-pyramid": {
    recap: "縦横を半分にした画像を段ごとに作ります。小さな画像から大きな画像へぼかしを足して戻し、広いにじみを作ります。",
    heading: { unity: "明るい所をにじませる" },
  },
  "unity-fullscreen-triangle": {
    recap: "画面より大きな三角形を一枚描きます。内側に入る画素ごとに入力画像の色を読み、加工した色を別の画像へ書きます。",
    heading: { unity: "画面を覆う三角形で一画素ずつ計算する" },
  },
  "unity-bloom-threshold": {
    recap: "Thresholdでにじみの元にする明るさを決め、Kneeで境目の幅を丸めます。境目付近で取り出す量が少しずつ増えます。",
    heading: { unity: "明るさの境目を滑らかにする" },
  },
  "unity-gaussian-blur": {
    recap: "周りの色を混ぜるとき、中央を多く、遠い所を少なく使います。横に混ぜた画像を縦にも混ぜ、両方向へぼかします。",
    heading: { unity: "横へ混ぜてから縦へ混ぜる" },
  },
  "unity-bicubic-upsampling": {
    recap: "小さい画像を大きくするとき、周囲の画素まで使って間の色を埋めます。読む回数は増えますが、四角い境目が目立ちにくくなります。",
    heading: { unity: "小さい画像を足して戻す" },
  },
  "unity-hdr": {
    recap: "LDRでは1が上限です。HDRは途中の画像に1を超える明るさを保存します。明るさ2と8の差をにじみの計算に使えます。",
    heading: { unity: "1を超える明るさを保存する" },
  },
  "unity-fireflies": {
    recap: "一画素ほどの強い光は、動くと大きなにじみをちらつかせます。周囲を読む際、強すぎる色の重みを減らして弱めます。",
    heading: { unity: "点のちらつきを弱める" },
  },
  "unity-luminance": {
    recap: "赤・緑・青に違う重みを掛けて足し、見た目の明るさを一つの数にします。同じ強さでも緑は青より明るく感じます。",
    heading: { unity: "点のちらつきを弱める" },
  },
  "unity-scattering-bloom": {
    recap: "元の光を少し減らし、その分を周囲へ広げます。光を足す量と散らす割合を分け、画面全体の明るさを調整します。",
    heading: { unity: "光を足す量と散らす量を分ける" },
  },
  "unity-tone-mapping": {
    recap: "1を超える明るさを、表示できる範囲へ収めます。強い光どうしの差を残しながら、画面に出す色を作ります。",
    heading: { unity: "明るさを画面の範囲へ収める" },
  },
  "unity-color-grading": {
    recap: "描き終えた画像の明るさや色合いを整えます。光や材質の計算に続けて、画面全体の雰囲気を選べます。",
    heading: { unity: "色を整えてから明るさを収める" },
  },
  "unity-post-exposure": {
    recap: "露出を1増やすと色の値を二倍にし、1減らすと半分にします。画面へ収める前の明るさをそろえます。",
    heading: { unity: "露出とコントラストを変える" },
  },
  "unity-color-contrast": {
    recap: "基準の明るさからどれだけ離すかを決めます。差を広げると暗い所はより暗く、明るい所はより明るくなります。",
    heading: { unity: "露出とコントラストを変える" },
  },
  "unity-white-balance": {
    recap: "白く見せたい基準に合わせ、赤・緑・青の釣り合いを変えます。照明の色が変わったような画面の偏りを調整できます。",
    heading: { unity: "白の基準と色の鮮やかさを選ぶ" },
  },
  "unity-hue-saturation": {
    recap: "色相は赤から緑のように色合いを動かします。彩度は灰色に近づける量を変え、色の鮮やかさを調整します。",
    heading: { unity: "白の基準と色の鮮やかさを選ぶ" },
  },
  "unity-split-toning": {
    recap: "暗い所へ寄せる色と、明るい所へ寄せる色を別々に決めます。境目の釣り合いも変えて画面の雰囲気を整えます。",
    heading: { unity: "暗い所と明るい所を別々に染める" },
  },
  "unity-channel-mixer": {
    recap: "出力の赤・緑・青を、入力の三色の足し算で作ります。赤へ緑を混ぜる量などを、色ごとに指定できます。",
    heading: { unity: "赤・緑・青の材料を混ぜ直す" },
  },
  "unity-shadows-midtones-highlights": {
    recap: "明るさから暗部・中間・明部の割合を求め、それぞれの色を混ぜます。境目を滑らかにし、色が急に切り替わるのを防ぎます。",
    heading: { unity: "暗部・中間・明部の割合を分ける" },
  },
  "unity-color-lut": {
    recap: "代表となる入力の色を先に加工して保存します。画素を描くときは近くの結果を表から読み、間の色を埋めます。",
    heading: { unity: "色の変換表を先に作る" },
  },
  "unity-log-color": {
    recap: "明るさの大きな値ほど間隔を縮め、1を超える光も色の変換表へ入れます。表を作るときに元の明るさへ戻して加工します。",
    heading: { unity: "色の変換表を先に作る" },
  },
  "unity-camera-final-blend": {
    recap: "カメラごとに描いた画像を仕上げ、最後に重ねます。新しい色と下の色へ掛ける割合を選び、置き換えや半透明の重ね合わせを作ります。",
    heading: { unity: "カメラの画像を最後に重ねる" },
  },
  "unity-camera-rendering-layers": {
    recap: "物と光に目印を付け、同じ目印が一つでもある組を照らします。カメラにも目印を指定すれば、描く物や集める光を選べます。",
    heading: { unity: "描く物と光へ同じ印を付ける" },
  },
  "unity-particle-flipbook": {
    recap: "一枚の画像に並べたコマを順に読みます。前後の二枚を途中の割合で混ぜると、粒の絵が急に切り替わる境目を弱められます。",
    heading: { unity: "二枚のコマを混ぜて動きをつなぐ" },
  },
  "unity-particle-soft-fade": {
    recap: "カメラまでの距離や、保存した壁の奥行きとの差から粒を薄くします。近づいたときの大きな板や、壁と交わる線を目立ちにくくします。",
    heading: { unity: "近くや交点で粒を薄くする" },
  },
  "unity-particle-distortion": {
    recap: "不透明な物を描いた背景を先に保存します。粒の模様から読む位置を少しずらすと、粒の向こうの景色がゆがんで見えます。",
    heading: { unity: "背景の読む位置をずらす" },
  },
  "unity-render-scale": {
    recap: "縦横へ同じ倍率を掛けます。倍率0.5なら画素数は4分の1、倍率2なら4倍です。最後に表示先の大きさへ戻します。",
    heading: { unity: "表示の大きさと描く大きさを分ける" },
  },
  "unity-supersampling": {
    recap: "表示より大きい画像へ描き、最後に小さくします。表示の一画素を細かく調べられますが、縦横二倍なら画素ごとの仕事も四倍になります。",
    heading: { unity: "表示の大きさと描く大きさを分ける" },
  },
  "unity-texture-texel": {
    recap: "画像の一画素です。横幅400ならUVでの一画素の幅は1÷400です。画像の大きさを変えたら、一画素の幅も変えます。",
    heading: { unity: "一画素の幅を途中の画像に合わせる" },
  },
  "unity-bilinear-rescaling": {
    recap: "読む点の周囲2×2の色を、横と縦の近さで混ぜます。色を表示の範囲へ仕上げてから混ぜると、HDRの明るさに引っ張られる縁を避けられます。",
    heading: { unity: "色を仕上げてから表示へ戻す" },
  },
  "unity-fxaa": {
    recap: "完成した画像の明るさの差を調べ、段差が目立つ場所だけ近くの色を混ぜます。色を仕上げた後、最後の拡大縮小の前に使います。",
    heading: { unity: "仕上げた画像から明るさを読む" },
  },
  "unity-fxaa-luma": {
    recap: "色を仕上げるときに輝度の平方根をαへ保存します。透明さを残す必要があるカメラでは、代わりに緑の値を読みます。",
    heading: { unity: "仕上げた画像から明るさを読む" },
  },
  "unity-image-aliasing": {
    recap: "細い線や斜めの縁を少ない画素で表すと、階段状の段差などが見えます。FXAAでは周囲との明るさの差を手掛かりに弱めます。",
    heading: { unity: "差が小さい画素を飛ばす" },
  },
  "unity-fxaa-subpixel": {
    recap: "中央を囲む八画素の平均と中央の差から、隣の色を混ぜる量を求めます。上下左右を斜めの二倍の重みで使います。",
    heading: { unity: "近くの平均から混ぜる量を求める" },
  },
  "unity-fxaa-edge-search": {
    recap: "境目に沿って両方向へ進み、端までの距離から混ぜる量を求めます。品質の設定で、探す回数と歩幅を選びます。",
    heading: { unity: "長い縁の端まで調べる" },
  },
  "unity-hex-radii": {
    recap: "中心から角までが外半径、辺の中点までが内半径です。外半径10なら、内半径は約8.66です。",
    heading: { unity: "中心から六つの角を決める" },
  },
  "unity-hex-offset-coordinates": {
    recap: "奇数行が右へ半マスずれても、各行の先頭から列を0、1、2と数えます。",
    heading: { unity: "行を半マスずらす" },
  },
  "unity-hex-cube-coordinates": {
    recap: "六角形を合計0の三つの数で表します。隣へ行くと、一つを1増やし、もう一つを1減らします。",
    heading: { unity: "斜めの列にも番号を振る" },
  },
  "unity-hex-cube-rounding": {
    recap: "三つの数を丸めた合計が0から外れたら、一番変化が大きい数を残り二つから作り直します。",
    heading: { unity: "押した位置をセルの番号へ直す" },
  },
  "unity-hex-shared-neighbors": {
    recap: "右のセルを東の隣に登録したら、右のセルにも自分を西の隣として登録します。",
    heading: { unity: "隣のセルへ方角を付ける" },
  },
  "unity-hex-solid-region": {
    recap: "角まで10の六角形を7.5へ縮めて、一色の中心を作ります。空いた周りで隣の色と混ぜます。",
    heading: { unity: "混ぜる場所を辺の近くに絞る" },
  },
  "unity-hex-edge-bridge": {
    recap: "縮めた六角形の向かい合う二辺を四角形で結びます。両側の端に、それぞれのセルの色を置きます。",
    heading: { unity: "四角い橋で二色をつなぐ" },
  },
  "unity-hex-corner-blend": {
    recap: "三つのセルが集まる角を三角形で埋めます。各頂点に一色を置くと、中央では三色が等しく混ざります。",
    heading: { unity: "角の空きを三色で埋める" },
  },
  "unity-hex-connection-ownership": {
    recap: "東の橋をこちらで作ったら、西から同じ橋を作る必要はありません。橋を描く方角を三つに絞ります。",
    heading: { unity: "一つの隙間を一度だけ作る" },
  },
  "unity-hex-elevation": {
    recap: "セルの高さを整数で選び、標高に一段分の高さを掛けます。第3回では標高2のセルが床から10の高さになります。",
    heading: { unity: "標高から高さを決める" },
  },
  "unity-hex-edge-type": {
    recap: "隣のセルとの標高差が0なら平ら、1なら段を作る坂、2以上なら崖です。上りと下りで同じ差として数えます。",
    heading: { unity: "高さの差で辺を選ぶ" },
  },
  "unity-hex-terrace-lerp": {
    recap: "横は毎回同じ距離を進み、縦は一回おきに進みます。縦が前の点と同じ区間に、平らな段ができます。",
    heading: { unity: "横と縦を別々の割合で進める" },
  },
  "unity-hex-cliff-boundary": {
    recap: "高さ0と2を結ぶ崖の半分に、高さ1の点があります。段の側からその点に三角形を集めて、隙間を埋めます。",
    heading: { unity: "崖との境目に集まる点を置く" },
  },
  "unity-hex-noise-perturbation": {
    recap: "頂点のXとZから画像を読む場所を決めます。同じ場所は何度読んでも同じ値なので、面を作り直しても辺が合います。",
    heading: { unity: "画像の値を移動量へ変える" },
  },
  "unity-hex-level-cell": {
    recap: "セルの中心で画像を一回読み、セル全体に同じ高さのずれを使います。中心も辺も同じ高さにそろいます。",
    heading: { unity: "セルの高さをまとめてずらす" },
  },
  "unity-hex-edge-subdivision": {
    recap: "辺の3分の1と3分の2の位置に点を足します。三つの短い線へ分けると、点をずらしたときに辺が折れ曲がります。",
    heading: { unity: "辺に二つの頂点を増やす" },
  },
  "unity-hex-perturbed-boundary": {
    recap: "崖の両端を先にずらし、動いた後の直線上に境目を置きます。その点を段と崖の両側から使うと、隙間が開きません。",
    heading: { unity: "崖との境目をずれた後の位置で求める" },
  },
  "unity-hex-chunk": {
    recap: "広い盤を25セルずつの箱に分けます。列6・行7なら、5で割った商(1, 1)が箱の住所で、余り(1, 2)が箱の中の位置です。",
    heading: { unity: "5×5セルを一組にする" },
  },
  "unity-hex-chunk-refresh": {
    recap: "縁のセルを変えたら、自分と隣の区画に描き直しの印を付けます。編集が済んだ後、印がある区画を一回ずつ作り直します。",
    heading: { unity: "境目の向こうにも変更を伝える" },
  },
  "unity-hex-camera-rig": {
    recap: "台で位置と方角を変え、首で見下ろす角度を決め、腕の長さでカメラを遠ざけます。",
    heading: { unity: "カメラの支点から地図を見回す" },
  },
  "unity-hex-brush": {
    recap: "中心から隣へ何歩で行けるかで塗る範囲を決めます。半径1なら中央と隣の6セルで7セルです。",
    heading: { unity: "六角形のブラシでまとめて塗る" },
  },
  "unity-hex-river-link": {
    recap: "AからBへ流すとき、Aの出口とBの入口に同じ辺を反対の方角で記録します。消すときも両方を書き換えます。",
    heading: { unity: "川の入口と出口を対にする" },
  },
  "unity-hex-river-bed": {
    recap: "辺を四等分して中央に点を作り、川が通る辺だけその点を下げます。向かい合う辺でも同じ手順で岸をつなげます。",
    heading: { unity: "辺の中央を下げて川底を掘る" },
  },
  "unity-hex-river-surface": {
    recap: "掘った川底より高く、岸より低い位置に、水だけの面を置きます。水の模様はその面の頂点に渡したUVで読みます。",
    heading: { unity: "地形と水面を別々に組み立てる" },
  },
  "unity-hex-river-flow": {
    recap: "川の入口と出口が逆なら、水面の模様を読む順も逆にします。どの方角に辺があっても、模様を下流に向けて動かせます。",
    heading: { unity: "川の向きへ模様を流す" },
  },
  "unity-hex-mesh-list-pool": {
    recap: "地形と水面でリストを別々に借ります。メッシュに点を渡したら、中身を空にして置き場へ返します。",
    heading: { unity: "地形と水面を別々に組み立てる" },
  },
  "unity-hex-road-link": {
    recap: "左のセルから東へ道を引くとき、左の東と右の西に同じ印を付けます。川が通ったり崖になったりしたら、両側の印を消します。",
    heading: { unity: "六方向の道を両側へ記録する" },
  },
  "unity-hex-road-strip": {
    recap: "辺の五点のうち中央の三点を使います。道を左右二枚の帯に分け、模様を読む横の値を端で0、中央で1にします。",
    heading: { unity: "中心から辺へ道幅をつなぐ" },
  },
  "unity-hex-road-bank": {
    recap: "川の入口と出口を見て、道の中心だけを川のない側へ移します。岸側の点で道の帯をつなぐと、道が川底を横切らずに続きます。",
    heading: { unity: "川の岸へ道を寄せる" },
  },
  "unity-hex-road-edge": {
    recap: "道の中央を濃く、端を薄くします。道沿いの位置で模様を読んで境目を少し変えると、地面へなじむ輪郭になります。",
    heading: { unity: "道の端をノイズで薄くする" },
  },
  "unity-hex-water-level": {
    recap: "水位が標高より大きいセルだけ沈みます。水位2なら、半段下げた (2−0.5)×3 = 4.5 に水面を置きます。",
    heading: { unity: "標高と水位を別々に持つ" },
  },
  "unity-hex-water-bridge": {
    recap: "水のセルの中央に小さな六角形を置きます。二つのセルの間には四角形を、三つが出会う角には三角形を一枚ずつ足します。",
    heading: { unity: "水のセル同士をつなぐ" },
  },
  "unity-hex-shore-foam": {
    recap: "水の端に0、陸の端に1を渡します。陸に近いほど、動く泡の模様を濃く重ねます。",
    heading: { unity: "岸に近いほど泡を増やす" },
  },
  "unity-hex-estuary": {
    recap: "岸までの割合と川の向きの数字を別々に渡します。川が湖へ開く所では、流れの筋を弱めながら水面の模様へつなぎます。",
    heading: { unity: "川を湖へ注ぎ、滝を水面で切る" },
  },
  "unity-hex-waterfall": {
    recap: "滝の下端と上端の高さから、水面が途中のどこにあるかを求めます。その割合で下端を引き上げると、滝が湖の表面で止まります。",
    heading: { unity: "川を湖へ注ぎ、滝を水面で切る" },
  },
  "unity-hex-feature-placement": {
    recap: "セルの中心と辺の両端の座標を足して3で割ると、飾りの候補点になります。道や川が通る方向と、水没したセルには置きません。",
    heading: { unity: "地面の三点から置く場所を決める" },
  },
  "unity-hex-hash-grid": {
    recap: "乱数を256列の表へ先に保存します。X・Zを0.25倍して表の住所を求めると、同じ場所で同じ五つの抽選値を読み直せます。",
    heading: { unity: "同じ位置から同じ抽選値を読む" },
  },
  "unity-hex-feature-density": {
    recap: "密度3は抽選値を0.4、0.6、0.8の順に比べ、大、中、小、空き地を選びます。抽選値0.3の場所は、密度を上げると小から大へ育ちます。",
    heading: { unity: "密度を塗り、大きさを選ぶ" },
  },
  "unity-hex-feature-selection": {
    recap: "建物、畑、植物を別々の抽選値で選びます。置ける候補の中で最も小さい抽選値の種類を、一つだけ置きます。",
    heading: { unity: "建物・畑・植物を混ぜる" },
  },
  "unity-hex-walled-cell": {
    recap: "囲む印が片方だけtrueの辺へ壁を作ります。両方trueなら同じ囲いの中なので、その間には作りません。",
    heading: { unity: "囲む印が違う辺を選ぶ" },
  },
  "unity-hex-wall-thickness": {
    recap: "辺どうしの中間から両側へ0.375ずつ離し、厚さ0.75の壁にします。側面二枚と上面一枚をつなぎます。",
    heading: { unity: "辺の中間へ厚みのある壁を立てる" },
  },
  "unity-hex-wall-grounding": {
    recap: "高さ0と3の辺なら、低い側から三分の一進んだ高さ1へ壁の底を置きます。上端は壁の高さ3を足した4です。",
    heading: { unity: "段へ下ろし、ゆらいだ辺に合わせる" },
  },
  "unity-hex-wall-opening": {
    recap: "辺の四区間のうち、道と川を通す中央二つを空けます。残る壁の切り口を四角形で閉じます。",
    heading: { unity: "道と川を通す所を開ける" },
  },
  "unity-hex-wall-corner": {
    recap: "三セルで一つだけ囲む印が違うセルを中心役にし、その両側の壁をつなぎます。一方だけ続く場合は端を閉じ、崖の下では先端を細く延ばします。",
    heading: { unity: "三セルの角を曲がり、崖で終わる壁を閉じる" },
  },
  'unity-hex-wall-tower': {
    recap: '左右が同じ標高の角で抽選値を0.5と比べます。塔の中心は壁の両端の平均にし、横向きを壁へ合わせます。',
    heading: { unity: '壁の角へ塔を立てる' },
  },
  'unity-hex-wall-sink': {
    recap: '根元を1下げ、高さを3から4へ増やします。高さ0と3の辺なら根元0、上端4になり、上端の位置を保てます。',
    heading: { unity: '根元を下げ、上端の高さを保つ' },
  },
  'unity-hex-road-bridge': {
    recap: '両岸の中心をゆらしてから平均へ橋を置きます。前向きを岸の差へ合わせ、距離を元の長さ7で割って伸ばします。',
    heading: { unity: '両岸の道の中心から橋を作る' },
  },
  'unity-hex-special-feature': {
    recap: '番号0は指定なし、1〜3は大きな飾りです。通常の飾りと道を見送り、川を追加すると番号0へ戻します。',
    heading: { unity: '特別番号で一セルを使う' },
  },
  'unity-hex-terrain-index': {
    recap: 'セルには色そのものの代わりに番号を残します。番号2なら共通の色の配列の2番を使って地形を描き直します。',
    heading: { unity: '色を地形の番号へ置き換える' },
  },
  'unity-hex-cell-save': {
    recap: '地形から特別番号までの七項目、壁、川の入口と出口、道を一つずつ書きます。同じ順で読むと十一バイトで戻せます。',
    heading: { unity: '書く順と読む順をそろえる' },
  },
  'unity-hex-river-byte': {
    recap: '川があれば方向0〜5へ128を足し、なければ0を書きます。133なら128を引いた5でNWへ戻せます。',
    heading: { unity: '川の有無と方向を一つへまとめる' },
  },
  'unity-hex-road-byte': {
    recap: '六方向を1・2・4・8・16・32の欄へ割り当てます。EとWなら2と16の欄を重ねた18を保存します。',
    heading: { unity: '六方向の道を一バイトへまとめる' },
  },
  'unity-hex-staged-load': {
    recap: '全セルを一時配列へ読み、形式と長さ、値、隣の記録を確かめます。すべて通ってから地図へまとめて戻します。',
    heading: { unity: '全セルを確かめてから戻す' },
  },
  'unity-hex-map-size': {
    recap: '一区画は5列×5行です。40列×30行を5で割ると、横8組、奥6組の48区画になります。',
    heading: { unity: 'セルの列と行から区画を作る' },
  },
  'unity-hex-map-modal': {
    recap: '選ぶことが済むまで、後ろの操作を受け付けない画面です。地図のメニューを開いている間は、盤への描き込みとカメラの移動を止めます。',
    heading: { unity: '地図の大きさを選ぶ間は盤を止める' },
  },
  'unity-hex-map-format-size': {
    recap: '形式0なら20列×15行を使います。形式1なら番号の後ろから列数と行数を読み、セルの記録が収まる盤を選びます。',
    heading: { unity: '形式番号で大きさを読み分ける' },
  },
  'unity-hex-map-library': {
    recap: '保存先の .map ファイルから名前だけを一覧にします。押した名前を入力欄へ入れ、保存・読み込み・削除の対象にします。',
    heading: { unity: '名前を付けて地図を並べる' },
  },
  'unity-hex-texture-weights': {
    recap: '頂点のRGBを、模様を混ぜる割合にします。(0.5, 0.5, 0) なら一枚目と二枚目を半分ずつ混ぜます。',
    heading: { unity: '赤・緑・青を混ぜる割合に使う' },
  },
  'unity-hex-texture-array': {
    recap: '同じ大きさと保存方式の画像を、番号付きの束にします。画像の中の位置に加え、何番の画像を読むかを渡します。',
    heading: { unity: '模様の画像を番号付きの束にする' },
  },
  'unity-hex-texture-indices': {
    recap: '三角形の全頂点へ、同じ順で三つの地形番号を入れます。面の中で動かす値は、各番号の画像を混ぜる割合です。',
    heading: { unity: '面ごとに読む三つの番号をそろえる' },
  },
  'unity-hex-texture-projection': {
    recap: '地面を真上から見たXとZで画像を読む位置を求めます。Xが50進むと、0.02倍したUが1進み、模様が一回繰り返します。',
    heading: { unity: '真上から地面に模様を貼る' },
  },
  'unity-hex-coordinate-distance': {
    recap: '三つの座標の差を正の数にして足し、2で割ると歩数になります。(0,0,0)から(2,−3,1)なら、(2+3+1)÷2で3歩です。',
    heading: { unity: '三つの座標から歩数を数える' },
  },
  'unity-hex-grid-keyword': {
    recap: '材質にGRID_ONの印を付けると、地面の色に格子画像の明るさを掛けます。印を外すと地面の色をそのまま使います。',
    heading: { unity: '地面に六角形の格子を重ねる' },
  },
  'unity-hex-search-frontier': {
    recap: '次に調べるセルを候補の列へ入れます。一つ取り出して六方向の隣を調べると、出発地の周りから探索が広がります。',
    heading: { unity: '候補を並べて隣へ広げる' },
  },
  'unity-hex-move-cost': {
    recap: '隣へ渡る費用は、平地なら5、段なら10、道なら1です。建物や畑、木の多さも加え、水や崖は通れないと決めます。',
    heading: { unity: '一歩の費用を地形で変える' },
  },
  'unity-hex-dijkstra': {
    recap: '合計費用の小さい候補から調べます。すでに届いたセルにも、さらに安く届く道が見つかったら費用を更新します。',
    heading: { unity: '費用が小さい候補から調べる' },
  },
  'unity-hex-path-predecessor': {
    recap: '費用を更新するとき、どのセルから来たかも記録します。目的地からその記録をたどると、出発地までの道筋を戻せます。',
    heading: { unity: '来たセルを覚えて道筋を戻る' },
  },
  'unity-hex-search-heuristic': {
    recap: '使った費用に、目的地までの最小歩数を足して候補を比べます。道の一歩が1なので、この見積もりは実際の残り費用を超えません。',
    heading: { unity: '残りの費用を見積もる' },
  },
  'unity-hex-priority-queue': {
    recap: '同じ優先度のセルを同じ入れ物へつなぎます。空でない最小の番号から一つ取り出し、費用が下がったセルは入れ直します。',
    heading: { unity: '優先度の小さい候補を取り出す' },
  },
  'unity-hex-turn-budget': {
    recap: '1ターンで使える費用を決めます。残りで次の一歩を払えないときは余りを使い切り、新しいターンでその一歩を払います。',
    heading: { unity: '一歩に必要な分をまとめて払う' },
  },
  'unity-hex-search-phase': {
    recap: '探索を始めるたび番号を2増やします。同じ番号なら候補、1大きければ調べ終わりと区別でき、古い探索の記録を毎回消す手間を減らせます。',
    heading: { unity: '次の探索の番号を2進める' },
  },
  'unity-hex-unit-occupancy': {
    recap: 'ユニットはいるセルを覚え、セルはそこにいるユニットを覚えます。移動したら前のセルを空け、次のセルに自分を記録します。',
    heading: { unity: 'ユニットといるセルを互いに記録する' },
  },
  'unity-hex-unit-persistence': {
    recap: 'ユニットの数に続けて、一体ずつセルの座標と向きを保存します。読み戻すと、その座標のセルに同じ向きでユニットを置けます。',
    heading: { unity: 'ユニットの位置と向きを保存して戻す' },
  },
  'unity-hex-travel-path': {
    recap: '目的地から来たセルをたどり、順番を裏返して駒へ渡します。駒は先に到着先を押さえ、画面では道筋を順にたどります。',
    heading: { unity: '道筋をユニットへ渡す' },
  },
  'unity-hex-bezier-travel': {
    recap: '入る辺と出る辺の中点を結び、セルの中心へ引き寄せて曲線を作ります。曲線に沿った進む向きで駒の顔を回します。',
    heading: { unity: '辺の中点を曲線でつなぐ' },
  },
  'unity-hex-cell-visibility': {
    recap: 'セルを見始める駒が一体いれば1を足し、見えなくなれば1を引きます。数が0になるまで、セルは明るいままです。',
    heading: { unity: '見ているユニットの数を数える' },
  },
  'unity-hex-cell-data-texture': {
    recap: 'セル番号から画像の一画素を選び、Rに見えるかどうか、Aに地形の模様の番号を書きます。描くときはその値を読み戻します。',
    heading: { unity: '一セルを画像の一画素へ写す' },
  },
  'unity-hex-exploration': {
    recap: '駒が一度でもセルを見たら、探索済みの印を付けます。駒が離れてもこの印を残し、そのセルの地形を暗く描きます。',
    heading: { unity: '今見える場所と、一度見た場所' },
  },
  'unity-hex-exploration-save': {
    recap: '形式3では、一つのセルの記録の末尾に探索済みの印を1バイト書きます。形式0〜2では、その1バイトを読まずに次のセルへ進みます。',
    heading: { unity: '探索の記録を保存する' },
  },
  'unity-hex-visibility-transition': {
    recap: '見えるかどうかは直ちに決めます。描画に使うRとGは、目的の値へ少しずつ近づけます。',
    heading: { unity: '見える印と、表示の明るさを分ける' },
  },
  'unity-hex-advanced-vision': {
    recap: '駒からの歩数と相手の高さを足し、駒の視界3と足元の高さの合計と比べます。遮られた場所を回り込む、余計な歩数の道筋は候補から外します。',
    heading: { unity: '高さで届く距離を変える' },
  },
  'unity-hex-explorable-border': {
    recap: '盤の四辺に接するセルを、視界を探す候補から外します。普段は背景色に溶ける帯になり、編集するときに地形を確かめられます。',
    heading: { unity: '外周を探索できない帯にする' },
  },
  'unity-hex-land-chunk': {
    recap: '中心から近いセルを順に選び、高さをまとめて変えます。並べる順番を少しずらすと、かたまりの縁が入り組みます。',
    heading: { unity: '近い候補から塊を広げる' },
  },
  'unity-hex-land-budget': {
    recap: '海が陸に変わると残り枠を一つ減らし、陸が海に戻ると一つ増やします。残り枠がゼロになれば目標に届きます。',
    heading: { unity: '陸にできる残りの枠を数える' },
  },
  'unity-hex-generation-seed': {
    recap: '乱数の出発点をシードと呼びます。同じシードと設定を使うと、セルの選び方と高さの変化を再現できます。',
    heading: { unity: '同じ地図へ戻るシード' },
  },
  'unity-hex-signed-elevation-save': {
    recap: '形式4では高さに127を足して一バイトに書き、読み戻すときに127を引きます。旧形式の高さはそのまま読みます。',
    heading: { unity: '負の標高を保存して戻す' },
  },
  'unity-hex-generation-region': {
    recap: 'かたまりの中心を選べる列と行をいくつかに分けます。中心の間を空けると、陸の間に海が残りやすくなります。',
    heading: { unity: '地図を複数の領域へ分ける' },
  },
  'unity-hex-erosion': {
    recap: '二段以上低い隣へ土を一段分移します。高い方が一段下がり、低い方が一段上がるので、二セルの高さの合計は同じです。',
    heading: { unity: '崖から低い隣へ一段を運ぶ' },
  },
  'unity-hex-map-data': {
    recap: '水分などの0〜1の値を黒から白へ置き換えます。地形の模様を切り替え、見えない値の分布を確かめます。',
    heading: { unity: '見えない水分を明るさで見る' },
  },
  'unity-hex-water-cycle': {
    recap: '蒸発では地面の水分を雲へ移し、雨では雲を地面へ戻します。隣への流れも加えて湿り方を作ります。',
    heading: { unity: '蒸発と雨で水を移す' },
  },
  'unity-hex-rain-shadow': {
    recap: '高い所で雲の上限を下げ、余りを雨へ戻します。山を越えて届く雲が減り、風下が乾きやすくなります。',
    heading: { unity: '山の向こうへ渡す雲を減らす' },
  },
  'unity-hex-climate-buffers': {
    recap: '今の値を読み、届く水や雲を次の組へ足します。全セルを調べ終わってから交代し、更新順の偏りを防ぎます。',
    heading: { unity: '今と次の二組で更新する' },
  },
  'unity-hex-river-origins': {
    recap: '水分に海面からの高さの割合を掛けます。値の大きいセルを候補へ多く入れ、川の始点に選ばれやすくします。',
    heading: { unity: '高く湿った場所から川を始める' },
  },
  'unity-hex-generated-rivers': {
    recap: '上りを候補から外し、下りの方向を多く入れて抽選します。入口と出口を記録しながら、一セルずつ川を延ばします。',
    heading: { unity: '低い方を選びながら川を延ばす' },
  },
  'unity-hex-generated-lakes': {
    recap: '川がくぼみで止まったら周囲の最低標高まで水位を上げます。同じ高さなら地面を一段下げ、水の深さを作ります。',
    heading: { unity: '行き止まりを一セルの湖にする' },
  },
  'unity-hex-temperature': {
    recap: '行番号から南北の暖かさを求め、高い所ほど冷やします。近くで似たノイズを加え、気温の変わり方を整えます。',
    heading: { unity: '南北と高さから気温を求める' },
  },
  'unity-hex-biomes': {
    recap: '気温と水分を四つずつの帯へ分け、四行四列の表を引きます。選んだマスから地形と植物の量を決めます。',
    heading: { unity: '気温と水分の表で地形と植物を選ぶ' },
  },
  'unity-hex-wrapping': {
    recap: '東端の次を西端、西端の前を東端にします。南北の端は残るので、東へ進み続けると同じ行に戻ります。',
    heading: { unity: '東西をつなぐか選ぶ' },
  },
  'unity-hex-wrapped-columns': {
    recap: 'カメラから遠い区画の列を地図の幅ぶん横へ移します。列の中にある地面と飾りが一緒に動きます。',
    heading: { unity: '組の列をカメラの周りへ移す' },
  },
  'unity-hex-periodic-noise': {
    recap: '西端の手前と東端で同じノイズを読みます。西端を過ぎたら横へ進むにつれて元のノイズと少しずつ混ぜます。',
    heading: { unity: '横と斜めの隣をつなぐ' },
  },
  'unity-hex-wrapped-distance': {
    recap: '相手のセルをそのまま、一周ぶん左、一周ぶん右に置いて距離を比べます。一番小さい値を使います。',
    heading: { unity: '継ぎ目を越える距離で陸を育てる' },
  },
  'unity-mesh-grid-indices': {
    recap: '一行の頂点数は横のマス数より一つ多くなります。行番号に一行の頂点数を掛け、列番号を足して添字を求めます。',
    heading: { unity: '頂点を行ごとに並べる' },
  },
  'unity-mesh-grid-winding': {
    recap: '四隅を三つずつ二組に分けます。表側から見て時計回りにつなぐと、二枚の三角形の表が同じ方を向きます。',
    heading: { unity: '二枚の三角形で一マスを作る' },
  },
  'unity-mesh-grid-tangent': {
    recap: '各軸を格子の大きさで割ると UV が 0〜1 に収まります。接線とその符号で法線マップの横と縦の向きをそろえます。',
    heading: { unity: 'UVと接線で模様を貼る' },
  },
  'unity-mesh-cube-rings': {
    recap: '高さごとに側面を一周し、最後に上下の面の内側を埋めます。角と辺を共有して、外殻の点を一度ずつ登録します。',
    heading: { unity: '外殻の頂点を一度ずつ並べる' },
  },
  'unity-mesh-cube-rounding': {
    recap: '格子点を内側の箱へ収め、そこから元の点に向かう単位ベクトルを法線にします。その方向へ半径ぶん戻します。',
    heading: { unity: '内側の箱から丸みと法線を求める' },
  },
  'unity-mesh-cube-submeshes': {
    recap: '面を Z・X・Y の三組に分け、材料を対応させます。頂点色に保存した元の整数座標から二軸を選び、格子を貼ります。',
    heading: { unity: '三つのサブメッシュで模様を分ける' },
  },
  'unity-mesh-cube-colliders': {
    recap: '三つの箱で平らな部分を覆い、十二本のカプセルで辺と角を埋めます。箱の中心は各辺の長さの半分にそろえます。',
    heading: { unity: '複合コライダーを形に合わせる' },
  },
  'unity-mesh-sphere-normalization': {
    recap: '各軸を同じ数に分割した外殻を原点中心へ移し、位置を正規化します。方向を保って長さを一にそろえます。',
    heading: { unity: '立方体の外殻を球へ写す' },
  },
  'unity-mesh-sphere-analytical-mapping': {
    recap: '他の二軸の二乗から各軸の倍率を求めます。単純な正規化より面の中央と角での格子の大きさが近づきます。',
    heading: { unity: '解析的写像で格子の密度をそろえる' },
  },
  'unity-mesh-sphere-collider': {
    recap: '球の中心を原点、半径を頂点と同じ値にします。格子の三つの面グループと当たり判定を同じ球へ合わせます。',
    heading: { unity: '三つの面グループと球の当たり判定' },
  },
  'unity-mesh-deformation-buffers': {
    recap: '元の位置を保存し、表示する位置と速度を別の配列へ持ちます。変位と速度から次の位置を更新します。',
    heading: { unity: '頂点の元の位置と速度を持つ' },
  },
  'unity-mesh-force-attenuation': {
    recap: '命中点を法線方向へ少しずらし、作用点にします。距離の二乗に一を足して力を割り、近くの頂点を強く押します。',
    heading: { unity: 'レイで作用点を決めて力を加える' },
  },
  'unity-mesh-spring-damping': {
    recap: '変位に比例する復元力で速度を戻し、減衰で振動を弱めます。減衰係数をゼロ以上に保ち、符号反転を防ぎます。',
    heading: { unity: 'バネと減衰で元の形へ戻す' },
  },
  'unity-mesh-deformation-scale': {
    recap: '作用点をローカル座標へ戻し、距離と変位を一様スケールで換算します。位置を進めるときには倍率で割ります。',
    heading: { unity: '逆変換と一様スケールを扱う' },
  },
  'unity-mesh-deformation-input': {
    recap: 'マウスの押下と画面座標を読み、カメラからレイを飛ばします。命中した球へ力と時間を渡します。',
    heading: { unity: 'マウスの位置から球を押す' },
  },
  'unity-marching-voxel-chunks': {
    recap: '全体をチャンクへ分け、各チャンクをボクセル格子で持ちます。編集した範囲と隣だけ再構築し負荷を抑えます。',
    heading: { unity: '空間をチャンクとボクセルに分ける' },
  },
  'unity-marching-cell-bitmask': {
    recap: '四隅のオン・オフに1・2・4・8を割り当て、ビット和で0〜15の構成番号にします。各構成を時計回りに張ります。',
    heading: { unity: '四隅のビットマスクで16通りを三角化する' },
  },
  'unity-marching-gap-dummies': {
    recap: '隣のチャンク端のボクセルをチャンク幅だけずらしてダミーへ写し、X・Y・XYの継ぎ目を隙間なく三角化します。',
    heading: { unity: 'ダミーでチャンクの継ぎ目を結ぶ' },
  },
  'unity-marching-voxel-stencil': {
    recap: '矩形や円のステンシルで範囲のボクセルを塗り分け、Input Systemのレイ命中から該当チャンクを逆順に更新します。',
    heading: { unity: 'ステンシルとマウス入力で編集する' },
  },
  'unity-marching-row-cache': {
    recap: '上下二行分の頂点番号を一次元配列に保ち、行を進めるたび参照を入れ替えます。番号だけで三角形を組み重複を無くします。',
    heading: { unity: '一次元キャッシュで頂点を共有する' },
  },
  'unity-marching-edge-sentinel': {
    recap: '水平辺と垂直辺の交点をfloatで持ち、両端が同じ状態のときはfloat.MinValueを入れて未交差と区別します。',
    heading: { unity: '辺上の厳密交点と番兵値を記録する' },
  },
  'unity-marching-circle-crossing': {
    recap: '円の半径と軸の差から平方根で辺上の正確な交点座標を求めます。外へ広がる更新だけ採用し既存輪郭を保ちます。',
    heading: { unity: '四角形と円形の厳密交点を計算する' },
  },
  'unity-marching-seam-crossings': {
    recap: '更新範囲の外側一辺と隣のチャンク端をダミーで結び、チャンク幅の加算で継ぎ目でも正確な交点を保ちます。',
    heading: { unity: 'チャンク境界をまたぐ交点をそろえる' },
  },
  'unity-marching-hermite-normals': {
    recap: '交点ごとに塗られた側から外へ向かう長さ1の矢印を記録し、輪郭がどちらへ曲がるかを分かるようにします。',
    heading: { unity: '交点に外向きの法線を記録する' },
  },
  'unity-marching-sharp-feature': {
    recap: '片方を反対向きにした法線との内積を、最大角度のコサインと比べます。直角は鋭く、直線は鋭くありません。',
    heading: { unity: '二つの法線の角度で鋭い角かを判定する' },
  },
  'unity-marching-tangent-intersection': {
    recap: '法線に垂直な接線2本の交点を角の点にします。塗りの反対側へ出たら諦め、外側へのはみ出しは押し戻します。',
    heading: { unity: '接線の交点を求めてセル内に収める' },
  },
  'unity-marching-ambiguous-cases': {
    recap: '対角の2隅が塗られたケースで、隅ごとの折れ線が交わるかを調べ、交われば帯でつなぎ、離れていれば分けます。',
    heading: { unity: '対角のケースで輪郭の交差を調べて結合する' },
  },
  'unity-marching-surface-wall-split': {
    recap: '上面と壁を子の別メッシュにし、同じ交点と角の点を両方へ渡します。法線とマテリアルが混ざりません。',
    heading: { unity: '上面と壁を別のメッシュに分ける' },
  },
  'unity-marching-wall-sections': {
    recap: '交点ごとに奥と手前の頂点を続けて置き、隣の交点の組と2つの三角形でつないで縦長の壁を作ります。',
    heading: { unity: '交点ごとの頂点の組で壁を張る' },
  },
  'unity-marching-wall-winding': {
    recap: '塗られた側を右手に見て交点から交点へ進む順で三角形を張ると、壁の表が島の外を向きます。',
    heading: { unity: '輪郭の進む向きで壁の表を外へ向ける' },
  },
  'unity-marching-wall-normals': {
    recap: '鋭い角の点に頂点の組を2つ置き、両側の面の法線を別々に持たせます。角で明るさがくっきり変わります。',
    heading: { unity: '鋭い角で頂点を複製して法線を分ける' },
  },
  'unity-marching-fill-states': {
    recap: 'state を塗りの種類の番号にし、種類ごとの VoxelRenderer に上面と壁を1組ずつ持たせて色を分けます。',
    heading: { unity: '塗りの種類ごとにレンダラーを分ける' },
  },
  'unity-marching-state-normals': {
    recap: '交点の法線を番号の大きい側から小さい側へ向け、塗り直しで逆になった法線は反転して直します。',
    heading: { unity: '法線を高い状態から低い状態へ向ける' },
  },
  'unity-marching-state-patterns': {
    recap: '4隅の色を初めて出た順に 0 から振り直し、15通りのパターンのどれか1つの関数へ振り分けます。',
    heading: { unity: '4隅の状態を15通りのパターンにまとめる' },
  },
  'unity-marching-junction-points': {
    recap: '隅と2つの隣の大小で法線の向きをそろえて角の点を求め、その平均を全色が共有する合流点にします。',
    heading: { unity: '3色・4色の境目を1つの合流点でそろえる' },
  },
  'unity-marching-half-walls': {
    recap: '隣の隅が空いている辺にだけ、交点から合流点までの半分の壁を張ります。色どうしの境目に壁は立てません。',
    heading: { unity: '空いた側にだけ半分の壁を立てる' },
  },
  'unity-marching-parallel-connection': {
    recap: '2本の法線の内積を cos(maxParallelAngle) と比べ、平行に近ければ対角の隅を帯でつなぎます。',
    heading: { unity: '平行に近い輪郭で対角の隅をつなぐ' },
  },
  'unity-rendering-transformation-matrix': {
    recap: '移動・拡大縮小・回転を同じ抽象クラスの子にし、それぞれの行列を同じ手順で点へ掛けます。',
    heading: { unity: '変換を抽象クラスで差し替える' },
  },
  'unity-rendering-rotation-order': {
    recap: '角度をラジアンに直して3軸の回転を1つの行列にします。掛ける順番を替えると点の行き先が変わります。',
    heading: { unity: '回転行列と掛ける順番' },
  },
  'unity-rendering-homogeneous': {
    recap: '点を (x, y, z, 1) と書くと、行列の4列目に入れた移動量が掛け算で足されます。',
    heading: { unity: '同次座標と4×4の行列' },
  },
  'unity-rendering-combined-matrix': {
    recap: '有効な変換の行列を順に左から掛けて1枚にし、全部の点へ同じ行列を使います。',
    heading: { unity: '同次座標と4×4の行列' },
  },
  'unity-rendering-projection': {
    recap: '透視投影は x と y を奥行き z で割ります。遠い点ほど画面の中央へ寄り、小さく写ります。',
    heading: { unity: 'カメラ投影行列' },
  },
  'unity-rendering-shader-stages': {
    recap: '頂点シェーダーは画面上の位置を決め、フラグメントシェーダーは画素の色を返します。',
    heading: { unity: '頂点から画素までの流れ' },
  },
  'unity-rendering-interpolators': {
    recap: '構造体に載せた頂点の値は、三角形の内側の場所に応じて混ざった値になって画素へ届きます。',
    heading: { unity: '頂点の値を受け渡して補間する' },
  },
  'unity-rendering-urp-hlsl': {
    recap: '`HLSLPROGRAM` の中で URP の関数を使い、マテリアルの値は専用の定数バッファーにまとめます。',
    heading: { unity: 'Built-in と URP の書き方を対応させる' },
  },
  'unity-rendering-tiling-offset': {
    recap: '`uv × Tiling + Offset` で画像を読む場所を決めます。値を変えると繰り返し回数と位置が変わります。',
    heading: { unity: 'Tiling と Offset で読む場所をずらす' },
  },
  'unity-rendering-texture-filtering': {
    recap: 'Wrap Mode は範囲の外の読み方、Filter Mode は画素の混ぜ方を決めます。遠い面には小さい版を使います。',
    heading: { unity: '画像の端と拡大縮小の設定' },
  },
  'unity-rendering-detail-texture': {
    recap: '2組の UV を float4 の xy と zw に詰め、元の画像と細部の画像を別々の繰り返しで読んで掛けます。',
    heading: { unity: '2組の UV を1つの float4 に詰める' },
  },
  'unity-rendering-color-space-double': {
    recap: '細部の 0.5 を「変えない」にするため、Gamma では2、Linear では約 4.59479 を掛けます。',
    heading: { unity: '0.5 を「変えない」にする' },
  },
  'unity-rendering-fade-mips': {
    recap: '小さいミップマップほど細部を灰色 0.5 に寄せると、遠くの細かい模様のちらつきが消えます。',
    heading: { unity: '遠くの細部をミップマップで消す' },
  },
  'unity-rendering-splat-map': {
    recap: 'Splat Map の R・G・B と残り 1 − R − G − B を割合にして、4枚の画像を混ぜます。',
    heading: { unity: 'Splat Map で4枚を塗り分ける' },
  },
  'unity-rendering-linear-data': {
    recap: '割合を表す画像は sRGB の変換を外して読みます。コードで作るときは linear: true を渡します。',
    heading: { unity: 'Splat Map は色ではなくデータ' },
  },
  'unity-rendering-world-normals': {
    recap: '法線には逆行列の転置を掛け、画素ごとに normalize して長さを1に戻します。',
    heading: { unity: '法線をワールド空間へ移す' },
  },
  'unity-rendering-diffuse': {
    recap: '光の来る向きと法線の内積を 0〜1 に切り詰め、アルベドと光の色に掛けます。',
    heading: { unity: '拡散反射' },
  },
  'unity-rendering-blinn-phong': {
    recap: '光と視線の間の向き H が法線にそろうほど明るい、小さなハイライトを足します。',
    heading: { unity: '鏡面反射（Blinn-Phong）' },
  },
  'unity-rendering-energy-conservation': {
    recap: '非金属は約4%を鏡面で返し、金属は拡散をなくして鏡面にアルベドの色を付けます。',
    heading: { unity: 'エネルギー保存と金属度' },
  },
  'unity-rendering-urp-pbr': {
    recap: 'InitializeBRDFData で材質を整え、LightingPhysicallyBased で平行光1つ分の明るさを求めます。',
    heading: { unity: 'URP の PBR 関数を使う' },
  },
  'unity-rendering-include-files': {
    recap: '共通の計算を MyLighting.hlsl に移し、二重に読んでも1回分になるように #ifndef で囲みます。',
    heading: { unity: 'インクルードファイルに分ける' },
  },
  'unity-rendering-light-loop': {
    recap: 'URP は物ごとに1回だけ描き、その中で追加の光を1つずつ取り出して明るさを足します。',
    heading: { unity: 'URP は1つのパスで全部の光を足す' },
  },
  'unity-rendering-light-attenuation': {
    recap: '点光源は距離の二乗で暗くなり、Range の外で0になります。スポットライトは円すいの外で0です。',
    heading: { unity: '点光源とスポットライト' },
  },
  'unity-rendering-light-cookie': {
    recap: 'ライトに白黒の画像を付けると、光の当たる範囲に模様が付きます。黒い所は光が届きません。',
    heading: { unity: 'ライトクッキー' },
  },
  'unity-rendering-vertex-light-sh': {
    recap: '頂点ライトは頂点だけで光を計算して間を混ぜ、球面調和は環境の光を9つの数にまとめます。',
    heading: { unity: '頂点ライトと球面調和' },
  },
  'unity-rendering-height-map': {
    recap: '左右・上下の画素の高さの差から傾きを求め、(−差, −差, 1) を正規化して法線にします。',
    heading: { unity: 'ハイトマップと中心差分' },
  },
  'unity-rendering-normal-map': {
    recap: '法線を n × 0.5 + 0.5 で色にして保存し、UnpackNormalScale で読み戻して強さを掛けます。',
    heading: { unity: '法線マップ' },
  },
  'unity-rendering-normal-packing': {
    recap: 'URP は x を R × A で読みます。コードで作る法線の画像は A を1にして、R に x を入れます。',
    heading: { unity: 'DXT5nm と A = 1' },
  },
  'unity-rendering-whiteout-blend': {
    recap: '2つの法線の xy は足し、z は掛けます。大きな坂の傾きを残したまま細かい粒が乗ります。',
    heading: { unity: '細部の法線と Whiteout ブレンド' },
  },
  'unity-rendering-tangent-space': {
    recap: '接線・従法線・法線の3本で画像の向きをワールドへ直し、鏡のような物は符号で従法線を直します。',
    heading: { unity: '接線空間' },
  },
  'unity-rendering-shadow-map': {
    recap: '光の位置から見たいちばん近い面までの距離を画像に書き、画素の距離の方が遠ければ影にします。',
    heading: { unity: '影の画像（シャドウマップ）' },
  },
  'unity-rendering-shadow-caster': {
    recap: 'ShadowCaster パスは色を書かず深さだけを書きます。ApplyShadowBias で位置を少しずらします。',
    heading: { unity: '影を落とすパス' },
  },
  'unity-rendering-shadow-keywords': {
    recap: '主ライトと追加の光の影をキーワードで用意し、_RECEIVE_SHADOWS_OFF で影を受けない形にします。',
    heading: { unity: '影を受けるキーワード' },
  },
  'unity-rendering-shadow-bias': {
    recap: '影の画像の1画素は深さを1つしか覚えないので、面を少し奥へずらして自分の影の縞模様を消します。',
    heading: { unity: 'シャドウアクネとバイアス' },
  },
  'unity-rendering-shadow-cascades': {
    recap: 'カメラからの距離で範囲を分け、近い範囲ほど狭く描くので、近くの影が細かくなります。',
    heading: { unity: 'カスケード' },
  },
  'unity-rendering-punctual-shadows': {
    recap: 'スポットライトは1枚、点光源は6枚の影の画像を、1枚の大きな画像に並べて描きます。',
    heading: { unity: 'スポットライトと点光源の影' },
  },
  'unity-rendering-environment-map': {
    recap: '見る向きを法線で折り返し、その向きの先の景色をキューブマップから読んで映します。',
    heading: { unity: '環境マップ' },
  },
  'unity-rendering-roughness-mip': {
    recap: '粗い面ほど、前もってぼかした小さいミップの段を読むので、映り込みがぼやけます。',
    heading: { unity: '粗さとぼかし' },
  },
  'unity-rendering-urp-reflection': {
    recap: '映り込みは間接光として足し、金属度とフレネルで強さを決めます。URP の関数が読み方を選びます。',
    heading: { unity: 'URP の反射の関数' },
  },
  'unity-rendering-reflection-probe': {
    recap: 'プローブの位置から6方向を撮ってキューブマップにします。リアルタイムなら RenderProbe() で撮ります。',
    heading: { unity: '反射プローブ' },
  },
  'unity-rendering-box-projection': {
    recap: '床の点から反射の向きに進んで箱の壁にぶつかる点を求め、プローブから見たその点の向きで読みます。',
    heading: { unity: 'ボックス投影' },
  },
  'unity-rendering-probe-blending': {
    recap: '箱の面までの距離 ÷ Blend Distance を重みにして、2つのプローブの映り込みを混ぜます。',
    heading: { unity: 'プローブを混ぜる' },
  },
  'unity-rendering-shader-gui': {
    recap: 'ShaderGUI を継承したクラスの OnGUI でマテリアルの欄を描き、シェーダーの CustomEditor で指定します。',
    heading: { unity: 'インスペクターを自分で描く' },
  },
  'unity-rendering-metallic-map': {
    recap: '画像があるときだけキーワードをオンにし、画像の R を金属度として読みます。ないときはスライダーの値です。',
    heading: { unity: '金属度の画像' },
  },
  'unity-rendering-smoothness-source': {
    recap: 'なめらかさは、色の画像か金属度の画像の A に _Smoothness を掛けて求めます。読み元はキーワードで選びます。',
    heading: { unity: 'なめらかさの読み元' },
  },
  'unity-rendering-emission': {
    recap: '自分で光る色は、光の計算が終わった後に足すので、光がなくても残ります。[HDR] で 1 より明るくできます。',
    heading: { unity: '発光' },
  },
  'unity-rendering-shader-feature': {
    recap: 'shader_feature は使われている形だけをビルドに入れます。Play 中に変えるものは multi_compile にします。',
    heading: { unity: '使う形だけを用意する' },
  },
  'unity-rendering-occlusion-map': {
    recap: '遮蔽の値 lerp(1, G, 強さ) を、環境光と映り込みにだけ掛けます。まっすぐ届く光は暗くしません。',
    heading: { unity: 'くぼみの暗さ（遮蔽）' },
  },
  'unity-rendering-merged-map': {
    recap: 'R に金属度、G に遮蔽、A になめらかさを入れた1枚の画像を、欄ごとに役目のチャンネルだけ読みます。',
    heading: { unity: '画像をまとめる' },
  },
  'unity-rendering-detail-mask': {
    recap: 'マスクの A で、細部なしと細部ありの色と法線を混ぜます。0 の所では細部が消えます。',
    heading: { unity: '細部マスク' },
  },
  'unity-rendering-texture-keywords': {
    recap: '画像ごとにキーワードを付け、キーワードがオフなら画像を読みません。画像を入れるときに一緒にそろえます。',
    heading: { unity: '画像ごとのキーワード' },
  },
  'unity-rendering-multi-edit': {
    recap: 'editor.targets の全部のマテリアルについて、それぞれ自分の画像を見てキーワードを決めます。',
    heading: { unity: '複数のマテリアルを同時に編集する' },
  },
  'unity-rendering-alpha-cutout': {
    recap: 'α（色の画像の A × _Tint の A）が _Cutoff より小さい画素を clip で捨て、影でも同じ所を抜きます。',
    heading: { unity: 'α で穴を開ける（切り抜き）' },
  },
  'unity-rendering-rendering-mode': {
    recap: '描画モードごとに、描く順番の番号（2000・2450・3000）、種類の札、色の混ぜ方、深さを書くかをまとめて切り替えます。',
    heading: { unity: '描画モード' },
  },
  'unity-rendering-fade': {
    recap: 'Fade は 面の色 × α ＋ 後ろの色 × (1 − α) で混ぜます。映り込みとハイライトも α 倍に薄くなります。',
    heading: { unity: '全体を薄くする（Fade）' },
  },
  'unity-rendering-transparent-sorting': {
    recap: '透ける物は後ろの色と混ぜるので、遠い物から順に描きます。深さを書くと奥の物が消えるので、深さは書きません。',
    heading: { unity: '描く順番と深さ' },
  },
  'unity-rendering-premultiplied-alpha': {
    recap: 'Transparent は拡散だけに α を掛けて映り込みを残し、反射の割合の分だけ後ろを多く隠します。',
    heading: { unity: '反射を残す（Transparent）' },
  },
  'unity-rendering-dithered-shadows': {
    recap: '影の画像は光を止めるか通すかしか覚えないので、4 × 4 の表のしきい値で画素を間引き、止める割合を α にします。',
    heading: { unity: '4 × 4 のしきい値の表' },
  },
  'unity-rendering-dither-resolution': {
    recap: '間引いた点は影の画像の1画素です。粗いと点が大きく、Soft Shadows でぼけ、物が動くと模様が揺れます。',
    heading: { unity: '影の画像の細かさとぼかし' },
  },
  'unity-rendering-shadow-mode': {
    recap: '透ける物の影は、半透明（間引く）・切り抜き（_Cutoff）・影なし（ShadowCaster パスを止める）から選べます。',
    heading: { unity: '影の種類を選ぶ' },
  },
  'unity-rendering-deferred-path': {
    recap: 'Forward は物ごとに光を選んで足し、Deferred は物の材料を先に書いてから、光を画素ごとに足します。',
    heading: { unity: 'Forward と Deferred' },
  },
  'unity-rendering-gbuffer': {
    recap: 'G バッファは、面の色・反射の割合・法線・なめらかさと、間接光と発光を書く4枚の画像です。',
    heading: { unity: 'G バッファに書く4枚' },
  },
  'unity-rendering-deferred-transparent': {
    recap: 'G バッファの1画素には面を1つしか書けないので、透ける物は Deferred でも Forward で遠い順に描きます。',
    heading: { unity: '透ける物は Forward で描く' },
  },
  'unity-rendering-gbuffer-view': {
    recap: 'Renderer Feature で URP の描く手順に作業を差し込み、G バッファの1枚を画面に出します。',
    heading: { unity: 'G バッファを画面に出す' },
  },
  'unity-rendering-fog-modes': {
    recap: '遠さから物の色が残る割合を Linear・Exponential・Exponential Squared の式で求め、霧の色と混ぜます。',
    heading: { unity: '霧の3つの式' },
  },
  'unity-rendering-fog-distance': {
    recap: '深度はカメラの向きに沿った奥行き、距離はまっすぐな長さです。距離なら画面の端の物ほど霧が濃くなります。',
    heading: { unity: '深度と距離' },
  },
  'unity-rendering-deferred-fog': {
    recap: 'Deferred では URP が光のパスの後に深度から霧を掛けます。距離の切り替えは効かず、正射影では掛かりません。',
    heading: { unity: 'Deferred の霧' },
  },
  'unity-rendering-own-light-pass': {
    recap: 'G バッファの直後に GBuffer3 を写し、URP の光のパスの後で、写した色 ＋ 自分の光で描き直します。',
    heading: { unity: '光のパスを差し込む場所' },
  },
  'unity-rendering-position-from-depth': {
    recap: '光のパスは画面の位置と深度しか持たないので、ComputeWorldSpacePosition で世界の位置を作り直します。',
    heading: { unity: '深度から世界の位置を作り直す' },
  },
  'unity-rendering-deferred-main-light': {
    recap: '作り直した位置で影の画像を MainLightShadow で読み、URP と同じ主光源の光と影を足します。',
    heading: { unity: '主光源の光と影' },
  },
  'unity-rendering-light-volume': {
    recap: '点光源は光の届く球の形を描き、ステンシルで球の中に面がある画素だけを照らします。',
    heading: { unity: '点光源は球の中だけを照らす' },
  },
  'unity-rendering-baking': {
    recap: 'Light を Baked、動かない物に Contribute GI を付けて焼くと、光が画像にしまわれ、光源を消しても絵は変わりません。',
    heading: { unity: '光を焼く' },
  },
  'unity-rendering-lightmap': {
    recap: 'UV2 を unity_LightmapST の大きさとずらす量でライトマップの場所に直し、SampleLightmap で読みます。',
    heading: { unity: 'ライトマップを読む' },
  },
  'unity-rendering-meta-pass': {
    recap: 'Meta パスは UV2 の場所に面を広げ、UnityMetaFragment で面の色と発光を答えます。跳ね返った光がその色に染まります。',
    heading: { unity: '跳ね返った光と Meta パス' },
  },
  'unity-rendering-directional-lightmap': {
    recap: 'Directional では光がよく来た向きも焼くので、曲げた法線で明るさが変わり、でこぼこが残ります。',
    heading: { unity: '方向つきのライトマップ' },
  },
  'unity-rendering-light-probes': {
    recap: '動く物はライトマップを持たず、近くのライトプローブの光を近さの割合で混ぜた球面調和を SampleSH で読みます。',
    heading: { unity: 'ライトプローブ' },
  },
  'unity-rendering-mixed-light': {
    recap: 'Mixed の光は焼くときにもゲーム中にも使われ、何を焼くかは Lighting Mode で選びます。',
    heading: { unity: 'Mixed の光と Lighting Mode' },
  },
  'unity-rendering-shadowmask': {
    recap: '影マスクを SAMPLE_SHADOWMASK で読んで GetMainLight に渡すと、影の距離の外でも焼いた影が残ります。',
    heading: { unity: '影マスク（Shadowmask）' },
  },
  'unity-rendering-subtractive': {
    recap: 'Subtractive は全部焼き、MixRealtimeAndBakedGI で動く物の影の分を引き、影の色より暗くしません。',
    heading: { unity: 'Subtractive' },
  },
  'unity-rendering-realtime-gi': {
    recap: '光の届き方を前もって計算し、ゲーム中に今の光を配り直します。UV3 を unity_DynamicLightmapST で直して読みます。',
    heading: { unity: 'リアルタイム GI' },
  },
  'unity-rendering-realtime-emission': {
    recap: '発光を Realtime にし、色を変えたら DynamicGI.SetEmissive で知らせると、床に配る光も変わります。',
    heading: { unity: '発光をゲーム中に変える' },
  },
  'unity-rendering-long-object-probes': {
    recap: '動く物はプローブの光を中心の1か所で混ぜて全体に使います。URP には Light Probe Proxy Volume がありません。',
    heading: { unity: '長い物とライトプローブ' },
  },
  'unity-rendering-lod-group': {
    recap: 'LOD グループは、物が画面の高さのどれだけに見えるかで、描く形を替えたり描かなかったりします。',
    heading: { unity: 'LOD グループ' },
  },
  'unity-rendering-lod-dither': {
    recap: '切り替えの間は unity_LODFade.x の正と負で、しきい値より小さい点と大きい点を2つの形が分けて描きます。',
    heading: { unity: 'クロスフェード' },
  },
  'unity-rendering-srp-batcher': {
    recap: 'SRP Batcher は UnityPerMaterial の値を GPU に置いたままにし、準備をやり直さずに続けて描きます。',
    heading: { unity: 'SRP Batcher' },
  },
  'unity-rendering-gpu-instancing': {
    recap: 'multi_compile_instancing の版で、UNITY_SETUP_INSTANCE_ID が番号を決め、まとめて描きます。',
    heading: { unity: 'GPU インスタンシング' },
  },
  'unity-rendering-instanced-properties': {
    recap: '物ごとの値は表のその物の行に入り、UNITY_ACCESS_INSTANCED_PROP で読みます。',
    heading: { unity: '番号で表を読む' },
  },
  'unity-rendering-render-mesh-instanced': {
    recap: 'RenderMeshInstanced は行列の配列から1回に 511 個まで描きます。毎フレーム呼びます。',
    heading: { unity: 'ゲームオブジェクトなしで描く' },
  },
  'unity-rendering-parallax-offset': {
    recap: '(高さ − 0.5) × 強さ に、見る向きの xy ÷ (z ＋ Bias) を掛けた分だけ UV をずらします。',
    heading: { unity: '1回だけ読んでずらす' },
  },
  'unity-rendering-raymarching': {
    recap: '光線を高さ 1 から少しずつ下げて進め、高さの画像より下に入った最初の歩で止まります。',
    heading: { unity: '光線を進める' },
  },
  'unity-rendering-raymarch-refine': {
    recap: 'Interpolate は最後の2歩を直線でつなぎ、Search は半分ずつ探して、交わる所に近づけます。',
    heading: { unity: '2点の間を詰める' },
  },
  'unity-advanced-flat-derivatives': {
    recap: '隣の画素との位置の差 ddx と ddy は三角形の面に沿うので、外積が三角形の向きになります。',
    heading: { unity: '画素の差から法線を求める' },
  },
  'unity-advanced-geometry-program': {
    recap: 'geometry のプログラムは三角形の3つの頂点をまとめて受け取り、値を足して画素へ渡せます。',
    heading: { unity: '三角形をまとめて受け取る' },
  },
  'unity-advanced-barycentric-wireframe': {
    recap: '重心座標の一番小さい値を fwidth で割ると辺までの画素数になり、細い所を線の色にします。',
    heading: { unity: '辺の近くを線の色にする' },
  },
  'unity-advanced-tessellation-stages': {
    recap: 'hull で係数を決め、テッセレーターが点を足し、domain が新しい点ごとに頂点を作ります。',
    heading: { unity: 'hull と domain' },
  },
  'unity-advanced-tessellation-factors': {
    recap: '3本の辺の係数と内側の係数で分け方が決まり、係数 n で三角形1つが 1, 6, 13, 24 個になります。',
    heading: { unity: '係数で分ける' },
  },
  'unity-advanced-edge-length': {
    recap: '辺の長さ × 画面の高さ ÷ (なってほしい画素数 × 距離) を係数にし、近い物ほど細かく分けます。',
    heading: { unity: '画面の上の長さで決める' },
  },
  'unity-advanced-displacement': {
    recap: '高さの画像を頂点で読み、(高さ − 0.5) × 強さ だけ法線の向きに頂点を動かします。',
    heading: { unity: '頂点を動かす' },
  },
  'unity-advanced-displaced-shadows': {
    recap: '影と深さのパスも同じ分け方と動かし方をして、動いた形の影と深さを書きます。',
    heading: { unity: '影も動かす' },
  },
  'unity-advanced-tessellation-culling': {
    recap: '視界の外の三角形は係数を 0 にして捨てます。動く分の余白を残して比べます。',
    heading: { unity: '視界の外を捨てる' },
  },
  'unity-advanced-post-feature': {
    recap: 'カメラの部品に値を置き、Renderer Feature が後処理の前に画面の色の画像を読んで描き直します。',
    heading: { unity: '画面全体に掛ける' },
  },
  'unity-advanced-box-filter': {
    recap: '斜め4か所を間を混ぜて読むと、縮めるときは 4 × 4、広げるときは 1・2・1 の重みの平均になります。',
    heading: { unity: '半分ずつ縮めて広げる' },
  },
  'unity-advanced-soft-threshold': {
    recap: 'knee ＝ しきい値 × やわらかさ とし、しきい値の手前から2乗の曲線で少しずつ明るさを残します。',
    heading: { unity: '明るい所だけを残す' },
  },
  'unity-advanced-circle-of-confusion': {
    recap: '(深度 − ピントの距離) ÷ 範囲 を −1〜1 に止め、ボケの大きさを掛けた値が CoC です。',
    heading: { unity: 'ぼけの大きさを決める' },
  },
  'unity-advanced-bokeh-kernel': {
    recap: '真ん中と2つの輪に並べた 16 点か 22 点を読み、点の CoC が届く所だけを重みに入れます。',
    heading: { unity: '円盤の上の点で読む' },
  },
  'unity-advanced-dof-foreground': {
    recap: '奥のぼけは自分の CoC までに止め、手前のぼけは外へ広げ、元の絵と混ぜる割合を決めます。',
    heading: { unity: '手前と奥を分ける' },
  },
  'unity-advanced-post-after': {
    recap: 'FXAA は色の調整が終わった 0〜1 の絵で縁を探すので、URP の後処理の後にパスを差し込みます。',
    heading: { unity: '後処理の後に差し込む' },
  },
  'unity-advanced-fxaa-luminance': {
    recap: '1つ目のパスで明るさを α に入れます。緑だけで読むと速い代わりに、緑のない縁を見逃します。',
    heading: { unity: '明るさを α に入れる' },
  },
  'unity-advanced-fxaa-edge-steps': {
    recap: '縁の上を 1、1.5、2 … と進んで端を探し、近い端ほど大きく、0.5 − 近い距離 ÷ 両方の距離で混ぜます。',
    heading: { unity: '縁に沿って端を探す' },
  },
  'unity-advanced-aa-compare': {
    recap: 'FXAA と SMAA は描き終えた絵だけを見ます。MSAA は描くときに1画素の中の複数の場所を調べます。',
    heading: { unity: 'URP の FXAA・SMAA・MSAA と比べる' },
  },
  'unity-advanced-triplanar-uv': {
    recap: '世界の位置 × Map Scale から、X の向きは zy、Y は xz、Z は xy の3組の UV を作ります。',
    heading: { unity: '世界の位置を3つの向きから映す' },
  },
  'unity-advanced-triplanar-weights': {
    recap: '|法線| から Offset を引き、何乗かして合計で割ります。何乗かが大きいほど混ざる所は狭くなります。',
    heading: { unity: '面の向きで重みを付ける' },
  },
  'unity-advanced-triplanar-height': {
    recap: 'MOHS マップの B の高さを重みに掛け、高い所の模様を優先して見せます。強さは 0〜0.99 です。',
    heading: { unity: '高さで混ぜ方を変える' },
  },
  'unity-advanced-triplanar-mirror': {
    recap: '−X・−Y・+Z の面では U の符号を逆にし、法線マップの横の傾きも逆にして裏返りを直します。',
    heading: { unity: '裏返った模様を直す' },
  },
  'unity-advanced-top-maps': {
    recap: '法線の Y が正の画素だけ、Y の向きで読む色・MOHS・法線の画像を、上の面用に取り替えます。',
    heading: { unity: '上の面だけ別の画像にする' },
  },
};
