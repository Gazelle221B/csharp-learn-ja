import type { ConceptDiagram } from '../reference/concept-diagram';

export const exhibitTicketDiagrams = {
  ticketPrices: {
    summary: '同じTicket型の変数でも、中に入る券に応じてPrice()が600円か300円を返し、それぞれの枚数で合計が決まります。',
    rows: [
      [{ id: 'normal', label: '最初の実行例', detail: '通常・2枚' }, { id: 'junior', label: '次の実行例', detail: '子ども・3枚' }],
      [{ id: 'ticket', label: 'Ticket 型の変数に入る券', detail: 'Ticket', code: true }, { id: 'juniorTicket', label: 'Ticket 型の変数に入る券', detail: 'JuniorTicket', code: true }],
      [{ id: 'normalPrice', label: 'Price() が返す単価', detail: '600円' }, { id: 'juniorPrice', label: 'Price() が返す単価', detail: '300円' }],
      [{ id: 'two', label: '600円の券が2枚', detail: '合計1200円', tone: 'success' }, { id: 'three', label: '300円の券が3枚', detail: '合計900円', tone: 'success' }],
    ],
    edges: [['normal', 'ticket'], ['junior', 'juniorTicket'], ['ticket', 'normalPrice'], ['juniorTicket', 'juniorPrice'], ['normalPrice', 'two'], ['juniorPrice', 'three']],
  },
  zero: {
    summary: '枚数の下端である0枚は有効で、子ども券の単価は300円でも、買う券が0枚なので合計0円と表示します。',
    rows: [
      [{ id: 'kind', label: '券の種類', detail: '子ども' }, { id: 'count', label: '認められる枚数の下端', detail: '0枚' }],
      [{ id: 'unit', label: '1枚の料金', detail: '300円' }, { id: 'none', label: '買う券の数', detail: '0枚' }],
      [{ id: 'total', label: '0枚分の料金', detail: '合計0円', tone: 'success' }],
    ],
    edges: [['kind', 'unit'], ['count', 'none'], ['unit', 'total'], ['none', 'total']],
  },
  unknown: {
    summary: '実行例の学生1枚は枚数が範囲内でも種類が通常・子どものどちらでもないため、合計を表示せず入力エラーになります。',
    rows: [
      [{ id: 'kind', label: '1行目の種類', detail: '学生' }, { id: 'count', label: '2行目の枚数', detail: '1' }],
      [{ id: 'unknown', label: '指定の2種類に含まれない', detail: '通常でも子どもでもない', tone: 'warning' }, { id: 'valid', label: '枚数は範囲内', detail: '1枚' }],
      [{ id: 'reject', label: '種類の決まりを満たさない', detail: '合計料金の表示へ進まない', tone: 'warning' }],
      [{ id: 'out', label: '出力はこの1行', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['kind', 'unknown'], ['count', 'valid'], ['unknown', 'reject'], ['valid', 'reject'], ['reject', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const lunchShelfDiagrams = {
  selected: {
    summary: '例1の2は整数で棚の範囲内に入り、棚の2番に対応する配列の1番目から焼きそばが選ばれます。',
    rows: [
      [{ id: 'input', label: '例1の入力', detail: '2' }],
      [{ id: 'number', label: '整数に変換できる', detail: '棚の2番' }],
      [{ id: 'range', label: '1～3の範囲内', detail: '品名を選べる' }],
      [{ id: 'place', label: '配列は0番目から', detail: '棚の2番 → 配列の1番目' }],
      [{ id: 'out', label: '選ばれた品名を1行で表示', detail: 'お弁当: 焼きそば', tone: 'success' }],
    ],
    edges: [['input', 'number'], ['number', 'range'], ['range', 'place'], ['place', 'out']],
  },
  outside: {
    summary: '例2の0は整数に変換できても棚の1～3の範囲外なので、配列の先頭を選ばず範囲の案内を表示します。',
    rows: [
      [{ id: 'input', label: '例2の入力', detail: '0' }],
      [{ id: 'number', label: '整数には変換できる', detail: '0' }],
      [{ id: 'range', label: '棚の1～3の範囲外', detail: '配列の0番目を選ばない', tone: 'warning' }],
      [{ id: 'out', label: '棚の範囲の案内を1行', detail: '1～3 を選んでください', tone: 'warning' }],
    ],
    edges: [['input', 'number'], ['number', 'range'], ['range', 'out']],
  },
  unreadable: {
    summary: '例3のにばんは整数に変換できず、棚の範囲確認や品名の選択へ進まず番号が読めませんの1行になります。',
    rows: [
      [{ id: 'input', label: '例3の入力', detail: 'にばん' }],
      [{ id: 'number', label: '整数に変換できない', detail: '変換失敗', tone: 'warning' }],
      [{ id: 'stop', label: '棚の番号を決められない', detail: '配列を読まない' }],
      [{ id: 'out', label: '変換失敗の案内を1行', detail: '番号が読めません', tone: 'warning' }],
    ],
    edges: [['input', 'number'], ['number', 'stop'], ['stop', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const stampCodeDiagrams = {
  accepted: {
    summary: '実行例のS-1735は、大文字Sと半角ハイフンと半角数字4文字のすべてがそろい、受付できますになります。',
    rows: [
      [{ id: 'input', label: '実行例の番号全体', detail: 'S-1735' }],
      [{ id: 'start', label: '先頭', detail: 'S' }, { id: 'dash', label: '区切り', detail: '-' }, { id: 'digits', label: '数字部分', detail: '1735' }],
      [{ id: 'capital', label: '大文字S', detail: '一致' }, { id: 'half', label: '半角の -', detail: '一致' }, { id: 'four', label: '半角数字4文字', detail: '一致' }],
      [{ id: 'whole', label: '番号全体が決まりどおり', detail: '余分な文字もない' }],
      [{ id: 'out', label: '受付の案内を1行', detail: '受付できます', tone: 'success' }],
    ],
    edges: [['input', 'start'], ['input', 'dash'], ['input', 'digits'], ['start', 'capital'], ['dash', 'half'], ['digits', 'four'], ['capital', 'whole'], ['half', 'whole'], ['four', 'whole'], ['whole', 'out']],
  },
  fullWidth: {
    summary: '実行例のS-１２３４は数字が4文字でも半角ではないため、Sとハイフンが合っていても確認の案内になります。',
    rows: [
      [{ id: 'input', label: '実行例の番号全体', detail: 'S-１２３４' }],
      [{ id: 'prefix', label: '先頭と区切り', detail: 'S-' }, { id: 'digits', label: '数字部分', detail: '１２３４' }],
      [{ id: 'match', label: 'ここは決まりどおり', detail: '大文字S・半角の -' }, { id: 'wrong', label: '4文字でも全角', detail: '半角数字ではない', tone: 'warning' }],
      [{ id: 'out', label: '1か所でも違えば確認', detail: '番号を確認してください', tone: 'warning' }],
    ],
    edges: [['input', 'prefix'], ['input', 'digits'], ['prefix', 'match'], ['digits', 'wrong'], ['match', 'out'], ['wrong', 'out']],
  },
  boundaries: {
    summary: '問題文の両端S-0000とS-9999は、どちらも半角数字4文字なので同じ受付の案内につながります。',
    rows: [
      [{ id: 'first', label: '問題文の範囲の始まり', detail: 'S-0000' }, { id: 'last', label: '問題文の範囲の終わり', detail: 'S-9999' }],
      [{ id: 'zero', label: '0も半角数字', detail: '0000 は4文字' }, { id: 'nine', label: '9も半角数字', detail: '9999 は4文字' }],
      [{ id: 'out', label: '両端も受け付ける', detail: '受付できます', tone: 'success' }],
    ],
    edges: [['first', 'zero'], ['last', 'nine'], ['zero', 'out'], ['nine', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const lockerTicketDiagrams = {
  padded: {
    summary: '実行例の7は有効な番号で、3桁の左側二つを0で補い、共通のL-と合わせてL-007になります。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '7' }],
      [{ id: 'valid', label: '1〜120の範囲内', detail: '札を作れる' }],
      [{ id: 'hundreds', label: '左の桁を補う', detail: '0' }, { id: 'tens', label: '左の桁を補う', detail: '0' }, { id: 'ones', label: '入力の数字', detail: '7' }],
      [{ id: 'out', label: 'L-の直後に3桁を続ける', detail: 'L-007', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'hundreds'], ['valid', 'tens'], ['valid', 'ones'], ['hundreds', 'out'], ['tens', 'out'], ['ones', 'out']],
  },
  maximum: {
    summary: '実行例の120は上限を含む有効な番号で、すでに3桁あるため0を増やさずL-120になります。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '120' }],
      [{ id: 'valid', label: '上限の120も範囲内', detail: '札を作れる' }],
      [{ id: 'digits', label: '入力の数字ですでに3桁', detail: '1 ｜ 2 ｜ 0' }],
      [{ id: 'out', label: '補う0なし・空白なし', detail: 'L-120', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'digits'], ['digits', 'out']],
  },
  rejected: {
    summary: '実行例の0は整数でも1以上の決まりを満たさず、3桁の札にはせず入力エラーの1行になります。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '0' }],
      [{ id: 'range', label: '1以上の決まりに合わない', detail: '1〜120の範囲外', tone: 'warning' }],
      [{ id: 'stop', label: '引換札を作れない', detail: 'L-と番号の表示へ進まない' }],
      [{ id: 'out', label: '出力はこの1行', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['input', 'range'], ['range', 'stop'], ['stop', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
