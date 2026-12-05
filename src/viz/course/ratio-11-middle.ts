import type { ConceptDiagram } from '../reference/concept-diagram';

export const lockerCheckDiagrams = {
  zeroAndMissing: {
    summary: '時間0分は料金0円を期待値と比べられますが、時間の入力行がない場合は比較へ進まず入力エラーだけになります。',
    rows: [
      [{ id: 'zero', label: '時間の入力あり', detail: '0分' }, { id: 'missing', label: '時間の入力なし', detail: '行がない' }],
      [{ id: 'valid', label: '-120〜120の整数', detail: '0も含む' }, { id: 'invalid', label: '整数の時間が得られない', detail: '入力エラー', tone: 'warning' }],
      [{ id: 'price', label: '0分の料金', detail: '0円' }],
      [{ id: 'compare', label: '期待値と比較できる', detail: '実際は文字列の0' }],
    ],
    edges: [['zero', 'valid'], ['missing', 'invalid'], ['valid', 'price'], ['price', 'compare']],
  },
  price: {
    summary: '実行例の30分は1〜30分の100円に入り、実際の文字列100が2行目の期待値100と一致するためOKになります。',
    rows: [
      [{ id: 'minutes', label: '1行目', detail: '30分' }],
      [{ id: 'zone', label: '1〜30分の区間', detail: '料金100円' }],
      [{ id: 'actual', label: '実際の文字列', detail: '100' }, { id: 'expected', label: '2行目の期待値', detail: '100' }],
      [{ id: 'out', label: '二つが一致', detail: 'OK', code: true, tone: 'success' }],
    ],
    edges: [['minutes', 'zone'], ['zone', 'actual'], ['actual', 'out'], ['expected', 'out']],
  },
  exception: {
    summary: '実行例の-1分は入力範囲内の負の時間なので指定の例外になり、実際のERRORと期待値ERRORが一致してOKになります。',
    rows: [
      [{ id: 'minutes', label: '1行目', detail: '-1分・入力範囲内' }],
      [{ id: 'negative', label: '負の時間の決まり', detail: '指定の例外' }],
      [{ id: 'actual', label: '実際の文字列', detail: 'ERROR' }, { id: 'expected', label: '2行目の期待値', detail: 'ERROR' }],
      [{ id: 'out', label: '二つが一致', detail: 'OK', code: true, tone: 'success' }],
    ],
    edges: [['minutes', 'negative'], ['negative', 'actual'], ['actual', 'out'], ['expected', 'out']],
  },
  mismatch: {
    summary: '実行例の-120分も入力範囲内の負の時間なので実際はERRORとなり、期待値100との違いがNGの行に並びます。',
    rows: [
      [{ id: 'minutes', label: '1行目', detail: '-120分・入力範囲の下端' }],
      [{ id: 'negative', label: '負の時間の決まり', detail: '指定の例外' }],
      [{ id: 'actual', label: '実際の文字列', detail: 'ERROR' }, { id: 'expected', label: '2行目の期待値', detail: '100' }],
      [{ id: 'out', label: '二つが違う', detail: 'NG 期待=100 実際=ERROR', code: true, tone: 'warning' }],
    ],
    edges: [['minutes', 'negative'], ['negative', 'actual'], ['actual', 'out'], ['expected', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const teaPriceDiagrams = {
  checks: {
    summary: '固定の確認では0杯は0円、4杯は割引前の720円、5杯は合計900円から100円を引いた800円となり、三つのOKの行につながります。',
    rows: [
      [{ id: 'zero', label: '確認する杯数', detail: '0杯' }, { id: 'four', label: '確認する杯数', detail: '4杯' }, { id: 'five', label: '確認する杯数', detail: '5杯' }],
      [{ id: 'none', label: 'お茶なし', detail: '0円' }, { id: 'regular', label: '1杯180円', detail: '180円 × 4' }, { id: 'total', label: '1杯180円', detail: '180円 × 5' }],
      [{ id: 'price0', label: '0杯の決まり', detail: '0円' }, { id: 'price4', label: '5杯未満', detail: '720円・割引なし' }, { id: 'price5', label: '5杯以上', detail: '900円 − 100円 = 800円' }],
      [{ id: 'out0', label: '出力1行目', detail: 'OK 0 杯', code: true, tone: 'success' }, { id: 'out4', label: '出力2行目', detail: 'OK 4 杯', code: true, tone: 'success' }, { id: 'out5', label: '出力3行目', detail: 'OK 5 杯', code: true, tone: 'success' }],
    ],
    edges: [['zero', 'none'], ['four', 'regular'], ['five', 'total'], ['none', 'price0'], ['regular', 'price4'], ['total', 'price5'], ['price0', 'out0'], ['price4', 'out4'], ['price5', 'out5']],
  },
  accepted: {
    summary: '実行例の入力5杯は0〜100の範囲内で割引を含む800円になり、固定確認3行の後の4行目に代金が表示されます。',
    rows: [
      [{ id: 'input', label: '入力の1行', detail: '5杯' }],
      [{ id: 'valid', label: '0〜100の整数', detail: '受け付ける' }],
      [{ id: 'fixed', label: '先頭の出力', detail: '固定確認の3行' }, { id: 'price', label: '5杯以上の代金', detail: '800円' }],
      [{ id: 'out', label: '出力の4行目', detail: '代金: 800 円', code: true, tone: 'success' }],
    ],
    edges: [['input', 'valid'], ['valid', 'price'], ['fixed', 'out'], ['price', 'out']],
  },
  rejected: {
    summary: '実行例の-1杯は0〜100の範囲外なので代金の表示には進みませんが、固定確認3行は残り、4行目だけが入力エラーになります。',
    rows: [
      [{ id: 'input', label: '入力の1行', detail: '-1杯' }],
      [{ id: 'invalid', label: '0〜100の範囲外', detail: '受け付けられない', tone: 'warning' }],
      [{ id: 'fixed', label: '先頭の出力', detail: '固定確認の3行' }, { id: 'error', label: '入力に対する結果', detail: '入力エラー', tone: 'warning' }],
      [{ id: 'out', label: '出力の4行目', detail: '入力エラー', code: true, tone: 'warning' }],
    ],
    edges: [['input', 'invalid'], ['invalid', 'error'], ['fixed', 'out'], ['error', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const badgeCheckDiagrams = {
  limits: {
    summary: '問題文の入力範囲の両端0分と180分はどちらも有効で、30分未満の0分はまだ、30分以上の180分は達成になります。',
    rows: [
      [{ id: 'zero', label: '時間の下端', detail: '0分' }, { id: 'maximum', label: '時間の上端', detail: '180分' }],
      [{ id: 'below', label: '30分未満', detail: '0 < 30' }, { id: 'above', label: '30分以上', detail: '180 ≥ 30' }],
      [{ id: 'pending', label: '実際の値', detail: 'まだ' }, { id: 'achieved', label: '実際の値', detail: '達成' }],
    ],
    edges: [['zero', 'below'], ['maximum', 'above'], ['below', 'pending'], ['above', 'achieved']],
  },
  compare: {
    summary: '二つの実行例は同じ30分から達成になりますが、期待値が達成ならOK、まだなら期待と実際を並べたNGになります。',
    rows: [
      [{ id: 'input', label: 'どちらも同じ時間', detail: '30分ちょうど' }],
      [{ id: 'actual', label: '30分以上の決まり', detail: '実際は達成' }],
      [{ id: 'match', label: '1つ目の期待値', detail: '達成 = 達成' }, { id: 'mismatch', label: '2つ目の期待値', detail: 'まだ ≠ 達成' }],
      [{ id: 'ok', label: '一致する', detail: 'OK', code: true, tone: 'success' }, { id: 'ng', label: '期待と実際を残す', detail: 'NG 期待=まだ 実際=達成', code: true, tone: 'warning' }],
    ],
    edges: [['input', 'actual'], ['actual', 'match'], ['actual', 'mismatch'], ['match', 'ok'], ['mismatch', 'ng']],
  },
  empty: {
    summary: '問題文で認められた空の期待値を30分に組み合わせると、実際の達成とは一致せず、期待=の後に値を置かないNGの行になります。',
    rows: [
      [{ id: 'time', label: '問題文の境目の時間', detail: '30分' }, { id: 'blank', label: '2行目が空行または行なし', detail: '期待値は空の文字列' }],
      [{ id: 'actual', label: '30分以上', detail: '達成' }, { id: 'expected', label: '比較に使う期待値', detail: '0文字' }],
      [{ id: 'different', label: '二つの文字列が違う', detail: '達成 ≠ 空の文字列' }],
      [{ id: 'out', label: '期待=の後に値はない', detail: 'NG 期待= 実際=達成', code: true, tone: 'warning' }],
    ],
    edges: [['time', 'actual'], ['blank', 'expected'], ['actual', 'different'], ['expected', 'different'], ['different', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const mosaicSheetsDiagrams = {
  boundary: {
    summary: '24枚は12枚入りのシート二つに収まり、25枚はその二つから1枚はみ出すため、半分を買えない3枚目のシートが必要です。',
    rows: [
      [{ id: 'twentyFour', label: '2つ目の実行例', detail: 'タイル24枚' }, { id: 'twentyFive', label: '1つ目の実行例', detail: 'タイル25枚' }],
      [{ id: 'full24', label: '12枚入り二つの中へ', detail: '[12枚] [12枚]' }, { id: 'full25', label: '12枚入り二つから残る', detail: '[12枚] [12枚] ＋ 1枚' }],
      [{ id: 'noRemainder', label: '残りなし', detail: '二つで足りる' }, { id: 'remainder', label: '残り1枚の置き場', detail: 'もう一つのシートが必要' }],
      [{ id: 'two', label: '必要なシート', detail: '2枚' }, { id: 'three', label: '半分のシートは買えない', detail: '3枚' }],
      [{ id: 'out2', label: '24枚の出力', detail: 'シート 2 枚', code: true, tone: 'success' }, { id: 'out3', label: '25枚の出力', detail: 'シート 3 枚', code: true, tone: 'success' }],
    ],
    edges: [['twentyFour', 'full24'], ['twentyFive', 'full25'], ['full24', 'noRemainder'], ['full25', 'remainder'], ['noRemainder', 'two'], ['remainder', 'three'], ['two', 'out2'], ['three', 'out3']],
  },
  zero: {
    summary: '問題文の0枚必要な場合はシートに載せるタイルがなく、シートを一つも買わずにシート0枚と表示します。',
    rows: [
      [{ id: 'input', label: '必要なタイル', detail: '0枚' }],
      [{ id: 'tiles', label: 'シートに載せるタイル', detail: 'なし' }],
      [{ id: 'sheets', label: '買うシート', detail: '0枚' }],
      [{ id: 'out', label: '0枚も表示する', detail: 'シート 0 枚', code: true, tone: 'success' }],
    ],
    edges: [['input', 'tiles'], ['tiles', 'sheets'], ['sheets', 'out']],
  },
  invalid: {
    summary: '整数として読めない入力と0〜1000の範囲外の入力はどちらもタイル数として使えず、シート数の表示へ進まず入力エラーだけになります。',
    rows: [
      [{ id: 'unreadable', label: '問題文の読めない入力', detail: '整数として読めない' }, { id: 'outside', label: '問題文の範囲外', detail: '0〜1000の外' }],
      [{ id: 'invalid', label: 'タイル数として受け付けない', detail: 'シート数は表示しない', tone: 'warning' }],
      [{ id: 'out', label: '表示はこの1行', detail: '入力エラー', code: true, tone: 'warning' }],
    ],
    edges: [['unreadable', 'invalid'], ['outside', 'invalid'], ['invalid', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
