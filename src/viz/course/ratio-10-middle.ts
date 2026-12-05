import type { ConceptDiagram } from '../reference/concept-diagram';

export const snackVotesDiagrams = {
  repeated: {
    summary: '最初と3行目のゼリーは同じ候補の2票に集まり、せんべいの1票とは別に数えられ、おわりは票に入りません。',
    rows: [
      [{ id: 'first', label: '1行目', detail: 'ゼリー' }, { id: 'second', label: '2行目', detail: 'せんべい' }, { id: 'third', label: '3行目', detail: 'ゼリー' }],
      [{ id: 'jelly', label: '同じ候補へ集まる', detail: 'ゼリー 1票 + 1票' }, { id: 'rice', label: '別の候補へ', detail: 'せんべい 1票' }],
      [{ id: 'stop', label: '4行目のおわり', detail: '投票を終える・票に含めない' }],
      [{ id: 'out1', label: '出力の1行目', detail: 'せんべい: 1', code: true }],
      [{ id: 'out2', label: '出力の2行目', detail: 'ゼリー: 2', code: true }],
      [{ id: 'out3', label: '出力の3行目', detail: 'ラムネ: 0', code: true }, { id: 'out4', label: '出力の4行目', detail: '無効: 0', code: true }],
    ],
    edges: [['first', 'jelly'], ['third', 'jelly'], ['second', 'rice'], ['jelly', 'stop'], ['rice', 'stop'], ['stop', 'out1'], ['out1', 'out2'], ['out2', 'out3'], ['out2', 'out4']],
  },
  invalid: {
    summary: '2つ目の実行例ではラムネの前後空白だけを除き、クッキーと空行はそれぞれ無効の1票に集まって無効が2票になります。',
    rows: [
      [{ id: 'ramune', label: '1行目', detail: '  ラムネ  ', code: true }, { id: 'cookie', label: '2行目', detail: 'クッキー' }, { id: 'blank', label: '3行目', detail: '空行' }],
      [{ id: 'name', label: '前後空白を除く', detail: 'ラムネ' }, { id: 'unknown', label: '候補に一致しない', detail: 'クッキー' }, { id: 'empty', label: '名前が残らない', detail: '空の文字列' }],
      [{ id: 'valid', label: 'ラムネの票', detail: '1票' }, { id: 'bad', label: '無効の票', detail: '1票 + 1票 = 2票', tone: 'warning' }],
      [{ id: 'stop', label: '4行目のおわり', detail: 'ここで投票終了' }],
      [{ id: 'out', label: '固定順の4行', detail: 'せんべい: 0\nゼリー: 0\nラムネ: 1\n無効: 2', code: true, tone: 'success' }],
    ],
    edges: [['ramune', 'name'], ['cookie', 'unknown'], ['blank', 'empty'], ['name', 'valid'], ['unknown', 'bad'], ['empty', 'bad'], ['valid', 'stop'], ['bad', 'stop'], ['stop', 'out']],
  },
  none: {
    summary: '最初の入力がおわりなら候補にも無効にも票は入らず、0票の4行を省略せずに表示します。',
    rows: [
      [{ id: 'input', label: '最初の入力', detail: 'おわり' }],
      [{ id: 'end', label: '終了の言葉', detail: '候補にも無効にも数えない' }],
      [{ id: 'votes', label: '投票された行', detail: '0行' }],
      [{ id: 'out', label: '0票でも4行を表示', detail: 'せんべい: 0\nゼリー: 0\nラムネ: 0\n無効: 0', code: true, tone: 'success' }],
    ],
    edges: [['input', 'end'], ['end', 'votes'], ['votes', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const plantPotsDiagrams = {
  accepted: {
    summary: '例1の6は整数として読めて0～30の受付範囲にも入るため、受付: 6 鉢の1行になります。',
    rows: [
      [{ id: 'input', label: '例1の入力', detail: '6' }],
      [{ id: 'integer', label: '整数として読める', detail: '6' }],
      [{ id: 'range', label: '受付できる範囲', detail: '0 ≤ 6 ≤ 30' }],
      [{ id: 'out', label: '結果の1行', detail: '受付: 6 鉢', code: true, tone: 'success' }],
    ],
    edges: [['input', 'integer'], ['integer', 'range'], ['range', 'out']],
  },
  errors: {
    summary: '三つは数字として読めない失敗、2147483648はintの最大値を超える失敗なので、それぞれ違う案内になります。',
    rows: [
      [{ id: 'word', label: '例2', detail: '三つ' }, { id: 'large', label: '例3', detail: '2147483648' }],
      [{ id: 'form', label: '数字として読めない', detail: '整数に変換できない' }, { id: 'maximum', label: 'int の最大値', detail: '2147483647' }],
      [{ id: 'format', label: '数字の形が合わない', detail: '整数の値が得られない', tone: 'warning' }, { id: 'overflow', label: '最大値より大きい', detail: 'int に収まらない', tone: 'warning' }],
      [{ id: 'out1', label: '例2の結果', detail: '整数で入力してください', tone: 'warning' }, { id: 'out2', label: '例3の結果', detail: 'int の範囲外です', tone: 'warning' }],
    ],
    edges: [['word', 'form'], ['large', 'maximum'], ['form', 'format'], ['maximum', 'overflow'], ['format', 'out1'], ['overflow', 'out2']],
  },
  limits: {
    summary: '問題文の0と30は受付範囲の両端として受け付け、整数として読める2147483647でも受付範囲の外なら別の案内になります。',
    rows: [
      [{ id: 'zero', label: '受付の下端', detail: '0' }, { id: 'thirty', label: '受付の上端', detail: '30' }, { id: 'max', label: 'int の上端', detail: '2147483647' }],
      [{ id: 'inside0', label: '0～30の内側', detail: '下端を含む' }, { id: 'inside30', label: '0～30の内側', detail: '上端を含む' }, { id: 'outside', label: '整数だが受付範囲の外', detail: '30より大きい' }],
      [{ id: 'out0', label: '受付する', detail: '受付: 0 鉢', code: true, tone: 'success' }, { id: 'out30', label: '受付する', detail: '受付: 30 鉢', code: true, tone: 'success' }, { id: 'outMax', label: '数の範囲を案内', detail: '0～30 で入力してください', tone: 'warning' }],
    ],
    edges: [['zero', 'inside0'], ['thirty', 'inside30'], ['max', 'outside'], ['inside0', 'out0'], ['inside30', 'out30'], ['outside', 'outMax']],
  },
  missing: {
    summary: '入力行がないnullと、存在する空の行は違い、前者は入力がありません、後者は整数で入力してくださいになります。',
    rows: [
      [{ id: 'missing', label: '入力行がない', detail: 'null', code: true }, { id: 'blank', label: '空の行はある', detail: '文字が0文字' }],
      [{ id: 'noLine', label: '問題文の入力なし', detail: '変換する行がない' }, { id: 'badLine', label: '問題文の数字として読めない場合', detail: '整数に変換できない' }],
      [{ id: 'out1', label: '結果の1行', detail: '入力がありません', tone: 'warning' }, { id: 'out2', label: '結果の1行', detail: '整数で入力してください', tone: 'warning' }],
    ],
    edges: [['missing', 'noLine'], ['blank', 'badLine'], ['noLine', 'out1'], ['badLine', 'out2']],
  },
} satisfies Record<string, ConceptDiagram>;

export const lanternTotalDiagrams = {
  total: {
    summary: '例1は見出しを個数に数えず、金魚12個と輪投げ8個がともに有効なので合計20個と除外0行になります。',
    rows: [
      [{ id: 'header', label: '先頭行', detail: 'booth,count', code: true }],
      [{ id: 'fish', label: 'データの1行目', detail: '金魚,12', code: true }, { id: 'ring', label: 'データの2行目', detail: '輪投げ,8', code: true }],
      [{ id: 'fishParts', label: '2列・名前あり', detail: '金魚 / 12' }, { id: 'ringParts', label: '2列・名前あり', detail: '輪投げ / 8' }],
      [{ id: 'fishCount', label: '0〜1000の整数', detail: '12個', tone: 'success' }, { id: 'ringCount', label: '0〜1000の整数', detail: '8個', tone: 'success' }],
      [{ id: 'sum', label: '有効な個数が集まる', detail: '12 + 8 = 20' }, { id: 'excluded', label: '有効でないデータ行', detail: '0行' }],
      [{ id: 'out1', label: '出力の1行目', detail: '合計: 20 個', code: true }, { id: 'out2', label: '出力の2行目', detail: '除外: 0 行', code: true }],
    ],
    edges: [['fish', 'fishParts'], ['ring', 'ringParts'], ['fishParts', 'fishCount'], ['ringParts', 'ringCount'], ['fishCount', 'sum'], ['ringCount', 'sum'], ['sum', 'out1'], ['excluded', 'out2']],
  },
  empty: {
    summary: '例2の見出しだけのファイルと問題文の空ファイルは、どちらもデータが0行なので合計0個と除外0行になります。',
    rows: [
      [{ id: 'header', label: '例2', detail: 'booth,count だけ' }, { id: 'empty', label: '問題文の空ファイル', detail: '内容は空' }],
      [{ id: 'afterHeader', label: '見出しの後の行', detail: '0行' }, { id: 'noData', label: 'データとして扱う行', detail: '0行' }],
      [{ id: 'counts', label: '足す個数も除外する行もない', detail: '合計0個・除外0行' }],
      [{ id: 'out', label: 'いずれも2行の表示', detail: '合計: 0 個\n除外: 0 行', code: true, tone: 'success' }],
    ],
    edges: [['header', 'afterHeader'], ['empty', 'noData'], ['afterHeader', 'counts'], ['noData', 'counts'], ['counts', 'out']],
  },
  missing: {
    summary: '例3のファイルなしでは読むデータがないため、合計や除外の2行へ進まずファイルがありませんの1行で終了します。',
    rows: [
      [{ id: 'input', label: '例3', detail: 'lanterns.csv がない' }],
      [{ id: 'rule', label: 'ファイルがない場合の決まり', detail: '案内だけで終了' }],
      [{ id: 'out', label: '表示は1行', detail: 'ファイルがありません', tone: 'warning' }],
    ],
    edges: [['input', 'rule'], ['rule', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const bagSuiteDiagrams = {
  full: {
    summary: '最初の実行例では0個は袋なし、4個は1袋、5個は4個と1個の2袋となり、3件とも期待値と一致します。',
    rows: [
      [{ id: 'zero', label: '1件目', detail: '材料0個・期待0枚' }, { id: 'four', label: '2件目', detail: '材料4個・期待1枚' }, { id: 'five', label: '3件目', detail: '材料5個・期待2枚' }],
      [{ id: 'empty', label: '袋なし', detail: '入れる材料なし' }, { id: 'oneBag', label: '1袋', detail: '[4個]' }, { id: 'twoBags', label: '2袋', detail: '[4個] [1個]' }],
      [{ id: 'actual0', label: '期待と実際', detail: '0枚 = 0枚' }, { id: 'actual1', label: '期待と実際', detail: '1枚 = 1枚' }, { id: 'actual2', label: '期待と実際', detail: '2枚 = 2枚' }],
      [{ id: 'out1', label: '1件目の出力', detail: '1: OK', code: true, tone: 'success' }, { id: 'out2', label: '2件目の出力', detail: '2: OK', code: true, tone: 'success' }, { id: 'out3', label: '3件目の出力', detail: '3: OK', code: true, tone: 'success' }],
      [{ id: 'total', label: '一致した3件が集まる', detail: '合格: 3/3', code: true, tone: 'success' }],
    ],
    edges: [['zero', 'empty'], ['four', 'oneBag'], ['five', 'twoBags'], ['empty', 'actual0'], ['oneBag', 'actual1'], ['twoBags', 'actual2'], ['actual0', 'out1'], ['actual1', 'out2'], ['actual2', 'out3'], ['out1', 'total'], ['out2', 'total'], ['out3', 'total']],
  },
  continue: {
    summary: '2つ目の実行例では5個に対する期待1枚だけが実際の2枚と違い、NGの後も8個の確認へ進むため合格は2/3です。',
    rows: [
      [{ id: 'first', label: '1件目・材料4個', detail: '[4個] → 1枚' }],
      [{ id: 'firstResult', label: '期待1枚と一致', detail: '1: OK', code: true, tone: 'success' }],
      [{ id: 'second', label: '2件目・材料5個', detail: '[4個] [1個] → 2枚' }],
      [{ id: 'secondResult', label: '期待1枚と違う', detail: '2: NG', code: true, tone: 'warning' }],
      [{ id: 'third', label: '不合格でも3件目へ・材料8個', detail: '[4個] [4個] → 2枚' }],
      [{ id: 'thirdResult', label: '期待2枚と一致', detail: '3: OK', code: true, tone: 'success' }],
      [{ id: 'total', label: 'OKの2件を全3件と表示', detail: '合格: 2/3', code: true, tone: 'success' }],
    ],
    edges: [['first', 'firstResult'], ['firstResult', 'second'], ['second', 'secondResult'], ['secondResult', 'third'], ['third', 'thirdResult'], ['thirdResult', 'total']],
  },
  none: {
    summary: '3つ目の実行例の件数0では材料と期待値の組がなく、個別のOK・NG表示をせず合格: 0/0だけを表示します。',
    rows: [
      [{ id: 'input', label: '1行目の件数', detail: '0' }],
      [{ id: 'pairs', label: '材料と期待値の組', detail: '0件・個別の確認なし' }],
      [{ id: 'out', label: '最後の集計だけを表示', detail: '合格: 0/0', code: true, tone: 'success' }],
    ],
    edges: [['input', 'pairs'], ['pairs', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const shelfCardDiagrams = {
  padded: {
    summary: 'BC-007は英大文字2文字と数字3文字の形に合い、BCはそのまま、007だけが整数の7になってBC棚 7番になります。',
    rows: [
      [{ id: 'input', label: '最初の実行例', detail: 'BC-007', code: true }],
      [{ id: 'shelf', label: '棚の記号', detail: 'BC' }, { id: 'separator', label: '区切り', detail: '-' }, { id: 'number', label: '番号の文字', detail: '007' }],
      [{ id: 'letters', label: '英大文字1〜2文字', detail: '2文字で合う' }, { id: 'hyphen', label: '半角ハイフン1文字', detail: '形に合う' }, { id: 'digits', label: '半角数字1〜3文字', detail: '3文字で合う' }],
      [{ id: 'keep', label: '記号はそのまま', detail: 'BC' }, { id: 'seven', label: '番号は整数にする', detail: '7' }],
      [{ id: 'out', label: '棚と番号の間は半角空白1個', detail: 'BC棚 7番', code: true, tone: 'success' }],
    ],
    edges: [['input', 'shelf'], ['input', 'separator'], ['input', 'number'], ['shelf', 'letters'], ['separator', 'hyphen'], ['number', 'digits'], ['letters', 'keep'], ['digits', 'seven'], ['keep', 'out'], ['seven', 'out']],
  },
  zero: {
    summary: 'Z-0は棚の記号も番号も最小の1文字で形に合い、番号0も認めるので省略せずZ棚 0番と表示します。',
    rows: [
      [{ id: 'input', label: '2つ目の実行例', detail: 'Z-0', code: true }],
      [{ id: 'shelf', label: '英大文字1文字', detail: 'Z' }, { id: 'number', label: '半角数字1文字', detail: '0' }],
      [{ id: 'keep', label: '棚の記号を残す', detail: 'Z' }, { id: 'valid', label: '番号0〜999の下端', detail: '0も有効' }],
      [{ id: 'out', label: '0番も表示', detail: 'Z棚 0番', code: true, tone: 'success' }],
    ],
    edges: [['input', 'shelf'], ['input', 'number'], ['shelf', 'keep'], ['number', 'valid'], ['keep', 'out'], ['valid', 'out']],
  },
  invalid: {
    summary: 'ABC-1は番号1の桁数が合っていても棚記号ABCが3文字で長すぎるため、札全体が無効になります。',
    rows: [
      [{ id: 'input', label: '3つ目の実行例', detail: 'ABC-1', code: true }],
      [{ id: 'shelf', label: '棚の記号', detail: 'ABC・3文字' }, { id: 'number', label: '番号', detail: '1・1文字' }],
      [{ id: 'long', label: '1〜2文字の外', detail: '棚記号の形が合わない', tone: 'warning' }, { id: 'valid', label: '1〜3文字の内', detail: '番号の形は合う' }],
      [{ id: 'out', label: '札全体では無効', detail: '札を確認してください', tone: 'warning' }],
    ],
    edges: [['input', 'shelf'], ['input', 'number'], ['shelf', 'long'], ['number', 'valid'], ['long', 'out'], ['valid', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
