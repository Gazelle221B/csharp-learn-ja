import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

// Each row follows the preceding operation unless the example branches.
function trace(summary: string, stages: [label: string, detail: string][]): ConceptDiagram {
  const rows: DiagramNode[][] = stages.map(([label, detail], index) => [{ id: `stage-${index}`, label, detail }]);
  const edges = rows.slice(1).map((row, index): [string, string] => [rows[index][0].id, row[0].id]);
  return { summary, rows, edges };
}

export const stringsDiagrams = {
  joinName: {
    summary: '姓と名の間に空白を入れて作った full を、次の表示でも使い、30 を文字にして後ろへつなぎます。',
    rows: [
      [{ id: 'family', label: 'family', detail: '山田' }, { id: 'space', label: '空白', detail: '1 文字' }, { id: 'given', label: 'given', detail: '花子' }],
      [{ id: 'full', label: 'full にしまう', detail: '山田 花子', tone: 'value' }],
      [{ id: 'first', label: '1 行目に表示', detail: '山田 花子' }, { id: 'reuse', label: '2 行目でも読む', detail: '山田 花子 + さん(' }],
      [{ id: 'age', label: 'age の数を文字にする', detail: '30 → "30"' }],
      [{ id: 'second', label: '末尾に 歳) をつなぐ', detail: '山田 花子さん(30歳)', tone: 'success' }],
    ],
    edges: [['family', 'full'], ['space', 'full'], ['given', 'full'], ['full', 'first'], ['full', 'reuse'], ['reuse', 'age'], ['age', 'second']],
  },
  joinNumber: trace('左が文字列のため、数値の2も文字に変わり、1 のすぐ右に並びます。', [
    ['左から読む', '"1" + 2'],
    ['数値の 2 を文字にする', '"1" + "2"'],
    ['1 と 2 をつなぐ', '"12"'],
    ['画面の 3 行目', '12'],
  ]),
  fillSlots: {
    summary: 'ノートは item の穴へ、3 は qty の穴へ入り、固定の文字と合わせて一文になります。',
    rows: [
      [{ id: 'item', label: 'item', detail: 'ノート', tone: 'value' }, { id: 'qty', label: 'qty', detail: '3', tone: 'value' }],
      [{ id: 'itemSlot', label: '{item}', detail: 'ノート' }, { id: 'wo', label: '間の文字', detail: 'を' }, { id: 'qtySlot', label: '{qty}', detail: '3' }, { id: 'suffix', label: '続く文字', detail: '冊買いました' }],
      [{ id: 'result', label: '埋めた位置のまま表示', detail: 'ノートを3冊買いました', tone: 'success' }],
    ],
    edges: [['item', 'itemSlot'], ['qty', 'qtySlot'], ['itemSlot', 'result'], ['wo', 'result'], ['qtySlot', 'result'], ['suffix', 'result']],
  },
  formatAndAlign: {
    summary: 'price を小数2桁に整えても数値は変わらず、6文字幅の指定はノートの左、3の右に空白を足します。',
    rows: [
      [{ id: 'price', label: 'price', detail: '128.5', tone: 'value' }, { id: 'blank', label: '□ は空白', detail: '幅は 6 文字' }],
      [{ id: 'plain', label: '{price}', detail: '128.5' }, { id: 'fixed', label: '{price:F2}', detail: '128.50' }, { id: 'right', label: '{item,6}', detail: '□□□ノート' }, { id: 'left', label: '{qty,-6}', detail: '3□□□□□' }],
      [{ id: 'unchanged', label: '整えたあとも price の値', detail: '128.5', tone: 'value' }, { id: 'width', label: '表示では空白を保つ', detail: '[   ノート]\n[3     ]', tone: 'success' }],
    ],
    edges: [['price', 'plain'], ['price', 'fixed'], ['plain', 'unchanged'], ['fixed', 'unchanged'], ['blank', 'right'], ['blank', 'left'], ['right', 'width'], ['left', 'width']],
  },
  formatDigits: {
    summary: 'N0 は右から3桁ずつ区切り、D3 は左にゼロを足し、P1 は100倍にしてから小数1桁と % で整えます。',
    rows: [
      [{ id: 'big', label: 'N0 に渡す', detail: '1234567' }, { id: 'qty', label: 'D3 に渡す', detail: 'qty = 3' }, { id: 'rate', label: 'P1 に渡す', detail: '0.256' }],
      [{ id: 'groups', label: '右から3桁ずつ', detail: '1 ｜ 234 ｜ 567' }, { id: 'digits', label: '3 桁まで左を埋める', detail: '00 + 3' }, { id: 'percent', label: '100 倍する', detail: '25.6' }],
      [{ id: 'commas', label: '区切りを , にする', detail: '1,234,567', tone: 'value' }, { id: 'zeros', label: 'ゼロを残してつなぐ', detail: '003', tone: 'value' }, { id: 'onePlace', label: '小数 1 桁と %', detail: '25.6 %', tone: 'value' }],
      [{ id: 'output', label: '表示に埋め込む', detail: '桁区切り: 1,234,567\nゼロ埋め: 003\n割合: 25.6 %', tone: 'success' }],
    ],
    edges: [['big', 'groups'], ['qty', 'digits'], ['rate', 'percent'], ['groups', 'commas'], ['digits', 'zeros'], ['percent', 'onePlace'], ['commas', 'output'], ['zeros', 'output'], ['onePlace', 'output']],
  },
  controlCharacters: {
    summary: '改行は次の行の先頭へ移り、タブは同じ行の次の区切りまで表示する位置を動かします。',
    rows: [
      [{ id: 'line', label: '1 行目 を書く' }, { id: 'tab', label: 'A を書く' }],
      [{ id: 'newLine', label: '\\n', detail: '次の行の先頭へ', code: true }, { id: 'nextTab', label: '\\t', detail: '次の区切りへ', code: true }],
      [{ id: 'lineText', label: '2 行目 を書く' }, { id: 'tabText', label: 'B を書く' }],
      [{ id: 'rows', label: '表示は上下に並ぶ', detail: '1 行目\n2 行目', tone: 'success' }, { id: 'third', label: 'もう一度 \\t', detail: '次の区切りへ移って C を書く' }],
      [{ id: 'columns', label: '表示は同じ行に並ぶ', detail: 'A　B　C', tone: 'success' }],
    ],
    edges: [['line', 'newLine'], ['tab', 'nextTab'], ['newLine', 'lineText'], ['nextTab', 'tabText'], ['lineText', 'rows'], ['tabText', 'third'], ['third', 'columns']],
  },
  escapedPath: {
    summary: '通常の文字列では重ねたバックスラッシュを1つに読み、逐語的文字列では1つずつそのまま残すので、表示されるパスは同じです。',
    rows: [
      [{ id: 'normal', label: '通常の文字列', detail: 'C:\\\\Users\\\\taro', code: true }, { id: 'verbatim', label: '@ を付けた文字列', detail: 'C:\\Users\\taro', code: true }],
      [{ id: 'pairs', label: '2 つずつを読む', detail: '\\\\ → \\', code: true }, { id: 'single', label: '1 つずつそのまま読む', detail: '\\ → \\', code: true }],
      [{ id: 'path', label: 'どちらも同じ表示', detail: 'パス: C:\\Users\\taro', tone: 'success' }],
    ],
    edges: [['normal', 'pairs'], ['verbatim', 'single'], ['pairs', 'path'], ['single', 'path']],
  },
  quotesInside: {
    summary: '通常の文字列はバックスラッシュ付きの引用符、逐語的文字列は重ねた引用符をそれぞれ文字1つとして読みます。',
    rows: [
      [{ id: 'normal', label: '通常の文字列の内側', detail: '\\"はい\\"', code: true }, { id: 'verbatim', label: '逐語的文字列の内側', detail: '""はい""', code: true }],
      [{ id: 'normalOpen', label: '最初の \\"', detail: '引用符1つを残す' }, { id: 'verbatimOpen', label: '最初の ""', detail: '引用符1つを残す' }],
      [{ id: 'normalWord', label: '間の文字を読む', detail: 'はい' }, { id: 'verbatimWord', label: '間の文字を読む', detail: 'はい' }],
      [{ id: 'normalClose', label: '最後の \\"', detail: '引用符1つを残す' }, { id: 'verbatimClose', label: '最後の ""', detail: '引用符1つを残す' }],
      [{ id: 'write', label: 'どちらも同じ並びで表示', detail: '彼は"はい"と言った', tone: 'success' }],
    ],
    edges: [['normal', 'normalOpen'], ['verbatim', 'verbatimOpen'], ['normalOpen', 'normalWord'], ['verbatimOpen', 'verbatimWord'], ['normalWord', 'normalClose'], ['verbatimWord', 'verbatimClose'], ['normalClose', 'write'], ['verbatimClose', 'write']],
  },
  rawIndent: trace('閉じの三重引用符にそろえて行頭の空白4つだけを取り除くため、波括弧は左端に来て項目の前には2つ残ります。', [
    ['閉じの """ の前', '□□□□　（□ は空白）'],
    ['{ の行から 4 つ取る', '□□□□{  →  {'],
    ['項目の行からも 4 つ取る', '□□□□□□"name"  →  □□"name"'],
    ['同じように閉じ括弧を左端へ', '□□□□}  →  }'],
  ]),
  invalidPath: trace('通常の文字列でバックスラッシュを1つだけ書くと、コンパイラが U と組にして読み、表示する前に止まります。', [
    ['通常の文字列を読む', '"C:\\Users"'],
    ['C: まで進む', 'そのまま読む'],
    ['次の \\ と U を読む', '\\U のあとに必要な形がない'],
    ['コンパイルエラー', '文字列を作れず、表示もされない'],
  ]),
  trimAndCase: {
    summary: 'Length は外側の空白も数えて19になり、Trim が作った15文字の trimmed を大文字・小文字それぞれの操作へ渡します。',
    rows: [
      [{ id: 'text', label: 'text（□ は空白）', detail: '□□Hello, C# World□□' }],
      [{ id: 'length', label: '空白も数える', detail: '2 + 15 + 2 = 19', tone: 'value' }, { id: 'trim', label: 'Trim で両端を取る', detail: '□□ → 取り除く' }],
      [{ id: 'trimmed', label: 'trimmed に入った値', detail: 'Hello, C# World', tone: 'value' }],
      [{ id: 'upper', label: 'ToUpper の表示', detail: 'HELLO, C# WORLD' }, { id: 'lower', label: 'ToLower の表示', detail: 'hello, c# world' }],
    ],
    edges: [['text', 'length'], ['text', 'trim'], ['trim', 'trimmed'], ['trimmed', 'upper'], ['trimmed', 'lower']],
  },
  findAndCut: {
    summary: 'C# の C は先頭から7番目にあり、同じ7を出発点として2文字切り出すと C# が得られます。',
    rows: [
      [{ id: 'trimmed', label: 'trimmed を分けて見る', detail: 'Hello, C# World' }],
      [{ id: 'before', label: '0〜6 番目', detail: 'Hello,□' }, { id: 'target', label: '7・8 番目', detail: 'C#', tone: 'value' }, { id: 'after', label: '9〜14 番目', detail: '□World' }],
      [{ id: 'find', label: 'IndexOf("C#")', detail: '先頭の位置 7' }, { id: 'cut', label: 'Substring(7, 2)', detail: '7 から 2 文字' }],
      [{ id: 'pos', label: '表示', detail: '7', tone: 'success' }, { id: 'part', label: '表示', detail: 'C#', tone: 'success' }],
    ],
    edges: [['trimmed', 'before'], ['trimmed', 'target'], ['trimmed', 'after'], ['target', 'find'], ['target', 'cut'], ['find', 'pos'], ['cut', 'part']],
  },
  findAndReplace: {
    summary: 'Contains は途中の World も見つけ、StartsWith は先頭の Hello を確かめ、Replace は見つけた World の部分だけを入れ替えます。',
    rows: [
      [{ id: 'text', label: '3 つの操作が読む trimmed', detail: 'Hello, C# World', tone: 'value' }],
      [{ id: 'contains', label: 'Contains', detail: 'World を探す' }, { id: 'starts', label: 'StartsWith', detail: '先頭に Hello？' }, { id: 'replace', label: 'Replace', detail: 'World の位置を探す' }],
      [{ id: 'found', label: '末尾で見つかる', detail: 'World' }, { id: 'prefix', label: '先頭で見つかる', detail: 'Hello' }, { id: 'swap', label: '見つけた部分を替える', detail: 'World → dotnet' }],
      [{ id: 'hasWord', label: '表示', detail: 'True', tone: 'success' }, { id: 'hasStart', label: '表示', detail: 'True', tone: 'success' }, { id: 'result', label: '新しくできた文字列', detail: 'Hello, C# dotnet', tone: 'success' }],
    ],
    edges: [['text', 'contains'], ['text', 'starts'], ['text', 'replace'], ['contains', 'found'], ['starts', 'prefix'], ['replace', 'swap'], ['found', 'hasWord'], ['prefix', 'hasStart'], ['swap', 'result']],
  },
  splitAndJoin: {
    summary: 'コンマの位置で3つに分けると、1番の箱からみかんを読めて、同じ順番のまま別の区切りでつなぎ直せます。',
    rows: [
      [{ id: 'csv', label: 'csv', detail: 'りんご,みかん,ぶどう' }],
      [{ id: 'split', label: 'Split', detail: ', の位置で分ける' }],
      [{ id: 'p0', label: 'parts[0]', detail: 'りんご' }, { id: 'p1', label: 'parts[1]', detail: 'みかん', tone: 'value' }, { id: 'p2', label: 'parts[2]', detail: 'ぶどう' }],
      [{ id: 'read', label: '1 番を読んで表示', detail: 'みかん' }, { id: 'join', label: 'Join に順に渡す', detail: ' / でつなぐ' }],
      [{ id: 'result', label: 'つなぎ直した表示', detail: 'りんご / みかん / ぶどう', tone: 'success' }],
    ],
    edges: [['csv', 'split'], ['split', 'p0'], ['split', 'p1'], ['split', 'p2'], ['p1', 'read'], ['p0', 'join'], ['p1', 'join'], ['p2', 'join'], ['join', 'result']],
  },
  readPositions: {
    summary: 'dotnet の位置を0から数えると、最初の d は0、最後の t は5から読み出せます。',
    rows: [
      [{ id: 'word', label: 'word', detail: 'dotnet' }],
      [{ id: 'd', label: '0', detail: 'd', tone: 'value' }, { id: 'o', label: '1', detail: 'o' }, { id: 'tn', label: '2・3', detail: 'tn' }, { id: 'e', label: '4', detail: 'e' }, { id: 't', label: '5', detail: 't', tone: 'value' }],
      [{ id: 'first', label: 'first に入る', detail: 'd' }, { id: 'last', label: 'last に入る', detail: 't' }],
      [{ id: 'output', label: '間に空白を入れて表示', detail: 'd t', tone: 'success' }],
    ],
    edges: [['word', 'd'], ['word', 'o'], ['word', 'tn'], ['word', 'e'], ['word', 't'], ['d', 'first'], ['t', 'last'], ['first', 'output'], ['last', 'output']],
  },
  cleanupExercise: {
    summary: '空白を取り除く場所とコンマで切る場所は別で、分けた3つの順序を保って新しい区切りでつなぎます。',
    rows: [
      [{ id: 'input', label: 'line（□ は空白）', detail: '□□apple,banana,cherry□□' }],
      [{ id: 'trim', label: '両端の空白だけ取る', detail: 'apple,banana,cherry' }],
      [{ id: 'apple', label: '最初の部分', detail: 'apple' }, { id: 'banana', label: '中央の部分', detail: 'banana' }, { id: 'cherry', label: '最後の部分', detail: 'cherry' }],
      [{ id: 'joined', label: '同じ順でつなぐ', detail: 'apple | banana | cherry' }],
      [{ id: 'upper', label: 'アルファベットを大文字に', detail: 'APPLE | BANANA | CHERRY', tone: 'success' }],
    ],
    edges: [['input', 'trim'], ['trim', 'apple'], ['trim', 'banana'], ['trim', 'cherry'], ['apple', 'joined'], ['banana', 'joined'], ['cherry', 'joined'], ['joined', 'upper']],
  },
  discountExercise: {
    summary: '定価には桁区切り、割引率には % の文字、価格には桁区切りと小数2桁を付けてから行を組み立てます。',
    rows: [
      [{ id: 'price', label: 'price', detail: '19800' }, { id: 'rate', label: 'rate', detail: '15' }, { id: 'discount', label: 'discounted', detail: '16830' }],
      [{ id: 'group', label: '右から3桁ずつ区切る', detail: '19,800' }, { id: 'mark', label: '% は固定の文字', detail: '15 %' }, { id: 'cents', label: '桁区切りと小数2桁', detail: '16,830.00' }],
      [{ id: 'output', label: '各行の決まった場所に入れる', detail: '定価: 19,800 円\n割引: 15 %\n価格: 16,830.00 円', tone: 'success' }],
    ],
    edges: [['price', 'group'], ['rate', 'mark'], ['discount', 'cents'], ['group', 'output'], ['mark', 'output'], ['cents', 'output']],
  },
  newlineInPath: {
    summary: '"C:\\new" は \\n を改行と読むため、エラーは出ないまま 2 行に分かれます。@ を付けると、書いたとおりに表示されます。',
    rows: [
      [{ id: 'plain', label: '@ を付けない', detail: '"C:\\new"', code: true, tone: 'warning' }, { id: 'at', label: '@ を付ける', detail: '@"C:\\new"', code: true, tone: 'value' }],
      [{ id: 'pair', label: '\\ と n を組にする', detail: '\\n は改行' }, { id: 'each', label: '1 文字ずつ読む', detail: '\\ も n もただの文字' }],
      [{ id: 'split', label: '画面は 2 行になる', detail: 'C:\new', tone: 'warning' }, { id: 'ok', label: '画面は 1 行', detail: 'C:\\new', tone: 'success' }],
    ],
    edges: [['plain', 'pair'], ['at', 'each'], ['pair', 'split'], ['each', 'ok']],
  },
  chooseLiteral: {
    summary: '文の中に何があるかで書き方を選びます。\\ が多ければ @、" が多いか複数行なら三重の引用符、どちらもなければ普通の引用符で足ります。',
    rows: [
      [{ id: 'look', label: '表示したい文の中を見る' }],
      [{ id: 'none', label: '普通の文字だけ', detail: 'こんにちは' }, { id: 'slash', label: '\\ が多い', detail: 'C:\\Users\\taro' }, { id: 'quote', label: '" が多い、複数行', detail: '"name": "taro"' }],
      [{ id: 'normal', label: '普通の文字列', detail: '"…"', code: true, tone: 'success' }, { id: 'verbatim', label: '逐語的文字列', detail: '@"…"', code: true, tone: 'success' }, { id: 'raw', label: '生文字列', detail: '"""…"""', code: true, tone: 'success' }],
    ],
    edges: [['look', 'none'], ['look', 'slash'], ['look', 'quote'], ['none', 'normal'], ['slash', 'verbatim'], ['quote', 'raw']],
  },
} satisfies Record<string, ConceptDiagram>;
