import type { ConceptDiagram } from '../reference/concept-diagram';

export const loanBoardDiagrams = {
  shelf: {
    summary: '紙芝居とShelfの入力では、Shelfに対応する案内だけがGetLabelから返り、品名と合わせた1行が表示されます。',
    rows: [
      [{ id: 'name', label: '1行目の品名', detail: '紙芝居' }, { id: 'state', label: '2行目の状態', detail: 'Shelf' }],
      [{ id: 'kept', label: '取り除く前後空白なし', detail: '紙芝居' }, { id: 'shelf', label: '対応する列挙型の値', detail: 'LoanState.Shelf', code: true }],
      [{ id: 'ready', label: '表示に使う品名', detail: '紙芝居' }, { id: 'label', label: 'GetLabel が返す案内', detail: '貸出できます', tone: 'value' }],
      [{ id: 'joined', label: '品名と案内の間', detail: '半角の : ＋ 半角空白1個' }],
      [{ id: 'out', label: '画面に表示する1行', detail: '紙芝居: 貸出できます', tone: 'success' }],
    ],
    edges: [['name', 'kept'], ['state', 'shelf'], ['kept', 'ready'], ['shelf', 'label'], ['ready', 'joined'], ['label', 'joined'], ['joined', 'out']],
  },
  repair: {
    summary: 'けん玉の前後にある空白を取り除き、Repairに対応する点検中ですと合わせるので、出力の品名の前後には入力の空白が残りません。',
    rows: [
      [{ id: 'name', label: '1行目の前後', detail: '空白 ＋ けん玉 ＋ 空白' }, { id: 'state', label: '2行目の状態', detail: 'Repair' }],
      [{ id: 'trimmed', label: '前後空白を取り除く', detail: 'けん玉', tone: 'value' }, { id: 'matched', label: '表の綴りと完全一致', detail: 'Repair' }],
      [{ id: 'kept', label: '品名の文字は残る', detail: 'けん玉' }, { id: 'label', label: 'GetLabel が返す案内', detail: '点検中です', tone: 'value' }],
      [{ id: 'out', label: '入力の前後空白は残さず1行', detail: 'けん玉: 点検中です', tone: 'success' }],
    ],
    edges: [['name', 'trimmed'], ['state', 'matched'], ['trimmed', 'kept'], ['matched', 'label'], ['kept', 'out'], ['label', 'out']],
  },
  rejected: {
    summary: '前後空白を取り除いた品名が空の場合と、状態が指定の綴りでない場合は、どちらも品名と案内の表示へ進まず入力エラーになります。',
    rows: [
      [{ id: 'name', label: '品名を確認する側', detail: '前後空白を取り除く' }, { id: 'state', label: '状態を確認する側', detail: 'Shelf・Loaned・Repair' }],
      [{ id: 'empty', label: '文字が残らない場合', detail: '空の品名', tone: 'warning' }, { id: 'unknown', label: 'どの綴りとも合わない場合', detail: '指定外の状態', tone: 'warning' }],
      [{ id: 'stop', label: 'どちらか一方でも該当', detail: '品名と案内の表示へ進まない', tone: 'warning' }],
      [{ id: 'out', label: '画面に表示する1行', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['name', 'empty'], ['state', 'unknown'], ['empty', 'stop'], ['unknown', 'stop'], ['stop', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const parcelSortingDiagrams = {
  rejected: {
    summary: '重さと割れ物かどうかのどちらかが入力の決まりから外れると、行き先を決める前に入力エラーを表示します。',
    rows: [
      [{ id: 'weight', label: '1行目の重さ', detail: '1〜20000の整数' }, { id: 'fragile', label: '2行目の回答', detail: 'yes または no' }],
      [{ id: 'invalid-weight', label: '重さが決まりから外れる', detail: '整数として読めない・範囲外', tone: 'warning' }, { id: 'invalid-answer', label: '回答が決まりから外れる', detail: 'yes と no のどちらでもない', tone: 'warning' }],
      [{ id: 'out', label: 'どちらか一方でも外れると', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['weight', 'invalid-weight'], ['fragile', 'invalid-answer'], ['invalid-weight', 'out'], ['invalid-answer', 'out']],
  },
  middle: {
    summary: '1001グラムでnoの実行例は、割れ物にも1000以下にも当てはまらず、次の5000以下に当てはまって中箱レーンになります。',
    rows: [
      [{ id: 'weight', label: '1行目の重さ', detail: '1001グラム' }, { id: 'fragile', label: '2行目の回答', detail: 'no' }],
      [{ id: 'first', label: '優先順1・割れ物？', detail: 'no → 当てはまらない' }],
      [{ id: 'second', label: '優先順2・1000以下？', detail: '1001 → 当てはまらない' }],
      [{ id: 'third', label: '優先順3・5000以下？', detail: '1001 → 当てはまる', tone: 'value' }],
      [{ id: 'out', label: 'ここで行き先が決まる', detail: '中箱レーン', tone: 'success' }],
    ],
    edges: [['weight', 'first'], ['fragile', 'first'], ['first', 'second'], ['second', 'third'], ['third', 'out']],
  },
  fragile: {
    summary: '10グラムでyesの実行例は、重さが1000以下でも割れ物の決まりが先に当てはまり、手渡し窓口だけを表示します。',
    rows: [
      [{ id: 'weight', label: '1行目の重さ', detail: '10グラム' }, { id: 'fragile', label: '2行目の回答', detail: 'yes' }],
      [{ id: 'light', label: '重さだけなら1000以下', detail: '割れ物の決まりを優先' }, { id: 'first', label: '優先順1・割れ物', detail: '当てはまる', tone: 'value' }],
      [{ id: 'chosen', label: '重さにかかわらず行き先が決まる', detail: '手渡し窓口', tone: 'success' }],
      [{ id: 'out', label: '小箱レーンの表示は加えず1行', detail: '手渡し窓口', tone: 'success' }],
    ],
    edges: [['weight', 'light'], ['fragile', 'first'], ['light', 'chosen'], ['first', 'chosen'], ['chosen', 'out']],
  },
  boundaries: {
    summary: '問題文の境目1000と5000をnoと組み合わせると、1000は小箱の条件に含まれ、5000は小箱を通り過ぎて中箱の条件に含まれます。',
    rows: [
      [{ id: 'small', label: '小箱の境目・割れ物でない', detail: '1000グラム・no' }, { id: 'middle', label: '中箱の境目・割れ物でない', detail: '5000グラム・no' }],
      [{ id: 'smallCheck', label: '1000以下の決まり', detail: '1000ちょうども含む', tone: 'value' }, { id: 'skip', label: '1000以下の決まり', detail: '5000は当てはまらない' }],
      [{ id: 'smallChosen', label: '小箱の条件で決定', detail: '次の条件へ進まない' }, { id: 'middleCheck', label: '次の5000以下の決まり', detail: '5000ちょうども含む', tone: 'value' }],
      [{ id: 'smallOut', label: '行き先を1行', detail: '小箱レーン', tone: 'success' }, { id: 'middleOut', label: '行き先を1行', detail: '中箱レーン', tone: 'success' }],
    ],
    edges: [['small', 'smallCheck'], ['middle', 'skip'], ['smallCheck', 'smallChosen'], ['skip', 'middleCheck'], ['smallChosen', 'smallOut'], ['middleCheck', 'middleOut']],
  },
} satisfies Record<string, ConceptDiagram>;
