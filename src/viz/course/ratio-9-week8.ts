import type { ConceptDiagram } from '../reference/concept-diagram';

export const picnicPlanDiagrams = {
  equality: {
    summary: '川辺の30分と030分は場所も数値の分数も同じなので一つになり、川辺の60分は分数が違うので別の候補として残ります。',
    rows: [
      [{ id: 'first', label: '川辺,30' }, { id: 'same', label: '川辺,030' }, { id: 'different', label: '川辺,60' }],
      [{ id: 'a', label: '場所 ／ 数値の分数', detail: '川辺 ／ 30' }, { id: 'b', label: '場所 ／ 数値の分数', detail: '川辺 ／ 30' }, { id: 'c', label: '場所 ／ 数値の分数', detail: '川辺 ／ 60' }],
      [{ id: 'equal', label: '両方同じ ○', detail: '一つだけ残す', tone: 'success' }, { id: 'unequal', label: '分数が違う', detail: '別の候補として残す' }],
      [{ id: 'out1', label: '川辺 30分' }, { id: 'out2', label: '川辺 60分' }],
    ],
    edges: [['first', 'a'], ['same', 'b'], ['different', 'c'], ['a', 'equal'], ['b', 'equal'], ['c', 'unequal'], ['equal', 'out1'], ['unequal', 'out2']],
  },
  order: {
    summary: '実行例の4候補から重複する3番目だけが外れ、初めて出た順の川辺30分、駅前公園45分、川辺60分が3件の一覧になります。',
    rows: [
      [{ id: 'first', label: '1候補目', detail: '川辺,30' }, { id: 'second', label: '2候補目', detail: '駅前公園,45' }, { id: 'third', label: '3候補目', detail: '川辺,030' }, { id: 'fourth', label: '4候補目', detail: '川辺,60' }],
      [{ id: 'a', label: '初めて出た', detail: '残す ○' }, { id: 'b', label: '初めて出た', detail: '残す ○' }, { id: 'c', label: '1候補目と同じ', detail: '重複 ×', tone: 'danger' }, { id: 'd', label: '初めて出た', detail: '残す ○' }],
      [{ id: 'one', label: '一覧の先頭', detail: '川辺 30分' }, { id: 'two', label: '一覧の次', detail: '駅前公園 45分' }, { id: 'three', label: '一覧の最後', detail: '川辺 60分' }],
      [{ id: 'count', label: '一覧の前に表示する件数', detail: '候補3件', tone: 'success' }],
    ],
    edges: [['first', 'a'], ['second', 'b'], ['third', 'c'], ['fourth', 'd'], ['a', 'one'], ['b', 'two'], ['d', 'three'], ['one', 'count'], ['two', 'count'], ['three', 'count']],
  },
  zero: {
    summary: '候補数0の実行例は正しい入力で、候補の行がないため候補0件の1行だけで表示が終わります。',
    rows: [
      [{ id: 'input', label: '入力の1行目', detail: '0' }],
      [{ id: 'range', label: '0〜10の範囲内 ○', tone: 'success' }],
      [{ id: 'lines', label: '続く候補の行', detail: '0行' }],
      [{ id: 'out', label: '候補0件', detail: 'この1行で終了', tone: 'success' }],
    ],
    edges: [['input', 'range'], ['range', 'lines'], ['lines', 'out']],
  },
  invalid: {
    summary: '2件の例では川辺30分が正しくても、駅前公園の0分が1〜600の範囲外なので、候補一覧を出さず入力エラーの1行だけを表示します。',
    rows: [
      [{ id: 'first', label: '川辺,30' }, { id: 'second', label: '駅前公園,0' }],
      [{ id: 'ok', label: '30分は範囲内 ○', tone: 'success' }, { id: 'bad', label: '0分は範囲外 ×', detail: '1〜600ではない', tone: 'danger' }],
      [{ id: 'all', label: '正しい行と不正な行が混在', detail: '途中まで正しくても一覧を出さない' }],
      [{ id: 'out', label: '入力エラー', detail: 'この1行だけ表示', tone: 'danger' }],
    ],
    edges: [['first', 'ok'], ['second', 'bad'], ['ok', 'all'], ['bad', 'all'], ['all', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
