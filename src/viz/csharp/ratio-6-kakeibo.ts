import type { ConceptDiagram } from '../reference/concept-diagram';

export const kakeiboDiagrams = {
  inputPath: {
    summary: '入力欄から見出しと明細を受け取る場合も、保存済みの表を使う場合も、最後は選んだファイルを同じ処理で読み取ります。',
    rows: [
      [{ id: 'read', label: 'Console.ReadLine()', detail: '入力欄の先頭を読む' }],
      [
        { id: 'typed', label: '先頭の行あり', detail: 'category,amount', code: true },
        { id: 'empty', label: '入力なし', detail: 'null', code: true },
      ],
      [
        { id: 'collect', label: '残りも最後まで集める', detail: '明細を改行でつなぐ' },
        { id: 'default', label: '最初の名前を使う', detail: 'inputPath は ledger.csv' },
      ],
      [
        { id: 'input', label: '入力を別名で保存', detail: 'input.csv', tone: 'value' },
        { id: 'ledger', label: '保存済みの表を選ぶ', detail: 'ledger.csv', tone: 'value' },
      ],
      [{ id: 'exists', label: '選んだ表があるか調べる', detail: 'File.Exists(inputPath)' }],
      [{ id: 'file', label: 'あれば全行を読む', detail: 'File.ReadAllLines(inputPath)', tone: 'success' }],
    ],
    edges: [['read', 'typed'], ['read', 'empty'], ['typed', 'collect'], ['empty', 'default'], ['collect', 'input'], ['default', 'ledger'], ['input', 'exists'], ['ledger', 'exists'], ['exists', 'file']],
  },
  cents: {
    summary: '1.230 と 1.234 を100倍すると余りがそれぞれ0と0.4になり、小数第2位までで表せるかを見分けられます。',
    rows: [
      [{ id: 'a', label: '入力 1.230', detail: 'decimal の値にする' }, { id: 'b', label: '入力 1.234', detail: 'decimal の値にする' }],
      [{ id: 'a100', label: '100 倍', detail: '123.0' }, { id: 'b100', label: '100 倍', detail: '123.4' }],
      [{ id: 'a1', label: '1 で割った余り', detail: '0' }, { id: 'b1', label: '1 で割った余り', detail: '0.4' }],
      [{ id: 'pass', label: '受け付ける', detail: '1.23 と同じ値', tone: 'success' }, { id: 'fail', label: '除外する', detail: '小数第3位が残る', tone: 'warning' }],
    ],
    edges: [['a', 'a100'], ['b', 'b100'], ['a100', 'a1'], ['b100', 'b1'], ['a1', 'pass'], ['b1', 'fail']],
  },
  rowCount: {
    summary: '先頭の行を見出しとして確かめてから、全3行からその1行を引いて明細が2行だと求めます。',
    rows: [
      [{ id: 'load', label: 'ファイルを読み取る', detail: 'File.ReadAllLines(inputPath)' }],
      [
        { id: 'first', label: 'lines[0]', detail: 'category,amount', code: true },
        { id: 'second', label: 'lines[1]', detail: '食費,150' },
        { id: 'third', label: 'lines[2]', detail: '交通,220' },
      ],
      [{ id: 'header', label: '見出しが一致', detail: '行数の計算へ', tone: 'value' }],
      [{ id: 'size', label: 'lines.Length', detail: '全 3 行' }],
      [{ id: 'subtract', label: '見出し 1 行を引く', detail: '3 − 1 = 2' }],
      [{ id: 'display', label: '画面', detail: '明細: 2 行', tone: 'success' }],
    ],
    edges: [['load', 'first'], ['load', 'second'], ['load', 'third'], ['first', 'header'], ['header', 'size'], ['size', 'subtract'], ['subtract', 'display']],
  },
  stopBeforeCounting: {
    summary: 'ファイルがない場合は読む前に止まり、空の表や見出しが違う表では行数を出す前に止まります。',
    rows: [
      [{ id: 'choose', label: '読み取るファイルを選んだあと', detail: 'File.Exists(inputPath)' }],
      [
        { id: 'missing', label: '見つからない', detail: '家計簿がありません', tone: 'warning' },
        { id: 'present', label: '見つかった', detail: '表を読む' },
      ],
      [
        { id: 'empty', label: '表が空', detail: '先頭行がない' },
        { id: 'wrong', label: '見出しが違う', detail: '先頭行はある' },
        { id: 'right', label: '見出しが同じ', detail: '次へ進む' },
      ],
      [
        { id: 'warn', label: '表示して終了', detail: '見出しを確認してください', tone: 'warning' },
        { id: 'count', label: '明細数を表示', detail: '全行数 − 1', tone: 'success' },
      ],
    ],
    edges: [['choose', 'missing'], ['choose', 'present'], ['present', 'empty'], ['present', 'wrong'], ['present', 'right'], ['empty', 'warn'], ['wrong', 'warn'], ['right', 'count']],
  },
  validateRows: {
    summary: '4行とも2列に分かれますが、費目が空の行と金額が不明の行は別々の確認で除外され、120円と0円が残ります。',
    rows: [
      [{ id: 'split', label: '見出しの次から1行ずつ読む', detail: 'Split(",") → いずれも 2 列' }],
      [
        { id: 'empty', label: '空の費目', detail: ',80' },
        { id: 'present', label: '名前のある費目', detail: '食費 ／ 交通' },
      ],
      [
        { id: 'name', label: '名前の確認で止まる', detail: '除外 1 行', tone: 'warning' },
        { id: 'parse', label: 'TryParse で金額を読む', detail: '120 ／ 不明 ／ 0' },
      ],
      [
        { id: 'amount', label: '不明は数にできない', detail: '除外 1 行', tone: 'warning' },
        { id: 'range', label: '120 と 0 は範囲内', detail: '小数の約束も通る' },
      ],
      [{ id: 'valid', label: '一覧に残す', detail: 'Expense(食費, 120) ／ Expense(食費, 0)', tone: 'value' }],
      [{ id: 'counts', label: '表示する件数', detail: '明細: 2 行 ／ 除外: 2 行', tone: 'success' }],
    ],
    edges: [['split', 'empty'], ['split', 'present'], ['empty', 'name'], ['present', 'parse'], ['parse', 'amount'], ['parse', 'range'], ['range', 'valid'], ['valid', 'counts']],
  },
  columnGuard: {
    summary: '列数を最初に確かめると、列が足りない行で cells[1] を読もうとせず、次の行へ進めます。',
    rows: [
      [{ id: 'split', label: 'Split(",") の結果', detail: 'cells.Length を先に読む' }],
      [
        { id: 'bad', label: '列が足りない', detail: 'cells.Length != 2 は true' },
        { id: 'ok', label: 'ちょうど 2 列', detail: 'cells.Length != 2 は false' },
      ],
      [
        { id: 'skip', label: '|| の右へ進まない', detail: 'cells[1] を読まずに除外', tone: 'warning' },
        { id: 'name', label: 'cells[0] を読む', detail: '費目が空か調べる' },
      ],
      [
        { id: 'skip2', label: '費目が空', detail: 'cells[1] を読まずに除外', tone: 'warning' },
        { id: 'read', label: '費目がある', detail: 'cells[1] の金額を調べる', tone: 'value' },
      ],
    ],
    edges: [['split', 'bad'], ['split', 'ok'], ['bad', 'skip'], ['ok', 'name'], ['name', 'skip2'], ['name', 'read']],
  },
  zeroInsteadOfNegative: {
    summary: '例の最後の交通費を−1から0にすると、どちらも数にはできますが、範囲を通る0だけが明細に加わります。',
    rows: [
      [{ id: 'foods', label: '最初の2行は共通', detail: '食費 0.10 ／ 食費 0.20' }],
      [
        { id: 'original', label: '例の最後の行', detail: '交通,-1' },
        { id: 'changed', label: '入力を変えた最後の行', detail: '交通,0' },
      ],
      [
        { id: 'parse1', label: 'TryParse は成功', detail: 'amount = -1' },
        { id: 'parse2', label: 'TryParse は成功', detail: 'amount = 0' },
      ],
      [
        { id: 'rule1', label: '下限より小さい', detail: 'amount < 0 は true', tone: 'warning' },
        { id: 'rule2', label: '下限と同じ', detail: 'amount < 0 は false', tone: 'value' },
      ],
      [
        { id: 'skip', label: '除外数を 1 増やす', detail: '明細2行 ／ 除外1行', tone: 'warning' },
        { id: 'add', label: '明細を 1 件加える', detail: '明細3行 ／ 除外0行', tone: 'success' },
      ],
    ],
    edges: [['foods', 'original'], ['foods', 'changed'], ['original', 'parse1'], ['changed', 'parse2'], ['parse1', 'rule1'], ['parse2', 'rule2'], ['rule1', 'skip'], ['rule2', 'add']],
  },
  keepFractions: {
    summary: '0.10、0.20、120を decimal のまま足せば0.30円分が残り、先に int に直すとその金額を失います。',
    rows: [
      [{ id: 'values', label: '例の3件の金額', detail: '0.10 ／ 0.20 ／ 120', tone: 'value' }],
      [
        { id: 'keep', label: 'decimal のまま', detail: '0.10 + 0.20 + 120' },
        { id: 'cut', label: '先に int に直した場合', detail: '0 + 0 + 120' },
      ],
      [
        { id: 'fraction', label: '合計に小数が残る', detail: '120.30' },
        { id: 'integer', label: '合計から小数が消える', detail: '120' },
      ],
      [
        { id: 'f2', label: 'F2 で表示', detail: '合計: 120.30 円', tone: 'success' },
        { id: 'wrong', label: '表示に .00 を足しても', detail: '失った 0.30 は戻らない', tone: 'warning' },
      ],
    ],
    edges: [['values', 'keep'], ['values', 'cut'], ['keep', 'fraction'], ['cut', 'integer'], ['fraction', 'f2'], ['integer', 'wrong']],
  },
  total: {
    summary: '段階3の確認用コードでは負の交通費を一覧に入れず、食費の2件だけを合計して0.30円と表示します。',
    rows: [
      [{ id: 'check', label: '明細を確かめたあと', detail: '一覧と除外数が分かれる' }],
      [
        { id: 'valid', label: 'expenses に残る', detail: '食費 0.10 ／ 食費 0.20', tone: 'value' },
        { id: 'invalid', label: 'expenses には入らない', detail: '交通 -1', tone: 'warning' },
      ],
      [
        { id: 'sum', label: 'Amount を足す', detail: '0.10 + 0.20 = 0.30' },
        { id: 'skipped', label: 'skipped に数える', detail: '0 → 1' },
      ],
      [
        { id: 'formatted', label: '1 行目に小数2桁で表示', detail: '合計: 0.30 円', tone: 'success' },
        { id: 'output', label: '2 行目に表示', detail: '除外: 1 行', tone: 'success' },
      ],
    ],
    edges: [['check', 'valid'], ['check', 'invalid'], ['valid', 'sum'], ['invalid', 'skipped'], ['sum', 'formatted'], ['skipped', 'output']],
  },
  categoryOrder: {
    summary: '例の食費100円と50円は同じ Key に集まり、食費の行が先頭にあっても、表示では名前順で交通が先になります。',
    rows: [
      [
        { id: 'row1', label: '1 行目', detail: '食費 100' },
        { id: 'row2', label: '2 行目', detail: '交通 200' },
        { id: 'row3', label: '3 行目', detail: '食費 50' },
      ],
      [
        { id: 'food', label: 'Key は食費', detail: '100 ／ 50', tone: 'value' },
        { id: 'travel', label: 'Key は交通', detail: '200', tone: 'value' },
      ],
      [{ id: 'sort', label: 'OrderBy で Key を比べる', detail: '交通 → 食費' }],
      [
        { id: 'first', label: '先に交通を足す', detail: '200 = 200.00' },
        { id: 'second', label: '次に食費を足す', detail: '100 + 50 = 150.00' },
      ],
      [{ id: 'whole', label: '全体は一覧から足す', detail: '100 + 200 + 50 = 350.00', tone: 'success' }],
    ],
    edges: [['row1', 'food'], ['row2', 'travel'], ['row3', 'food'], ['food', 'sort'], ['travel', 'sort'], ['sort', 'first'], ['sort', 'second'], ['first', 'whole'], ['second', 'whole']],
  },
  zeroCategory: {
    summary: '段階4のチェックでは、0円の食費も100万円の交通費も確認を通り、それぞれの費目の行が表示されます。',
    rows: [
      [
        { id: 'food', label: '食費の明細', detail: '0' },
        { id: 'travel', label: '交通の明細', detail: '1000000' },
      ],
      [
        { id: 'lower', label: '受け付ける下限', detail: '0 以上なので通る', tone: 'value' },
        { id: 'upper', label: '受け付ける上限', detail: '1000000 以下なので通る', tone: 'value' },
      ],
      [
        { id: 'first', label: '交通を表示', detail: '交通: 1000000.00 円', tone: 'success' },
        { id: 'second', label: '次に食費を表示', detail: '食費: 0.00 円', tone: 'success' },
      ],
      [{ id: 'total', label: '全体の合計', detail: '0 + 1000000 = 1000000.00' }],
      [{ id: 'skipped', label: '除外数', detail: '除外: 0 行', tone: 'success' }],
    ],
    edges: [['food', 'lower'], ['travel', 'upper'], ['lower', 'second'], ['upper', 'first'], ['first', 'total'], ['second', 'total'], ['total', 'skipped']],
  },
  save: {
    summary: '例の交通200円と食費150円を、画面では円付きで表示し、保存先ではカンマで区切った2列に書き出します。',
    rows: [
      [{ id: 'groups', label: '名前順の費目別合計', detail: '交通 200.00 ／ 食費 150.00' }],
      [
        { id: 'display', label: '画面に書く', detail: '交通: 200.00 円\n食費: 150.00 円', tone: 'value' },
        { id: 'list', label: '保存用の一覧に加える', detail: '交通,200.00\n食費,150.00', tone: 'value' },
      ],
      [
        { id: 'total', label: '画面だけに加える', detail: '合計: 350.00 円\n除外: 0 行' },
        { id: 'header', label: '先頭の見出しからつなぐ', detail: 'category,total\n＋2行の明細' },
      ],
      [{ id: 'file', label: '改行を付けて書き込む', detail: 'summary.csv', tone: 'success' }],
      [{ id: 'finish', label: '保存後に画面へ', detail: 'summary.csv に保存しました', tone: 'success' }],
    ],
    edges: [['groups', 'display'], ['groups', 'list'], ['display', 'total'], ['list', 'header'], ['header', 'file'], ['file', 'finish']],
  },
  replaceResult: {
    summary: '集計が終わってから別のファイルに書くため、見出しの確認で止まった場合は保存済みの結果も入力も残ります。',
    rows: [
      [{ id: 'before', label: '前回の summary.csv がある', detail: '今回は ledger.csv を読む' }],
      [
        { id: 'pass', label: '見出しが正しい', detail: 'category,amount', code: true },
        { id: 'fail', label: '見出しが違う', detail: 'amount,category', code: true },
      ],
      [
        { id: 'report', label: '費目別の集計を作る', detail: '保存用の行を集める' },
        { id: 'stop', label: '見出しを確認してください', detail: '終了する', tone: 'warning' },
      ],
      [
        { id: 'write', label: '書き込みへ進む', detail: 'summary.csv → 今回の結果' },
        { id: 'leave', label: '書き込みに進まない', detail: 'summary.csv → 前の結果' },
      ],
      [{ id: 'source', label: 'どちらの場合も', detail: '読み込んだ ledger.csv はそのまま', tone: 'success' }],
    ],
    edges: [['before', 'pass'], ['before', 'fail'], ['pass', 'report'], ['fail', 'stop'], ['report', 'write'], ['stop', 'leave'], ['write', 'source'], ['leave', 'source']],
  },
  headerOnly: {
    summary: '見出ししかない入力でも確認を通り、費目別の行を作らずに、画面には0円、保存先には見出し1行を書きます。',
    rows: [
      [{ id: 'input', label: '入力ファイルの全内容', detail: 'category,amount', code: true }],
      [{ id: 'valid', label: '見出しを通過', detail: '明細 0 行 ／ 除外 0 行' }],
      [{ id: 'groups', label: '費目のまとまり', detail: '0 件なので繰り返しは 0 回' }],
      [
        { id: 'display', label: '画面', detail: '合計: 0.00 円\n除外: 0 行', tone: 'success' },
        { id: 'file', label: 'summary.csv', detail: 'category,total\n＋行末の改行', tone: 'success' },
      ],
    ],
    edges: [['input', 'valid'], ['valid', 'groups'], ['groups', 'display'], ['groups', 'file']],
  },
} satisfies Record<string, ConceptDiagram>;
