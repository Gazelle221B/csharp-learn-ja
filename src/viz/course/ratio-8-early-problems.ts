import type { ConceptDiagram } from '../reference/concept-diagram';

export const bathhouseDiagrams = {
  places: {
    summary: '125秒は60秒二つと5秒、59秒は60秒に満たない59秒に分かれ、それぞれ2分5秒と0分59秒になります。',
    rows: [
      [{ id: 'dressing', label: '脱衣所', detail: '125秒' }, { id: 'washing', label: '洗い場', detail: '59秒' }],
      [{ id: 'dressingParts', label: '60秒のまとまりと残り', detail: '60秒 ＋ 60秒 ＋ 5秒' }, { id: 'washingParts', label: '60秒のまとまりなし', detail: '残り59秒' }],
      [{ id: 'dressingTime', label: '2分と5秒', detail: '秒は1桁のまま' }, { id: 'washingTime', label: '0分と59秒', detail: '0分も残す' }],
      [{ id: 'dressingOut', label: '1行目', detail: '脱衣所: 2分5秒', tone: 'success' }, { id: 'washingOut', label: '2行目', detail: '洗い場: 0分59秒', tone: 'success' }],
    ],
    edges: [['dressing', 'dressingParts'], ['washing', 'washingParts'], ['dressingParts', 'dressingTime'], ['washingParts', 'washingTime'], ['dressingTime', 'dressingOut'], ['washingTime', 'washingOut']],
  },
  total: {
    summary: '脱衣所125秒と洗い場59秒が合計184秒に集まり、60秒三つと残り4秒に分かれて合計の行が3分4秒になります。',
    rows: [
      [{ id: 'first', label: '脱衣所', detail: '125秒' }, { id: 'second', label: '洗い場', detail: '59秒' }],
      [{ id: 'total', label: '二つの秒数の合計', detail: '184秒' }],
      [{ id: 'minutes', label: '60秒のまとまり', detail: '60秒 ＋ 60秒 ＋ 60秒' }, { id: 'seconds', label: '残り', detail: '4秒' }],
      [{ id: 'out', label: '3行目', detail: '合計: 3分4秒', tone: 'success' }],
    ],
    edges: [['first', 'total'], ['second', 'total'], ['total', 'minutes'], ['total', 'seconds'], ['minutes', 'out'], ['seconds', 'out']],
  },
  zero: {
    summary: '0秒は0分0秒、60秒は1分0秒となり、合計60秒でも0秒を省かずに3行を表示します。',
    rows: [
      [{ id: 'zero', label: '脱衣所', detail: '0秒' }, { id: 'sixty', label: '洗い場', detail: '60秒' }],
      [{ id: 'zeroParts', label: 'まとまりも残りもなし', detail: '0分・0秒' }, { id: 'sixtyParts', label: '60秒が一つ・残りなし', detail: '1分・0秒' }],
      [{ id: 'zeroOut', label: '1行目', detail: '脱衣所: 0分0秒', tone: 'success' }, { id: 'sixtyOut', label: '2行目', detail: '洗い場: 1分0秒', tone: 'success' }],
      [{ id: 'sum', label: '合計も60秒', detail: '0秒 ＋ 60秒' }],
      [{ id: 'sumOut', label: '3行目', detail: '合計: 1分0秒', tone: 'success' }],
    ],
    edges: [['zero', 'zeroParts'], ['sixty', 'sixtyParts'], ['zeroParts', 'zeroOut'], ['sixtyParts', 'sixtyOut'], ['zeroOut', 'sum'], ['sixtyOut', 'sum'], ['sum', 'sumOut']],
  },
} satisfies Record<string, ConceptDiagram>;

export const lostBoardDiagrams = {
  names: {
    summary: '赤い傘の次に届いた青い帽子は前後の空白を除いて登録され、件数の後には青い帽子、赤い傘の順で表示されます。',
    rows: [
      [{ id: 'first', label: '先に届く', detail: '赤い傘' }, { id: 'second', label: '後に届く', detail: '  青い帽子  ' }],
      [{ id: 'firstTrim', label: '前後の空白を除いた名前', detail: '赤い傘' }, { id: 'secondTrim', label: '前後の空白を除いた名前', detail: '青い帽子' }],
      [{ id: 'older', label: '先の登録', detail: '赤い傘' }, { id: 'newer', label: '後の登録', detail: '青い帽子' }],
      [{ id: 'stop', label: '次の入力', detail: 'おわり → 登録を終える' }],
      [{ id: 'count', label: '出力の先頭', detail: '件数: 2' }],
      [{ id: 'newOut', label: '最後に届いた名前', detail: '青い帽子', tone: 'success' }],
      [{ id: 'oldOut', label: 'その前に届いた名前', detail: '赤い傘', tone: 'success' }],
    ],
    edges: [['first', 'firstTrim'], ['second', 'secondTrim'], ['firstTrim', 'older'], ['secondTrim', 'newer'], ['older', 'stop'], ['newer', 'stop'], ['stop', 'count'], ['count', 'newOut'], ['newOut', 'oldOut']],
  },
  none: {
    summary: '最初の入力がおわりなら名前は一つも登録されず、件数: 0の1行で出力が終わります。',
    rows: [
      [{ id: 'input', label: '最初の入力', detail: 'おわり' }],
      [{ id: 'stop', label: '終了の言葉', detail: '名前として登録しない' }],
      [{ id: 'empty', label: '登録された落とし物', detail: '0件' }],
      [{ id: 'output', label: '出力はこの1行だけ', detail: '件数: 0', tone: 'success' }],
    ],
    edges: [['input', 'stop'], ['stop', 'empty'], ['empty', 'output']],
  },
  exhausted: {
    summary: '手袋の1行だけなら手袋を登録した後に入力が尽きて終了し、件数: 1と手袋の2行を表示します。',
    rows: [
      [{ id: 'input', label: '用意された1行', detail: '手袋' }],
      [{ id: 'registered', label: '登録された名前', detail: '手袋' }],
      [{ id: 'end', label: '次の入力行がない', detail: '登録を終える' }],
      [{ id: 'count', label: '出力の1行目', detail: '件数: 1' }],
      [{ id: 'name', label: '出力の2行目', detail: '手袋', tone: 'success' }],
    ],
    edges: [['input', 'registered'], ['registered', 'end'], ['end', 'count'], ['count', 'name']],
  },
} satisfies Record<string, ConceptDiagram>;

export const festivalDiagrams = {
  accepted: {
    summary: '例1の4は入力があり整数に変換でき、1～8人の範囲に入るので予約: 4 人へ進んで受付を終えます。',
    rows: [
      [{ id: 'prompt', label: '読む直前の案内', detail: '人数を入力してください' }],
      [{ id: 'input', label: '例1の入力', detail: '4' }],
      [{ id: 'integer', label: '入力がある・整数に変換できる', detail: '4人' }],
      [{ id: 'range', label: '1～8人の範囲内', detail: '正しい人数' }],
      [{ id: 'output', label: '表示して終了', detail: '予約: 4 人', tone: 'success' }],
    ],
    edges: [['prompt', 'input'], ['input', 'integer'], ['integer', 'range'], ['range', 'output']],
  },
  retry: {
    summary: '例2はふたりが変換できず、9は範囲外なのでそれぞれ聞き直し、最後の2で予約が成立します。',
    rows: [
      [{ id: 'prompt1', label: '1回目の案内', detail: '人数を入力してください' }],
      [{ id: 'input1', label: 'ふたり', detail: '整数に変換できない' }],
      [{ id: 'error1', label: '聞き直す', detail: '整数で入力してください', tone: 'warning' }],
      [{ id: 'prompt2', label: '2回目の案内', detail: '人数を入力してください' }],
      [{ id: 'input2', label: '9', detail: '整数だが1～8人の外' }],
      [{ id: 'error2', label: '聞き直す', detail: '1～8 人で申し込んでください', tone: 'warning' }],
      [{ id: 'prompt3', label: '3回目の案内', detail: '人数を入力してください' }],
      [{ id: 'input3', label: '2', detail: '整数で1～8人の範囲内' }],
      [{ id: 'accepted', label: '表示して終了', detail: '予約: 2 人', tone: 'success' }],
    ],
    edges: [['prompt1', 'input1'], ['input1', 'error1'], ['error1', 'prompt2'], ['prompt2', 'input2'], ['input2', 'error2'], ['error2', 'prompt3'], ['prompt3', 'input3'], ['input3', 'accepted']],
  },
  exhausted: {
    summary: '例3の0は人数の範囲外なので聞き直しますが、次の行がなくnullになると受付を終了します。',
    rows: [
      [{ id: 'prompt1', label: '1回目の案内', detail: '人数を入力してください' }],
      [{ id: 'input', label: '入力は0の1行', detail: '整数だが1～8人の外' }],
      [{ id: 'retry', label: '聞き直す', detail: '1～8 人で申し込んでください', tone: 'warning' }],
      [{ id: 'prompt2', label: '2回目の案内', detail: '人数を入力してください' }],
      [{ id: 'end', label: '次の入力行がない', detail: 'null' }],
      [{ id: 'output', label: '表示して終了', detail: '受付を終了します', tone: 'success' }],
    ],
    edges: [['prompt1', 'input'], ['input', 'retry'], ['retry', 'prompt2'], ['prompt2', 'end'], ['end', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;
