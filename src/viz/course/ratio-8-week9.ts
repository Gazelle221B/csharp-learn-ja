import type { ConceptDiagram } from '../reference/concept-diagram';

export const reservationDiagrams = {
  inputGate: {
    summary: '分類の完全一致と冊数の条件がそろうと準備中へ進み、どれかが合わない場合は入力エラーの1行で終わります。',
    rows: [
      [{ id: 'input', label: '2行の入力', detail: '分類 ／ 希望冊数' }],
      [{ id: 'category', label: '分類の条件', detail: '地図・絵本・工作と完全一致' }, { id: 'count', label: '冊数の条件', detail: '整数で0以上5以下' }],
      [{ id: 'ok', label: '両方の条件に合う', tone: 'success' }, { id: 'bad', label: 'どれかが合わない', tone: 'danger' }],
      [{ id: 'ready', label: '準備中', detail: '一覧を受け取る方へ' }, { id: 'error', label: '入力エラー', detail: 'この1行で終了', tone: 'danger' }],
    ],
    edges: [['input', 'category'], ['input', 'count'], ['category', 'ok'], ['category', 'bad'], ['count', 'ok'], ['count', 'bad'], ['ok', 'ready'], ['bad', 'error']],
  },
  shelf: {
    summary: '地図を希望した実行例では、地図の3冊のうち貸出中の町の坂道が外れ、棚にある川べの散歩と橋めぐりが登録順に残ります。',
    rows: [
      [{ id: 'category', label: '実行例の分類', detail: '地図' }],
      [{ id: 'river', label: '川べの散歩', detail: '地図 ／ Shelf' }, { id: 'slope', label: '町の坂道', detail: '地図 ／ Loaned' }, { id: 'bridge', label: '橋めぐり', detail: '地図 ／ Shelf' }],
      [{ id: 'riverYes', label: '棚にある ○', tone: 'success' }, { id: 'slopeNo', label: '貸出中 ×', tone: 'danger' }, { id: 'bridgeYes', label: '棚にある ○', tone: 'success' }],
      [{ id: 'first', label: '先に登録された本', detail: '川べの散歩', tone: 'success' }, { id: 'second', label: '後に登録された本', detail: '橋めぐり', tone: 'success' }],
    ],
    edges: [['category', 'river'], ['category', 'slope'], ['category', 'bridge'], ['river', 'riverYes'], ['slope', 'slopeNo'], ['bridge', 'bridgeYes'], ['riverYes', 'first'], ['bridgeYes', 'second']],
  },
  available: {
    summary: '地図を5冊希望しても条件に合う本は2冊なので、取り置き冊数は2となり、川べの散歩と橋めぐりの順に題名が続きます。',
    rows: [
      [{ id: 'wanted', label: '希望の上限', detail: '5冊' }, { id: 'shelf', label: '条件に合う本', detail: '川べの散歩 ／ 橋めぐり' }],
      [{ id: 'selected', label: '実際に選べた本', detail: '2冊', tone: 'success' }],
      [{ id: 'count', label: '冊数の行', detail: '取り置き: 2冊' }],
      [{ id: 'first', label: '次の行', detail: '川べの散歩' }],
      [{ id: 'second', label: '続く行', detail: '橋めぐり' }],
    ],
    edges: [['wanted', 'selected'], ['shelf', 'selected'], ['selected', 'count'], ['count', 'first'], ['first', 'second']],
  },
  zero: {
    summary: '地図を0冊希望した実行例も正しい入力なので準備中を表示し、一覧を受け取った後に取り置き0冊を表示して題名の行を作らず終わります。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '地図 ／ 0' }],
      [{ id: 'valid', label: '0は冊数の範囲内', detail: '正しい入力', tone: 'success' }],
      [{ id: 'ready', label: '出力の1行目', detail: '準備中' }],
      [{ id: 'books', label: '一覧を受け取る', detail: '希望が0冊 → 選ぶ本も0冊' }],
      [{ id: 'end', label: '出力の2行目で終了', detail: '取り置き: 0冊', tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'ready'], ['ready', 'books'], ['books', 'end']],
  },
} satisfies Record<string, ConceptDiagram>;

export const stepSummaryDiagrams = {
  validation: {
    summary: '空白で分けた項目が0個なら記録なしへ進み、1個以上なら個数と全項目の条件により集計または入力エラーへ分かれます。',
    rows: [
      [{ id: 'items', label: '半角空白で分けた項目', detail: '空の項目は除く' }],
      [{ id: 'empty', label: '0個', detail: '空の1行' }, { id: 'present', label: '1個以上', detail: '記録がある' }],
      [{ id: 'none', label: '記録なし', detail: 'この1行で終了' }, { id: 'rules', label: '記録の条件', detail: '最大7日 ／ 各日0〜50000の整数' }],
      [{ id: 'bad', label: '1個でも条件に合わない', detail: '入力エラー', tone: 'danger' }, { id: 'good', label: 'すべて条件に合う', detail: '集計の3行へ', tone: 'success' }],
    ],
    edges: [['items', 'empty'], ['items', 'present'], ['empty', 'none'], ['present', 'rules'], ['rules', 'bad'], ['rules', 'good']],
  },
  total: {
    summary: '実行例の7999歩、8000歩、12000歩の3項目はすべて合計に入り、27999歩の1つの結果にまとまります。',
    rows: [
      [{ id: 'input', label: '実行例の入力', detail: '7999 8000 12000' }],
      [{ id: 'first', label: '1日目', detail: '7999歩', tone: 'value' }, { id: 'second', label: '2日目', detail: '8000歩', tone: 'value' }, { id: 'third', label: '3日目', detail: '12000歩', tone: 'value' }],
      [{ id: 'all', label: 'すべての日を合わせる', detail: '7999 + 8000 + 12000' }],
      [{ id: 'sum', label: '合計の値', detail: '27999', tone: 'success' }],
      [{ id: 'output', label: '出力の1行目', detail: '合計: 27999歩' }],
    ],
    edges: [['input', 'first'], ['input', 'second'], ['input', 'third'], ['first', 'all'], ['second', 'all'], ['third', 'all'], ['all', 'sum'], ['sum', 'output']],
  },
  goal: {
    summary: '実行例の7999歩は目標未満、8000歩ちょうどと12000歩は目標達成となり、達成した2日だけが日数に入ります。',
    rows: [
      [{ id: 'goal', label: '目標の境目', detail: '8000歩以上' }],
      [{ id: 'low', label: '7999歩', detail: '8000歩より少ない' }, { id: 'equal', label: '8000歩', detail: '境目と同じ' }, { id: 'high', label: '12000歩', detail: '8000歩より多い' }],
      [{ id: 'no', label: '未達成 ×', tone: 'danger' }, { id: 'yesEqual', label: '達成 ○', tone: 'success' }, { id: 'yesHigh', label: '達成 ○', tone: 'success' }],
      [{ id: 'days', label: '達成した日数', detail: '2日' }],
      [{ id: 'output', label: '出力の2行目', detail: '達成: 2日' }],
    ],
    edges: [['goal', 'low'], ['goal', 'equal'], ['goal', 'high'], ['low', 'no'], ['equal', 'yesEqual'], ['high', 'yesHigh'], ['yesEqual', 'days'], ['yesHigh', 'days'], ['days', 'output']],
  },
  order: {
    summary: '実行例の3つの歩数を大きい順に並べると、3日目の12000歩が先頭、2日目の8000歩が中央、1日目の7999歩が最後へ移ります。',
    rows: [
      [{ id: 'first', label: '入力の先頭', detail: '7999' }, { id: 'second', label: '入力の中央', detail: '8000' }, { id: 'third', label: '入力の最後', detail: '12000' }],
      [{ id: 'max', label: 'いちばん大きい', detail: '12000', tone: 'success' }, { id: 'middle', label: '次に大きい', detail: '8000', tone: 'success' }, { id: 'min', label: 'いちばん小さい', detail: '7999', tone: 'success' }],
      [{ id: 'join', label: '数の間は半角空白1個', detail: '12000 8000 7999' }],
      [{ id: 'output', label: '出力の3行目', detail: '多い順: 12000 8000 7999' }],
    ],
    edges: [['first', 'min'], ['second', 'middle'], ['third', 'max'], ['max', 'join'], ['middle', 'join'], ['min', 'join'], ['join', 'output']],
  },
} satisfies Record<string, ConceptDiagram>;
