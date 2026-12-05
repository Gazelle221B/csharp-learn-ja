import type { ConceptDiagram } from '../reference/concept-diagram';

export const departureClockDiagrams = {
  morning: {
    summary: '08:35の8時間分と35分を合わせると、0時から515分後の出発になります。',
    rows: [
      [{ id: 'input', label: '出発時刻', detail: '08:35', code: true }],
      [{ id: 'hours', label: '午前0時から8時間', detail: '08' }, { id: 'minutes', label: '8時を過ぎた分', detail: '35' }],
      [{ id: 'elapsed', label: '8時間分', detail: '480分' }, { id: 'extra', label: '残りの分', detail: '35分' }],
      [{ id: 'total', label: '0時からの合計', detail: '480分 ＋ 35分 ＝ 515分' }],
      [{ id: 'out', label: '表示する1行', detail: '出発は0時から515分後です', tone: 'success' }],
    ],
    edges: [['input', 'hours'], ['input', 'minutes'], ['hours', 'elapsed'], ['minutes', 'extra'], ['elapsed', 'total'], ['extra', 'total'], ['total', 'out']],
  },
  midnight: {
    summary: '00:00は時と分の両方が認められる範囲の下端で、0時から0分後になります。',
    rows: [
      [{ id: 'input', label: '日付が変わった時刻', detail: '00:00', code: true }],
      [{ id: 'hour', label: '時の下端', detail: '00（00〜23）' }, { id: 'minute', label: '分の下端', detail: '00（00〜59）' }],
      [{ id: 'total', label: '0時間と0分の合計', detail: '0分' }],
      [{ id: 'out', label: '表示する1行', detail: '出発は0時から0分後です', tone: 'success' }],
    ],
    edges: [['input', 'hour'], ['input', 'minute'], ['hour', 'total'], ['minute', 'total'], ['total', 'out']],
  },
  rejected: {
    summary: '8:35は桁数、24:00は時の範囲、12:60は分の範囲で外れ、どれも同じ確認案内になります。',
    rows: [
      [{ id: 'short', label: '入力', detail: '8:35', code: true }, { id: 'late', label: '入力', detail: '24:00', code: true }, { id: 'sixty', label: '入力', detail: '12:60', code: true }],
      [{ id: 'shape', label: '時が1桁' }, { id: 'lateShape', label: '2桁ずつの形' }, { id: 'sixtyShape', label: '2桁ずつの形' }],
      [{ id: 'badShape', label: '形が違う', tone: 'warning' }, { id: 'badHour', label: '時が上限23を超える', tone: 'warning' }, { id: 'badMinute', label: '分が上限59を超える', tone: 'warning' }],
      [{ id: 'out', label: 'どれも同じ1行', detail: '時刻を確認してください', tone: 'warning' }],
    ],
    edges: [['short', 'shape'], ['late', 'lateShape'], ['sixty', 'sixtyShape'], ['shape', 'badShape'], ['lateShape', 'badHour'], ['sixtyShape', 'badMinute'], ['badShape', 'out'], ['badHour', 'out'], ['badMinute', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const noticeMarksDiagrams = {
  shapes: {
    summary: '形が似ていても置き換わるのは半角の*と~で、全角の＊と～は元の形のまま残ります。',
    rows: [
      [{ id: 'half', label: '半角', detail: '*　~', code: true }, { id: 'full', label: '全角', detail: '＊　～', code: true }],
      [{ id: 'change', label: '回覧用の目印に変わる', detail: '★　〜' }, { id: 'same', label: '元の形で残る', detail: '＊　～' }],
    ],
    edges: [['half', 'change'], ['full', 'same']],
  },
  positions: {
    summary: 'もちものの手前と軍手の手前で記号だけが変わり、元の並びのまま回覧の角かっこに入ります。',
    rows: [
      [{ id: 'draft', label: '下書き', detail: '*もちもの~軍手', code: true }],
      [{ id: 'left', label: 'もちものの手前', detail: '*', code: true }, { id: 'right', label: '軍手の手前', detail: '~', code: true }],
      [{ id: 'star', label: '同じ位置の目印', detail: '★' }, { id: 'wave', label: '同じ位置の区切り', detail: '〜' }],
      [{ id: 'out', label: '回覧の角かっこに入る', detail: '回覧[★もちもの〜軍手]', code: true, tone: 'success' }],
    ],
    edges: [['draft', 'left'], ['draft', 'right'], ['left', 'star'], ['right', 'wave'], ['star', 'out'], ['wave', 'out']],
  },
  repeated: {
    summary: '二つ並んだ*と離れた二つの~は、それぞれの位置で目印に変わるため行末にも〜が残ります。',
    rows: [
      [{ id: 'draft', label: '下書き', detail: '**雨天は中止~詳細は掲示板~', code: true }],
      [{ id: 'head', label: '行の先頭', detail: '**', code: true }, { id: 'middle', label: '文の間', detail: '~', code: true }, { id: 'end', label: '行の末尾', detail: '~', code: true }],
      [{ id: 'stars', label: '二つとも変わる', detail: '★★' }, { id: 'divider', label: '間の区切り', detail: '〜' }, { id: 'last', label: '末尾の区切り', detail: '〜' }],
      [{ id: 'out', label: '四つの目印が残る', detail: '回覧[★★雨天は中止〜詳細は掲示板〜]', code: true, tone: 'success' }],
    ],
    edges: [['draft', 'head'], ['draft', 'middle'], ['draft', 'end'], ['head', 'stars'], ['middle', 'divider'], ['end', 'last'], ['stars', 'out'], ['divider', 'out'], ['last', 'out']],
  },
  empty: {
    summary: '空の行がある場合も入力が1行もない場合も、本文が空の回覧[]を1行表示します。',
    rows: [
      [{ id: 'line', label: '空の行', detail: '行はある' }, { id: 'none', label: '入力なし', detail: '行もない' }],
      [{ id: 'body', label: '角かっこの中', detail: 'どちらも空' }],
      [{ id: 'out', label: '表示する1行', detail: '回覧[]', code: true, tone: 'success' }],
    ],
    edges: [['line', 'body'], ['none', 'body'], ['body', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const noticeCopyDiagrams = {
  file: {
    summary: '例1では2行の端の空白だけが消え、元の順に改行付きで保存され、画面には残った行数が出ます。',
    rows: [
      [{ id: 'first', label: '元ファイルの1行目', detail: '␣受付は入口です␣', code: true }, { id: 'second', label: '元ファイルの2行目', detail: '␣ごみは持ち帰りましょう', code: true }],
      [{ id: 'cleanFirst', label: '前後の空白を除いた1行目', detail: '受付は入口です', code: true }, { id: 'cleanSecond', label: '先頭の空白を除いた2行目', detail: 'ごみは持ち帰りましょう', code: true }],
      [{ id: 'saved', label: 'notice.txt に元の順で保存', detail: '受付は入口です ↵\nごみは持ち帰りましょう ↵', code: true }, { id: 'screen', label: '画面に出る残った行数', detail: '保存: 2 行', code: true, tone: 'success' }],
    ],
    edges: [['first', 'cleanFirst'], ['second', 'cleanSecond'], ['cleanFirst', 'saved'], ['cleanSecond', 'saved'], ['cleanFirst', 'screen'], ['cleanSecond', 'screen']],
  },
  empty: {
    summary: '例2はnotes.txtがあっても残る行が0なので、notice.txtは空で、画面には保存: 0 行と出ます。',
    rows: [
      [{ id: 'source', label: 'notes.txt はある', detail: '内容は空' }],
      [{ id: 'none', label: '残る行', detail: '0行' }],
      [{ id: 'saved', label: '保存先 notice.txt', detail: '空の内容で保存', tone: 'success' }, { id: 'screen', label: '画面の1行', detail: '保存: 0 行', code: true, tone: 'success' }],
    ],
    edges: [['source', 'none'], ['none', 'saved'], ['none', 'screen']],
  },
  missing: {
    summary: '例3ではnotes.txtが見つからず、画面の案内だけが出てnotice.txtには触れません。',
    rows: [
      [{ id: 'source', label: 'notes.txt を探す' }],
      [{ id: 'missing', label: '入力ファイルがない', tone: 'warning' }],
      [{ id: 'saved', label: '保存先 notice.txt', detail: '触れない' }, { id: 'screen', label: '画面の1行', detail: 'ファイルがありません', tone: 'warning' }],
    ],
    edges: [['source', 'missing'], ['missing', 'saved'], ['missing', 'screen']],
  },
  lineRules: {
    summary: '行の前後だけが取り除かれ、空になった行は消えますが、途中の空白と同じ内容の行は保存に残ります。',
    rows: [
      [{ id: 'outside', label: '前後の空白' }, { id: 'inside', label: '途中の空白' }],
      [{ id: 'remove', label: '取り除く' }, { id: 'keepSpace', label: 'そのまま残す' }],
      [{ id: 'blank', label: '空になった行' }, { id: 'words', label: '内容がある行', detail: '同じ内容でも残す' }],
      [{ id: 'skip', label: '保存しない', tone: 'warning' }, { id: 'keep', label: '元の順に改行付きで保存', tone: 'success' }],
    ],
    edges: [['outside', 'remove'], ['inside', 'keepSpace'], ['remove', 'blank'], ['remove', 'words'], ['keepSpace', 'words'], ['blank', 'skip'], ['words', 'keep']],
  },
} satisfies Record<string, ConceptDiagram>;

export const readingCardDiagrams = {
  card: {
    summary: '小さな森の散歩のカードは名前・総80ページ・読んだ25ページを持ち、名前と残り55ページを表示します。',
    rows: [
      [{ id: 'name', label: '本の名前', detail: '小さな森の散歩' }, { id: 'total', label: '総ページ数', detail: '80' }, { id: 'read', label: '読んだページ数', detail: '25' }],
      [{ id: 'card', label: 'ReadingCard にまとまる3つの値' }],
      [{ id: 'title', label: 'カードの名前', detail: '小さな森の散歩' }, { id: 'remaining', label: 'カードが返す残り', detail: '80 − 25 ＝ 55' }],
      [{ id: 'out', label: '名前と残りを合わせた1行', detail: '小さな森の散歩 残り55ページ', tone: 'success' }],
    ],
    edges: [['name', 'card'], ['total', 'card'], ['read', 'card'], ['card', 'title'], ['card', 'remaining'], ['title', 'out'], ['remaining', 'out']],
  },
  finished: {
    summary: '路地の地図は総ページ数と読んだページ数がともに1で、最後まで読んだカードには残り0ページと出ます。',
    rows: [
      [{ id: 'title', label: '本の名前', detail: '路地の地図' }],
      [{ id: 'total', label: '総ページ数の下端', detail: '1ページ' }, { id: 'read', label: '読んだページ数の上端', detail: 'この本では1ページ' }],
      [{ id: 'equal', label: '本の最後まで読んだ', detail: '残り0ページ' }],
      [{ id: 'out', label: '表示する1行', detail: '路地の地図 残り0ページ', tone: 'success' }],
    ],
    edges: [['title', 'total'], ['title', 'read'], ['total', 'equal'], ['read', 'equal'], ['equal', 'out']],
  },
  tooFar: {
    summary: '総10ページの本で11ページ読んだという入力は、この本の上限10を超えるので入力エラーになります。',
    rows: [
      [{ id: 'total', label: '総ページ数', detail: '10' }, { id: 'read', label: '読んだページ数', detail: '11' }],
      [{ id: 'allowed', label: 'この本で読める範囲', detail: '0〜10ページ' }, { id: 'reported', label: '入力が示すページ数', detail: '11ページ' }],
      [{ id: 'over', label: '読んだ数がこの本の上限を超える', tone: 'warning' }],
      [{ id: 'out', label: '表示する1行', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['total', 'allowed'], ['read', 'reported'], ['allowed', 'over'], ['reported', 'over'], ['over', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const snackBudgetDiagrams = {
  boundary: {
    summary: '予算120円では団子が同額でせんべいが予算より安いため、団子、せんべいの登録順で品名が出ます。',
    rows: [
      [{ id: 'budget', label: '実行例の予算', detail: '120円' }],
      [{ id: 'dango', label: '焼き団子', detail: '120円' }, { id: 'senbei', label: 'せんべい', detail: '80円' }, { id: 'tea', label: 'ほうじ茶', detail: '160円' }, { id: 'monaka', label: '最中', detail: '200円' }],
      [{ id: 'equal', label: '同額で入る', tone: 'success' }, { id: 'below', label: '安いので入る', tone: 'success' }, { id: 'overTea', label: '予算を超える', tone: 'warning' }, { id: 'overMonaka', label: '予算を超える', tone: 'warning' }],
      [{ id: 'first', label: '出力の1行目', detail: '焼き団子', tone: 'success' }, { id: 'second', label: '出力の2行目', detail: 'せんべい', tone: 'success' }],
    ],
    edges: [['budget', 'dango'], ['budget', 'senbei'], ['budget', 'tea'], ['budget', 'monaka'], ['dango', 'equal'], ['senbei', 'below'], ['tea', 'overTea'], ['monaka', 'overMonaka'], ['equal', 'first'], ['below', 'second']],
  },
  none: {
    summary: '79円ではいちばん安い80円のせんべいも買えないため、予算の入力は有効でも候補は0件です。',
    rows: [
      [{ id: 'budget', label: '実行例の予算', detail: '79円' }, { id: 'cheapest', label: '売店でいちばん安い品', detail: 'せんべい 80円' }],
      [{ id: 'gap', label: '最安値にも届かない', detail: '79円 ＜ 80円' }],
      [{ id: 'none', label: '買える品', detail: '0件' }],
      [{ id: 'out', label: '表示する1行', detail: '候補なし', tone: 'success' }],
    ],
    edges: [['budget', 'gap'], ['cheapest', 'gap'], ['gap', 'none'], ['none', 'out']],
  },
  validity: {
    summary: '0円は認められる予算の下端で候補なしになり、範囲外や整数に変えられない入力は入力エラーになります。',
    rows: [
      [{ id: 'zero', label: '予算の下端', detail: '0円' }, { id: 'invalid', label: '範囲外の数・整数にできない入力' }],
      [{ id: 'valid', label: '0〜10000の範囲内' }, { id: 'bad', label: '予算として扱えない', tone: 'warning' }],
      [{ id: 'cannotBuy', label: '0円で買える品は0件' }, { id: 'error', label: '表示する1行', detail: '入力エラー', tone: 'warning' }],
      [{ id: 'out', label: '表示する1行', detail: '候補なし', tone: 'success' }],
    ],
    edges: [['zero', 'valid'], ['invalid', 'bad'], ['valid', 'cannotBuy'], ['bad', 'error'], ['cannotBuy', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
