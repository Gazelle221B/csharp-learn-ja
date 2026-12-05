// Each pair of lanes follows the same operation in the reader's language and C#.
export const cppFileLifetime = {
  title: '範囲を出たとき、ファイルは閉じる？',
  summary: 'C++ の自動変数は範囲の終わりでファイルを閉じます。C# では using を付けて、閉じる時刻を決めます。',
  rows: [
    [
      { id: 'cpp-open', label: 'C++', detail: 'std::ifstream input("tide.txt");', code: true },
      { id: 'cs-open', label: 'C#', detail: 'var input = File.OpenText("tide.txt");', code: true },
    ],
    [
      { id: 'cpp-end', label: '範囲の終わり', detail: 'input の寿命が終わる' },
      { id: 'cs-end', label: '範囲の終わり', detail: 'input を使わなくなる' },
    ],
    [
      { id: 'cpp-file', label: 'ファイル', detail: 'まだ使用中', tone: 'success' },
      { id: 'cs-file', label: 'ファイル', detail: 'まだ使用中', tone: 'warning' },
    ],
  ],
  edges: [['cpp-open', 'cpp-end'], ['cs-open', 'cs-end'], ['cpp-end', 'cpp-file'], ['cs-end', 'cs-file']],
  steps: [
    { note: '左右ともファイルを開きます。C++ 側の input は、関数などの範囲内に作った自動変数です。', active: ['cpp-open', 'cs-open'] },
    { note: '範囲を出ると、C++ はファイルを閉じます。右の C# の書き方では、ここで閉じる保証がありません。', active: ['cpp-end', 'cs-end', 'cpp-file', 'cs-file'], values: { 'cpp-file': '閉じた', 'cs-file': 'ここで閉じる保証なし' } },
    { note: 'C# 側に using を付けると、範囲を出るときにファイルを閉じます。閉じる時刻を明示できます。', active: ['cs-open', 'cs-end', 'cs-file'], values: { 'cs-open': 'using var input = File.OpenText("tide.txt");', 'cpp-file': '閉じた', 'cs-file': 'using により閉じた' } },
  ],
};

export const javaStructCopy = {
  title: '同じ代入でも、共有とコピーが分かれる',
  summary: 'Java のクラスと C# の struct を代入し、片方の X を変えます。Java のクラスは一つの実体を共有し、C# の struct は別々の値を持ちます。',
  rows: [
    [
      { id: 'java-type', label: 'Java の class', detail: 'Point b = a;', code: true, tone: 'reference' },
      { id: 'cs-type', label: 'C# の struct', detail: 'Point b = a;', code: true, tone: 'value' },
    ],
    [
      { id: 'java-memory', label: '同じ実体を指す', detail: 'a ↘\n [x = 1]\nb ↗', tone: 'reference' },
      { id: 'cs-memory', label: '中身をコピー', detail: 'a → [X = 1]\nb → [X = 1]', tone: 'value' },
    ],
    [
      { id: 'java-result', label: 'b.x = 9 の後', detail: 'まだ変更していません', tone: 'reference' },
      { id: 'cs-result', label: 'b.X = 9 の後', detail: 'まだ変更していません', tone: 'value' },
    ],
  ],
  edges: [['java-type', 'java-memory'], ['cs-type', 'cs-memory'], ['java-memory', 'java-result'], ['cs-memory', 'cs-result']],
  steps: [
    { note: 'Point は書き換えられる整数を一つ持つ型とします。Java は class、C# は struct として作り、a の値を 1 にしてから b に代入します。', active: ['java-type', 'cs-type'] },
    { note: 'Java のクラスは a と b が一つの実体を指します。C# の struct は中身がコピーされ、a と b が別々に値を持ちます。', active: ['java-memory', 'cs-memory'] },
    { note: 'b から 9 に変えます。共有している Java のクラスでは a からも 9 が見え、C# の struct では a は 1 のままです。', active: ['java-result', 'cs-result'], values: { 'java-memory': 'a ↘\n [x = 9]\nb ↗', 'cs-memory': 'a → [X = 1]\nb → [X = 9]', 'java-result': 'a.x = 9\nb.x = 9', 'cs-result': 'a.X = 1\nb.X = 9' } },
  ],
};

export const javascriptEquality = {
  title: '文字列と数値を == で比べるまで',
  summary: 'JavaScript の == は文字列の 9 を数値に変えて比較します。C# では文字列と数値の比較が実行前の確認で止まります。',
  rows: [
    [
      { id: 'js-source', label: 'JavaScript', detail: '"9" == 9', code: true },
      { id: 'cs-source', label: 'C#', detail: '"9" == 9', code: true },
    ],
    [
      { id: 'js-check', label: '比較の準備', detail: '文字列と数値', tone: 'value' },
      { id: 'cs-check', label: '実行前の確認', detail: '文字列と数値', tone: 'warning' },
    ],
    [
      { id: 'js-result', label: '結果', detail: 'まだ比べていません', tone: 'success' },
      { id: 'cs-result', label: '結果', detail: 'まだ実行していません', tone: 'warning' },
    ],
  ],
  edges: [['js-source', 'js-check'], ['cs-source', 'cs-check'], ['js-check', 'js-result'], ['cs-check', 'cs-result']],
  steps: [
    { note: 'どちらも左が文字列の "9"、右が数値の 9 です。同じ見た目でも、値の種類が違います。', active: ['js-source', 'cs-source'] },
    { note: 'JavaScript の == は、この組み合わせでは文字列を数値へ変えます。C# はこの組み合わせを実行前にエラーにします。', active: ['js-check', 'cs-check'], values: { 'js-check': '"9" → 数値 9\n9 と 9 を比較', 'cs-check': '型が違うためエラー' } },
    { note: 'JavaScript の結果は true です。C# は実行まで進みません。C# で数値として比べるなら、int.Parse("9") == 9 と明示します。', active: ['js-result', 'cs-result'], values: { 'js-check': '"9" → 数値 9\n9 と 9 を比較', 'cs-check': '型が違うためエラー', 'js-result': 'true', 'cs-result': '実行されない' } },
  ],
};

export const pythonDivision = {
  title: '負の数の割り算は、どちら側へ丸める？',
  summary: '数学上の商 -1.75 から、Python の // は小さい整数 -2 へ、C# の整数同士の / はゼロ側の -1 へ進みます。',
  rows: [
    [
      { id: 'py-source', label: 'Python', detail: '-7 // 4', code: true },
      { id: 'cs-source', label: 'C#', detail: '-7 / 4', code: true },
    ],
    [
      { id: 'py-exact', label: '丸める前の商', detail: '-1.75', tone: 'value' },
      { id: 'cs-exact', label: '丸める前の商', detail: '-1.75', tone: 'value' },
    ],
    [
      { id: 'py-direction', label: '小さい整数へ', detail: '← -2    -1.75', tone: 'accent' },
      { id: 'cs-direction', label: 'ゼロに近い整数へ', detail: '-1.75    -1 →', tone: 'accent' },
    ],
    [
      { id: 'py-result', label: '結果', detail: 'まだ丸めていません', tone: 'success' },
      { id: 'cs-result', label: '結果', detail: 'まだ丸めていません', tone: 'success' },
    ],
  ],
  edges: [['py-source', 'py-exact'], ['cs-source', 'cs-exact'], ['py-exact', 'py-direction'], ['cs-exact', 'cs-direction'], ['py-direction', 'py-result'], ['cs-direction', 'cs-result']],
  steps: [
    { note: '数学上の商は -1.75 です。Python の // と C# の整数同士の / は、整数にする向きが違います。', active: ['py-source', 'cs-source', 'py-exact', 'cs-exact'] },
    { note: '数直線では -2、-1.75、-1 の順に並びます。Python の // は小さい側へ、C# の整数同士の / はゼロ側へ進みます。', active: ['py-direction', 'cs-direction'] },
    { note: 'Python は -2、C# は -1 になります。C# でも小数の -1.75 が必要なら、-7.0 / 4 と書きます。', active: ['py-result', 'cs-result'], values: { 'py-result': '-2', 'cs-result': '-1' } },
  ],
};
