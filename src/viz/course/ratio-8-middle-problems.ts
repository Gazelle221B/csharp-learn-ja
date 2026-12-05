import type { ConceptDiagram } from '../reference/concept-diagram';

export const labelCheckDiagrams = {
  equal: {
    summary: '期待値と実際の値がどちらも木工なので一致し、Checkから戻ったOKを呼び出し側が1行表示します。',
    rows: [
      [{ id: 'expected', label: '期待値', detail: '木工' }, { id: 'actual', label: '実際の値', detail: '木工' }],
      [{ id: 'compare', label: 'Check', detail: '木工 と 木工 → 一致', tone: 'success' }],
      [{ id: 'returned', label: '呼び出し側へ返る文字列', detail: 'OK', tone: 'value' }],
      [{ id: 'screen', label: 'Console.WriteLine が表示', detail: 'OK', tone: 'success' }],
    ],
    edges: [['expected', 'compare'], ['actual', 'compare'], ['compare', 'returned'], ['returned', 'screen']],
  },
  different: {
    summary: '期待値の木工と実際の値の陶芸は異なる文字列なので、Checkから返るNGが表示されます。',
    rows: [
      [{ id: 'expected', label: '期待値', detail: '木工' }, { id: 'actual', label: '実際の値', detail: '陶芸' }],
      [{ id: 'compare', label: 'Check', detail: '木工 と 陶芸 → 不一致', tone: 'warning' }],
      [{ id: 'returned', label: '呼び出し側へ返る文字列', detail: 'NG', tone: 'value' }],
      [{ id: 'screen', label: '表示する1行', detail: 'NG', tone: 'warning' }],
    ],
    edges: [['expected', 'compare'], ['actual', 'compare'], ['compare', 'returned'], ['returned', 'screen']],
  },
  empty: {
    summary: '空行2行はそれぞれ空の文字列として渡り、文字がないもの同士も一致するのでOKが表示されます。',
    rows: [
      [{ id: 'first', label: '1行目', detail: '空行' }, { id: 'second', label: '2行目', detail: '空行' }],
      [{ id: 'expected', label: '期待値', detail: '空の文字列' }, { id: 'actual', label: '実際の値', detail: '空の文字列' }],
      [{ id: 'compare', label: 'Check', detail: '空の文字列どうし → 一致', tone: 'success' }],
      [{ id: 'screen', label: '返された文字列を表示', detail: 'OK', tone: 'success' }],
    ],
    edges: [['first', 'expected'], ['second', 'actual'], ['expected', 'compare'], ['actual', 'compare'], ['compare', 'screen']],
  },
} satisfies Record<string, ConceptDiagram>;

export const snackNoteDiagrams = {
  middle: {
    summary: 'せんべいを12袋用意しましたのうち、半角数字12の直後に袋がある部分だけが選ばれ、前後の文字は出力に入りません。',
    rows: [
      [{ id: 'memo', label: 'メモ', detail: 'せんべいを12袋用意しました' }],
      [{ id: 'before', label: '前の文字', detail: 'せんべいを' }, { id: 'number', label: '半角数字', detail: '12', tone: 'value' }, { id: 'unit', label: '直後の文字', detail: '袋', tone: 'value' }],
      [{ id: 'part', label: 'つながっている部分', detail: '12袋', tone: 'success' }],
      [{ id: 'screen', label: 'この部分だけを表示', detail: '12袋', tone: 'success' }],
    ],
    edges: [['memo', 'before'], ['memo', 'number'], ['memo', 'unit'], ['number', 'part'], ['unit', 'part'], ['part', 'screen']],
  },
  first: {
    summary: 'あめ3袋とせんべい15袋には条件に合う部分が2つありますが、左にある3袋が選ばれ、15袋は出力に入りません。',
    rows: [
      [{ id: 'memo', label: 'メモ', detail: 'あめ3袋とせんべい15袋' }],
      [{ id: 'left', label: '左にある部分', detail: '3袋', tone: 'success' }, { id: 'right', label: '右にある部分', detail: '15袋' }],
      [{ id: 'chosen', label: '左から最初 → 選ばれる', detail: '3袋', tone: 'success' }, { id: 'later', label: '後にある → 表示しない', detail: '15袋' }],
      [{ id: 'screen', label: '表示する1行', detail: '3袋', tone: 'success' }],
    ],
    edges: [['memo', 'left'], ['memo', 'right'], ['left', 'chosen'], ['right', 'later'], ['chosen', 'screen']],
  },
  gap: {
    summary: 'あめ12 袋では半角数字12と袋の間に空白があるため条件に合う部分がなく、袋数なしが表示されます。',
    rows: [
      [{ id: 'memo', label: 'メモ', detail: 'あめ12 袋' }],
      [{ id: 'number', label: '半角数字', detail: '12', tone: 'value' }, { id: 'space', label: '間にある文字', detail: '半角空白', tone: 'warning' }, { id: 'unit', label: 'その後の文字', detail: '袋' }],
      [{ id: 'condition', label: '数字の直後が袋？', detail: '空白がある → 条件に合わない', tone: 'warning' }],
      [{ id: 'screen', label: '該当する部分がない', detail: '袋数なし', tone: 'warning' }],
    ],
    edges: [['memo', 'number'], ['memo', 'space'], ['memo', 'unit'], ['number', 'condition'], ['space', 'condition'], ['unit', 'condition'], ['condition', 'screen']],
  },
} satisfies Record<string, ConceptDiagram>;

export const supplyBoxDiagrams = {
  shortage: {
    summary: '10人に配る30個のうち在庫5個を先に使い、不足25個を4箱で満たすと、配り終わりに7個残ります。',
    rows: [
      [{ id: 'people', label: '参加者10人', detail: '一人3個ずつ' }],
      [{ id: 'need', label: '配る木の玉', detail: '30個' }, { id: 'stock', label: '先に使う在庫', detail: '5個', tone: 'value' }],
      [{ id: 'short', label: '在庫で足りない分', detail: '25個', tone: 'warning' }],
      [{ id: 'boxes', label: '不足分を満たす4箱', detail: '各箱に8個', tone: 'value' }],
      [{ id: 'given', label: '参加者へ', detail: '30個' }, { id: 'left', label: '配り終わり', detail: '7個', tone: 'success' }],
      [{ id: 'screen', label: '2行で表示', detail: '補充4箱\n残り7個', tone: 'success' }],
    ],
    edges: [['people', 'need'], ['need', 'short'], ['stock', 'short'], ['short', 'boxes'], ['boxes', 'given'], ['boxes', 'left'], ['left', 'screen'], ['given', 'screen']],
  },
  zero: {
    summary: '参加者が0人なら配る木の玉はなく、在庫6個から使う分も補充する箱もないので、6個がそのまま残ります。',
    rows: [
      [{ id: 'people', label: '参加者', detail: '0人' }, { id: 'stock', label: '手元の在庫', detail: '6個', tone: 'value' }],
      [{ id: 'none', label: '配る相手がいない', detail: '在庫を使わない' }],
      [{ id: 'boxes', label: '補充', detail: '0箱' }, { id: 'left', label: 'そのまま残る', detail: '6個', tone: 'success' }],
      [{ id: 'screen', label: '2行で表示', detail: '補充0箱\n残り6個', tone: 'success' }],
    ],
    edges: [['people', 'none'], ['stock', 'none'], ['none', 'boxes'], ['none', 'left'], ['boxes', 'screen'], ['left', 'screen']],
  },
  invalid: {
    summary: '人数の入力たくさんは整数ではないため、在庫5個があっても補充と残りの出力には進まず、入力エラーだけを表示します。',
    rows: [
      [{ id: 'people', label: '1行目・参加人数', detail: 'たくさん', tone: 'warning' }, { id: 'stock', label: '2行目・在庫', detail: '5' }],
      [{ id: 'condition', label: '人数の入力の決まり', detail: '0〜100の整数' }],
      [{ id: 'rejected', label: '整数に変換できない', detail: '補充・残りの表示には進まない', tone: 'warning' }],
      [{ id: 'screen', label: 'この1行だけを表示', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['people', 'condition'], ['condition', 'rejected'], ['rejected', 'screen']],
  },
} satisfies Record<string, ConceptDiagram>;

export const seedTrayDiagrams = {
  fills: {
    summary: '容量12の空のトレーへ8株、7株の順に追加すると、2回目は4株が入り3株が入りきらず、最終的に12株とあまり3株になります。',
    rows: [
      [{ id: 'empty', label: '容量12・空から開始', detail: '入っている苗0株' }],
      [{ id: 'first', label: '1回目・8株を追加', detail: '8株とも入る', tone: 'value' }],
      [{ id: 'state', label: '1回目のあと', detail: '入っている苗8株' }],
      [{ id: 'second', label: '2回目・7株を追加', detail: '残った空きへ' }],
      [{ id: 'inside', label: 'トレーに入る', detail: '4株 → 合計12株', tone: 'success' }, { id: 'outside', label: '入りきらない', detail: '3株', tone: 'warning' }],
      [{ id: 'screen', label: '2行で表示', detail: '入った苗12株\nあまった苗3株', tone: 'success' }],
    ],
    edges: [['empty', 'first'], ['first', 'state'], ['state', 'second'], ['second', 'inside'], ['second', 'outside'], ['inside', 'screen'], ['outside', 'screen']],
  },
  zero: {
    summary: '容量1のトレーへ0株ずつ2回追加しても空のままで、入った苗とあまった苗はともに0株です。',
    rows: [
      [{ id: 'empty', label: '容量1・空から開始', detail: '入っている苗0株' }],
      [{ id: 'first', label: '1回目・0株を追加', detail: '入った苗0株 ／ あまり0株' }],
      [{ id: 'second', label: '2回目・0株を追加', detail: '入った苗0株 ／ あまり0株' }],
      [{ id: 'screen', label: '2回の追加後も空のまま', detail: '入った苗0株\nあまった苗0株', tone: 'success' }],
    ],
    edges: [['empty', 'first'], ['first', 'second'], ['second', 'screen']],
  },
  invalid: {
    summary: '入力0、1、1では容量0が1〜100の範囲から外れるため、苗を追加する流れへ進まず入力エラーだけを表示します。',
    rows: [
      [{ id: 'capacity', label: '容量', detail: '0', tone: 'warning' }, { id: 'first', label: '最初の追加数', detail: '1' }, { id: 'second', label: '次の追加数', detail: '1' }],
      [{ id: 'range', label: '容量の決まり', detail: '1〜100の整数' }],
      [{ id: 'reject', label: '0は範囲外', detail: '追加する流れへ進まない', tone: 'warning' }],
      [{ id: 'screen', label: 'この1行だけを表示', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['capacity', 'range'], ['range', 'reject'], ['reject', 'screen']],
  },
} satisfies Record<string, ConceptDiagram>;
