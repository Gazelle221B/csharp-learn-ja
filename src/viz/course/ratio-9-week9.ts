import type { ConceptDiagram } from '../reference/concept-diagram';

export const week9LectureDiagrams = {
  select: {
    summary: '3品から残数が正の紙芝居と折り紙セットが残り、その名前だけが names に入り、元の kits は3品のままです。',
    rows: [
      [{ id: 'paper', label: '紙芝居', detail: '残数 2' }, { id: 'ring', label: '輪投げ', detail: '残数 0' }, { id: 'origami', label: '折り紙セット', detail: '残数 3' }],
      [{ id: 'yesPaper', label: 'Count > 0', detail: 'true ○', tone: 'success' }, { id: 'noRing', label: 'Count > 0', detail: 'false ×', tone: 'danger' }, { id: 'yesOrigami', label: 'Count > 0', detail: 'true ○', tone: 'success' }],
      [{ id: 'selected', label: 'Where で残る品', detail: '紙芝居 2 ／ 折り紙セット 3' }],
      [{ id: 'names', label: 'Select → ToArray', detail: 'names = 紙芝居 ／ 折り紙セット', tone: 'value' }],
      [{ id: 'original', label: '元の kits', detail: '紙芝居・輪投げ・折り紙セットの3品' }],
    ],
    edges: [['paper', 'yesPaper'], ['ring', 'noRing'], ['origami', 'yesOrigami'], ['yesPaper', 'selected'], ['yesOrigami', 'selected'], ['selected', 'names']],
  },
  lambda: {
    summary: '同じ紙芝居を受け取っても、Where へ渡す式は残すかどうかの true を返し、Select へ渡す式は名前の紙芝居を返します。',
    rows: [
      [{ id: 'input', label: '受け取る kit', detail: '紙芝居 ／ Count = 2' }],
      [{ id: 'where', label: 'Where に渡す式', detail: 'kit => kit.Count > 0', code: true }, { id: 'select', label: 'Select に渡す式', detail: 'kit => kit.Name', code: true }],
      [{ id: 'bool', label: '返す値', detail: 'true', tone: 'value' }, { id: 'name', label: '返す値', detail: '紙芝居', tone: 'value' }],
      [{ id: 'keep', label: '品を残すかの答え', detail: '紙芝居を残す ○', tone: 'success' }, { id: 'replace', label: '品から取り出す値', detail: '名前の文字列へ', tone: 'success' }],
    ],
    edges: [['input', 'where'], ['input', 'select'], ['where', 'bool'], ['select', 'name'], ['bool', 'keep'], ['name', 'replace']],
  },
  order: {
    summary: '在庫のある3品を残数の大きい順に並べ、同じ2個の紙芝居とけん玉は登録順を保ち、先頭2品が display に入ります。',
    rows: [
      [{ id: 'original', label: 'kits の登録順', detail: '紙芝居 2 → 輪投げ 0 → 折り紙セット 3 → けん玉 2' }],
      [{ id: 'filter', label: 'Where の後', detail: '紙芝居 2 → 折り紙セット 3 → けん玉 2' }],
      [{ id: 'first', label: '残数がいちばん多い', detail: '折り紙セット 3' }, { id: 'second', label: '残数2・先に登録', detail: '紙芝居 2' }, { id: 'third', label: '残数2・後に登録', detail: 'けん玉 2' }],
      [{ id: 'takeFirst', label: 'Take(2) の1品目', detail: '折り紙セット', tone: 'success' }, { id: 'takeSecond', label: 'Take(2) の2品目', detail: '紙芝居', tone: 'success' }, { id: 'outside', label: '先頭2品の外', detail: 'けん玉' }],
      [{ id: 'display', label: 'display に保存', detail: '折り紙セット 3 ／ 紙芝居 2', tone: 'value' }],
    ],
    edges: [['original', 'filter'], ['filter', 'first'], ['filter', 'second'], ['filter', 'third'], ['first', 'takeFirst'], ['second', 'takeSecond'], ['third', 'outside'], ['takeFirst', 'display'], ['takeSecond', 'display']],
  },
  totals: {
    summary: '集計元を kits にすると4品の残数を合計した7個と在庫のある3種類になり、display の2品だけを合計すると5個になります。',
    rows: [
      [{ id: 'all', label: '元の kits', detail: '紙芝居 2 ／ 輪投げ 0\n折り紙セット 3 ／ けん玉 2' }, { id: 'display', label: '掲示用 display', detail: '折り紙セット 3 ／ 紙芝居 2' }],
      [{ id: 'sumAll', label: '全品の残数', detail: '2 + 0 + 3 + 2' }, { id: 'kinds', label: 'Count > 0 の品', detail: '紙芝居・折り紙セット・けん玉' }, { id: 'sumDisplay', label: '掲示した品の残数', detail: '3 + 2' }],
      [{ id: 'seven', label: 'Sum の結果', detail: '7個', tone: 'value' }, { id: 'three', label: 'Count の結果', detail: '3種類', tone: 'value' }, { id: 'five', label: 'display の合計', detail: '5個', tone: 'value' }],
      [{ id: 'output', label: '例が表示する全体の在庫', detail: '在庫合計: 7個 ／ 在庫のある品: 3種類', tone: 'success' }],
    ],
    edges: [['all', 'sumAll'], ['all', 'kinds'], ['display', 'sumDisplay'], ['sumAll', 'seven'], ['kinds', 'three'], ['sumDisplay', 'five'], ['seven', 'output'], ['three', 'output']],
  },
  snapshot: {
    summary: 'counts に4を足す前に保存した saved は2と3のままで、後から planned を取り出すと追加後の2と3と4になります。',
    rows: [
      [{ id: 'start', label: '最初の counts', detail: '2 ／ 0 ／ 3' }],
      [{ id: 'plan', label: 'planned', detail: '正の数を取り出す手順' }, { id: 'save', label: 'saved = planned.ToArray()', detail: 'この時点で取り出す → 2 ／ 3', code: true }],
      [{ id: 'add', label: 'counts.Add(4) の後', detail: '2 ／ 0 ／ 3 ／ 4' }, { id: 'saved', label: 'saved の中身', detail: '2 ／ 3', tone: 'value' }],
      [{ id: 'later', label: 'planned から取り出す', detail: '2 ／ 3 ／ 4', tone: 'value' }, { id: 'earlier', label: 'saved から取り出す', detail: '2 ／ 3', tone: 'value' }],
      [{ id: 'laterOutput', label: '出力の1行目', detail: '後で取り出す: 2, 3, 4' }, { id: 'earlierOutput', label: '出力の2行目', detail: '先に保存する: 2, 3' }],
    ],
    edges: [['start', 'plan'], ['start', 'save'], ['plan', 'add'], ['save', 'saved'], ['add', 'later'], ['saved', 'earlier'], ['later', 'laterOutput'], ['earlier', 'earlierOutput']],
  },
  states: {
    summary: '各品の State が switch 式の対応する名前に結び付き、品名とその状態に合う日本語の案内が1組で表示されます。',
    rows: [
      [{ id: 'paper', label: '紙芝居', detail: 'State = Shelf' }, { id: 'ring', label: '輪投げ', detail: 'State = Loaned' }, { id: 'ball', label: 'けん玉', detail: 'State = Repair' }],
      [{ id: 'shelf', label: 'Shelf に一致', detail: '棚にある' }, { id: 'loaned', label: 'Loaned に一致', detail: '貸出中' }, { id: 'repair', label: 'Repair に一致', detail: '点検中' }],
      [{ id: 'can', label: 'label に入る', detail: '貸出できます', tone: 'success' }, { id: 'loan', label: 'label に入る', detail: '貸出中です' }, { id: 'check', label: 'label に入る', detail: '点検中です' }],
      [{ id: 'outPaper', label: '1行目', detail: '紙芝居: 貸出できます' }, { id: 'outRing', label: '2行目', detail: '輪投げ: 貸出中です' }, { id: 'outBall', label: '3行目', detail: 'けん玉: 点検中です' }],
    ],
    edges: [['paper', 'shelf'], ['ring', 'loaned'], ['ball', 'repair'], ['shelf', 'can'], ['loaned', 'loan'], ['repair', 'check'], ['can', 'outPaper'], ['loan', 'outRing'], ['check', 'outBall']],
  },
  patterns: {
    summary: '輪投げの0は最初の条件で返却待ち、紙芝居の2は次の範囲で残りわずか、折り紙セットの3は最後の案内に進みます。',
    rows: [
      [{ id: 'ring', label: '輪投げ', detail: 'Count = 0' }, { id: 'paper', label: '紙芝居', detail: 'Count = 2' }, { id: 'origami', label: '折り紙セット', detail: 'Count = 3' }],
      [{ id: 'zeroYes', label: 'Count が0', detail: '一致 ○', tone: 'success' }, { id: 'zeroNo2', label: 'Count が0', detail: '不一致 ×' }, { id: 'zeroNo3', label: 'Count が0', detail: '不一致 ×' }],
      [{ id: 'wait', label: '最初の条件で決定', detail: '返却待ち' }, { id: 'rangeYes', label: '1以上2以下', detail: '一致 ○', tone: 'success' }, { id: 'rangeNo', label: '1以上2以下', detail: '不一致 ×' }],
      [{ id: 'few', label: '次の条件で決定', detail: '紙芝居: 残りわずか' }, { id: 'other', label: '最後の _ で決定', detail: '折り紙セット: 在庫あり' }],
    ],
    edges: [['ring', 'zeroYes'], ['paper', 'zeroNo2'], ['origami', 'zeroNo3'], ['zeroYes', 'wait'], ['zeroNo2', 'rangeYes'], ['zeroNo3', 'rangeNo'], ['rangeYes', 'few'], ['rangeNo', 'other']],
  },
  boundaries: {
    summary: '本文で試す境目の0、1、2、3は、0だけの条件、1以上2以下の条件、残りの条件という3つの区切りに分かれます。',
    rows: [
      [{ id: 'zero', label: '0', detail: '残数なし' }, { id: 'one', label: '1', detail: '範囲の下端' }, { id: 'two', label: '2', detail: '範囲の上端' }, { id: 'three', label: '3', detail: '上端の次' }],
      [{ id: 'single', label: 'Count: 0', detail: '0だけ' }, { id: 'range', label: 'Count: >= 1 and <= 2', detail: '1と2を含む', code: true }, { id: 'rest', label: '_', detail: '先の条件に合わない' }],
      [{ id: 'wait', label: '返却待ち' }, { id: 'few', label: '残りわずか' }, { id: 'available', label: '在庫あり' }],
    ],
    edges: [['zero', 'single'], ['one', 'range'], ['two', 'range'], ['three', 'rest'], ['single', 'wait'], ['range', 'few'], ['rest', 'available']],
  },
  await: {
    summary: '読み込み開始の表示から ReadKitsAsync の待ち時間と配列の返却を通り、完了の表示後に在庫のある2品の名前が順に表示されます。',
    rows: [
      [{ id: 'start', label: '最初の表示', detail: '一覧を読み込みます' }],
      [{ id: 'call', label: '呼び出す側', detail: 'await ReadKitsAsync()' }, { id: 'read', label: 'ReadKitsAsync の中', detail: 'await Task.Delay(10)' }],
      [{ id: 'waiting', label: '配列が届くのを待つ' }, { id: 'returned', label: '待ち終えて return', detail: '紙芝居 2 ／ 輪投げ 0 ／ 折り紙セット 3' }],
      [{ id: 'kits', label: '呼び出す側の kits に届く', detail: '3品の配列', tone: 'value' }],
      [{ id: 'done', label: '待った後の表示', detail: '読み込みが終わりました' }],
      [{ id: 'first', label: '在庫のある品・先の行', detail: '紙芝居' }, { id: 'second', label: '在庫のある品・次の行', detail: '折り紙セット' }],
    ],
    edges: [['start', 'call'], ['start', 'read'], ['call', 'waiting'], ['read', 'returned'], ['waiting', 'kits'], ['returned', 'kits'], ['kits', 'done'], ['done', 'first'], ['done', 'second']],
  },
} satisfies Record<string, ConceptDiagram>;
