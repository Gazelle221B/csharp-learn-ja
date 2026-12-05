import type { ConceptDiagram } from '../reference/concept-diagram';

export const rooftopEntryDiagrams = {
  accepted: {
    summary: '14時は入場時間に含まれ、予約もあるので「屋上へどうぞ」と表示します。',
    rows: [
      [{ id: 'hour', label: '時刻', detail: '14時' }, { id: 'reservation', label: '予約', detail: 'あり' }],
      [{ id: 'validHour', label: '0〜23時の範囲内' }, { id: 'validReservation', label: '受け付ける言葉' }],
      [{ id: 'time', label: '14時以上17時未満', detail: '14時を含む' }, { id: 'reserved', label: '予約がある' }],
      [{ id: 'admitted', label: '入場の条件がそろう', detail: '屋上へどうぞ', tone: 'success' }],
    ],
    edges: [['hour', 'validHour'], ['reservation', 'validReservation'], ['validHour', 'time'], ['validReservation', 'reserved'], ['time', 'admitted'], ['reserved', 'admitted']],
  },
  closed: {
    summary: '17時と予約ありは正しい入力ですが、17時は入場時間に含まれないので「受付できません」と表示します。',
    rows: [
      [{ id: 'hour', label: '時刻', detail: '17時' }, { id: 'reservation', label: '予約', detail: 'あり' }],
      [{ id: 'validHour', label: '0〜23時の範囲内' }, { id: 'validReservation', label: '受け付ける言葉' }],
      [{ id: 'time', label: '17時未満に当てはまらない', detail: '入場時間の外', tone: 'warning' }, { id: 'reserved', label: '予約がある' }],
      [{ id: 'denied', label: '時間の条件を満たさない', detail: '受付できません', tone: 'warning' }],
    ],
    edges: [['hour', 'validHour'], ['reservation', 'validReservation'], ['validHour', 'time'], ['validReservation', 'reserved'], ['time', 'denied'], ['reserved', 'denied']],
  },
  invalid: {
    summary: '15時は入場時間内でも、予約が「未定」なので「入力を確認」と表示します。',
    rows: [
      [{ id: 'hour', label: '時刻', detail: '15時' }, { id: 'reservation', label: '予約', detail: '未定' }],
      [{ id: 'validHour', label: '0〜23時の範囲内' }, { id: 'invalidReservation', label: 'あり・なしのどちらでもない', tone: 'warning' }],
      [{ id: 'invalid', label: '入力の決まりに当てはまらない', detail: '時間内でも入場の案内は出ない', tone: 'warning' }],
      [{ id: 'output', label: '表示する1行', detail: '入力を確認', tone: 'warning' }],
    ],
    edges: [['hour', 'validHour'], ['reservation', 'invalidReservation'], ['validHour', 'invalid'], ['invalidReservation', 'invalid'], ['invalid', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;

export const bookCoverDiagrams = {
  blue: {
    summary: '入力の「青」には前後の空白がなく、青の決まりに沿って「空の席」と表示します。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '青' }],
      [{ id: 'trimmed', label: '前後の空白を除いた色', detail: '青のまま' }],
      [{ id: 'choice', label: '青の決まりに当てはまる', detail: '空の席を選ぶ' }],
      [{ id: 'output', label: '表示する1行', detail: '空の席', tone: 'success' }],
    ],
    edges: [['input', 'trimmed'], ['trimmed', 'choice'], ['choice', 'output']],
  },
  green: {
    summary: '緑の前後に付いた空白は席を選ぶときには残らず、緑に対応する森の席になります。',
    rows: [
      [{ id: 'before', label: '前の空白', detail: '2個' }, { id: 'color', label: '色', detail: '緑' }, { id: 'after', label: '後ろの空白', detail: '2個' }],
      [{ id: 'trimmed', label: '前後の空白を除いた色', detail: '緑だけが残る' }],
      [{ id: 'choice', label: '緑の決まりに当てはまる', detail: '森の席を選ぶ' }],
      [{ id: 'output', label: '表示する1行', detail: '森の席', tone: 'success' }],
    ],
    edges: [['before', 'trimmed'], ['color', 'trimmed'], ['after', 'trimmed'], ['trimmed', 'choice'], ['choice', 'output']],
  },
  other: {
    summary: '赤は青・緑・黄のどれにも当てはまらないので「受付で相談」と表示します。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '赤' }],
      [{ id: 'trimmed', label: '前後の空白を除いた色', detail: '赤のまま' }],
      [{ id: 'choice', label: '青・緑・黄のどれでもない', detail: 'それ以外の決まりへ' }],
      [{ id: 'output', label: '表示する1行', detail: '受付で相談', tone: 'warning' }],
    ],
    edges: [['input', 'trimmed'], ['trimmed', 'choice'], ['choice', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;

export const plantSignDiagrams = {
  dry: {
    summary: '29は測定できる範囲内で30未満の最後の整数なので「水をあげましょう」と表示します。',
    rows: [
      [{ id: 'input', label: 'しめり具合', detail: '29' }],
      [{ id: 'valid', label: '正しい測定の範囲', detail: '0〜100に入る' }],
      [{ id: 'zone', label: '30未満の区間', detail: '29はこの区間の最後の整数' }],
      [{ id: 'output', label: '表示する1行', detail: '水をあげましょう', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'zone'], ['zone', 'output']],
  },
  wet: {
    summary: '70は正しい測定範囲にあり、30以上70未満の区間には入らず70以上の案内が選ばれます。',
    rows: [
      [{ id: 'input', label: 'しめり具合', detail: '70' }],
      [{ id: 'valid', label: '正しい測定の範囲', detail: '0〜100に入る' }],
      [{ id: 'excluded', label: '30以上70未満', detail: '70は含まれない' }, { id: 'included', label: '70以上', detail: '70を含む', tone: 'success' }],
      [{ id: 'output', label: '70以上の案内', detail: '水やりはお休み', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'excluded'], ['valid', 'included'], ['included', 'output']],
  },
  invalid: {
    summary: '101は70以上でも測定範囲の上端100を超えるため「測定し直してください」と表示します。',
    rows: [
      [{ id: 'input', label: 'しめり具合', detail: '101' }],
      [{ id: 'outside', label: '正しい範囲の上端', detail: '100を超える', tone: 'warning' }],
      [{ id: 'invalid', label: '正しい測定として扱えない', detail: '水やりの3区分の外', tone: 'warning' }],
      [{ id: 'output', label: '表示する1行', detail: '測定し直してください', tone: 'warning' }],
    ],
    edges: [['input', 'outside'], ['outside', 'invalid'], ['invalid', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;

export const craftFeeDiagrams = {
  discount: {
    summary: '紙・5回・無料券なしは正しい入力で、5回以上の200円引きに当てはまり500円から300円になります。',
    rows: [
      [{ id: 'course', label: 'コース', detail: '紙' }, { id: 'visits', label: '参加回数', detail: '5回' }, { id: 'pass', label: '無料券', detail: 'なし' }],
      [{ id: 'valid', label: '3行とも入力の決まりに合う' }],
      [{ id: 'base', label: '紙の基本料金', detail: '500円' }, { id: 'discount', label: '券なし・5回以上', detail: '200円引き' }],
      [{ id: 'fee', label: 'この入力の参加費', detail: '500円 − 200円 ＝ 300円' }],
      [{ id: 'output', label: '表示する1行', detail: '参加費 300 円', tone: 'success' }],
    ],
    edges: [['course', 'valid'], ['visits', 'valid'], ['pass', 'valid'], ['valid', 'base'], ['valid', 'discount'], ['base', 'fee'], ['discount', 'fee'], ['fee', 'output']],
  },
  free: {
    summary: '布・8回・無料券ありは正しい入力で、参加回数に関係なく無料券の決まりによって0円になります。',
    rows: [
      [{ id: 'course', label: 'コース', detail: '布' }, { id: 'visits', label: '参加回数', detail: '8回' }, { id: 'pass', label: '無料券', detail: 'あり' }],
      [{ id: 'valid', label: '3行とも入力の決まりに合う' }],
      [{ id: 'free', label: '無料券ありの決まり', detail: '回数に関係なく0円' }],
      [{ id: 'output', label: '表示する1行', detail: '参加費 0 円', tone: 'success' }],
    ],
    edges: [['course', 'valid'], ['visits', 'valid'], ['pass', 'valid'], ['valid', 'free'], ['free', 'output']],
  },
  invalid: {
    summary: '木は指定のコースに含まれないので、無料券があっても「入力を確認」と表示します。',
    rows: [
      [{ id: 'course', label: 'コース', detail: '木' }, { id: 'visits', label: '参加回数', detail: '0回' }, { id: 'pass', label: '無料券', detail: 'あり' }],
      [{ id: 'invalid', label: '紙でも布でもない', detail: '指定外', tone: 'warning' }, { id: 'validVisits', label: '負の回数ではない' }, { id: 'validPass', label: '受け付ける言葉' }],
      [{ id: 'noFee', label: '入力の決まりに合わない', detail: '無料券があっても料金の案内なし', tone: 'warning' }],
      [{ id: 'output', label: '表示する1行', detail: '入力を確認', tone: 'warning' }],
    ],
    edges: [['course', 'invalid'], ['visits', 'validVisits'], ['pass', 'validPass'], ['invalid', 'noFee'], ['validVisits', 'noFee'], ['validPass', 'noFee'], ['noFee', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;

export const stampTrailDiagrams = {
  three: {
    summary: '3件は1〜20件の範囲内なので、出発する番号1から最後の番号3までの案内が順に3行並びます。',
    rows: [
      [{ id: 'input', label: '実行例の件数', detail: '3件' }],
      [{ id: 'valid', label: '1〜20件の範囲内', detail: '番号の案内がある' }],
      [{ id: 'first', label: '最初の番号 1', detail: '第1チェックポイント', tone: 'success' }],
      [{ id: 'second', label: '次の番号 2', detail: '第2チェックポイント', tone: 'success' }],
      [{ id: 'last', label: '件数と同じ最後の番号 3', detail: '第3チェックポイント', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'first'], ['first', 'second'], ['second', 'last']],
  },
  zero: {
    summary: '0件には番号を付けるチェックポイントがなく、番号の行に代わって出発前の1行だけが出ます。',
    rows: [
      [{ id: 'input', label: '実行例の件数', detail: '0件' }],
      [{ id: 'none', label: 'チェックポイントがない' }],
      [{ id: 'noNumbers', label: '番号の案内は0行', detail: '0件専用の案内へ' }],
      [{ id: 'output', label: '表示する1行', detail: '出発前', tone: 'success' }],
    ],
    edges: [['input', 'none'], ['none', 'noNumbers'], ['noNumbers', 'output']],
  },
  invalid: {
    summary: '-1件は受け付ける範囲の外なので「件数が範囲外です」の1行で終わります。',
    rows: [
      [{ id: 'input', label: '実行例の件数', detail: '-1' }],
      [{ id: 'negative', label: '0より小さい', detail: '負の件数', tone: 'warning' }],
      [{ id: 'outside', label: '0件・1〜20件の外', detail: '番号の案内はない', tone: 'warning' }],
      [{ id: 'output', label: '表示する1行', detail: '件数が範囲外です', tone: 'warning' }],
    ],
    edges: [['input', 'negative'], ['negative', 'outside'], ['outside', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;

export const returnCartDiagrams = {
  shelves: {
    summary: '棚数3の後の3・0・5冊は別々の棚に対応し、3棚の本は合計8冊、0冊の棚は一つになります。',
    rows: [
      [{ id: 'input', label: '1行目の棚数', detail: '3棚' }],
      [{ id: 'first', label: '1番目の棚', detail: '3冊' }, { id: 'second', label: '2番目の棚', detail: '0冊' }, { id: 'third', label: '3番目の棚', detail: '5冊' }],
      [{ id: 'sum', label: '3棚に入っている本', detail: '3 ＋ 0 ＋ 5 ＝ 8冊' }, { id: 'empty', label: '本が0冊の棚', detail: '2番目の棚だけ' }],
      [{ id: 'sumOut', label: '出力の1行目', detail: '合計: 8冊', tone: 'success' }, { id: 'emptyOut', label: '出力の2行目', detail: '空の棚: 1', tone: 'success' }],
    ],
    edges: [['input', 'first'], ['input', 'second'], ['input', 'third'], ['first', 'sum'], ['second', 'sum'], ['third', 'sum'], ['second', 'empty'], ['sum', 'sumOut'], ['empty', 'emptyOut']],
  },
  zero: {
    summary: '棚数0では冊数の入力行も棚もなく、本が0冊という棚も存在しないので本の合計と空の棚の数はともに0になります。',
    rows: [
      [{ id: 'input', label: '1行目の棚数', detail: '0棚' }],
      [{ id: 'none', label: '冊数の入力行はない', detail: '棚そのものがない' }],
      [{ id: 'books', label: '数える本がない', detail: '合計0冊' }, { id: 'shelves', label: '0冊の棚もない', detail: '空の棚0' }],
      [{ id: 'sumOut', label: '出力の1行目', detail: '合計: 0冊', tone: 'success' }, { id: 'emptyOut', label: '出力の2行目', detail: '空の棚: 0', tone: 'success' }],
    ],
    edges: [['input', 'none'], ['none', 'books'], ['none', 'shelves'], ['books', 'sumOut'], ['shelves', 'emptyOut']],
  },
  invalid: {
    summary: '棚数11は受け付ける上限を超えているので「棚数が範囲外です」の1行で終わります。',
    rows: [
      [{ id: 'input', label: '1行目の棚数', detail: '11棚' }],
      [{ id: 'outside', label: '認められる上限は10棚', detail: '11は上限を超える', tone: 'warning' }],
      [{ id: 'noTotals', label: '有効な棚数に当てはまらない', detail: '合計・空の棚の2行は出ない', tone: 'warning' }],
      [{ id: 'output', label: 'この1行で終了', detail: '棚数が範囲外です', tone: 'warning' }],
    ],
    edges: [['input', 'outside'], ['outside', 'noTotals'], ['noTotals', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;
