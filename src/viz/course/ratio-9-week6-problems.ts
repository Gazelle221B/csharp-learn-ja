import type { ConceptDiagram } from '../reference/concept-diagram';

export const guestListDiagrams = {
  names: {
    summary: '例1の3行はそれぞれ名前があるため1人ずつに対応し、3人を合わせた受付人数になります。',
    rows: [
      [{ id: 'sakura', label: '1行目', detail: 'さくら' }, { id: 'ren', label: '2行目', detail: 'れん' }, { id: 'aoi', label: '3行目', detail: 'あおい' }],
      [{ id: 'sakuraName', label: '名前がある', detail: 'さくら' }, { id: 'renName', label: '名前がある', detail: 'れん' }, { id: 'aoiName', label: '名前がある', detail: 'あおい' }],
      [{ id: 'one', label: '数える', detail: '1人' }, { id: 'two', label: '数える', detail: '1人' }, { id: 'three', label: '数える', detail: '1人' }],
      [{ id: 'total', label: '名前のある行数', detail: '1 + 1 + 1 = 3' }],
      [{ id: 'out', label: '標準出力の1行', detail: '受付: 3 人', code: true, tone: 'success' }],
    ],
    edges: [['sakura', 'sakuraName'], ['ren', 'renName'], ['aoi', 'aoiName'], ['sakuraName', 'one'], ['renName', 'two'], ['aoiName', 'three'], ['one', 'total'], ['two', 'total'], ['three', 'total'], ['total', 'out']],
  },
  empty: {
    summary: '例2ではguests.txt自体はありますが中に行がなく、名前のある行も0行なので受付は0人になります。',
    rows: [
      [{ id: 'file', label: '例2の入力', detail: 'guests.txt はある' }],
      [{ id: 'inside', label: 'ファイルの中', detail: '内容は空' }],
      [{ id: 'names', label: '名前のある行', detail: '0行' }],
      [{ id: 'out', label: '標準出力の1行', detail: '受付: 0 人', code: true, tone: 'success' }],
    ],
    edges: [['file', 'inside'], ['inside', 'names'], ['names', 'out']],
  },
  missing: {
    summary: '例3は空の名簿を読む場合と違いguests.txtがなく、人数の表示へ進まずファイルがありませんの1行で終了します。',
    rows: [
      [{ id: 'input', label: '例3の入力', detail: 'guests.txt がない', tone: 'warning' }],
      [{ id: 'rule', label: 'ファイルがない場合', detail: '決められた案内を表示' }],
      [{ id: 'out', label: '標準出力の1行', detail: 'ファイルがありません', tone: 'warning' }],
      [{ id: 'end', label: '終了', detail: '人数の行は表示しない' }],
    ],
    edges: [['input', 'rule'], ['rule', 'out'], ['out', 'end']],
  },
} satisfies Record<string, ConceptDiagram>;

export const restockDiagrams = {
  choices: {
    summary: '例1の折り紙は3個から10個まで7個不足し、のりは目標より多く、はさみは目標と同じなので、発注に残るのは折り紙だけです。',
    rows: [
      [{ id: 'paper', label: '折り紙', detail: '現在3・目標10' }, { id: 'glue', label: 'のり', detail: '現在8・目標5' }, { id: 'scissors', label: 'はさみ', detail: '現在4・目標4' }],
      [{ id: 'short', label: '目標より少ない', detail: '3 < 10' }, { id: 'extra', label: '目標より多い', detail: '8 > 5' }, { id: 'equal', label: '目標と同じ', detail: '4 = 4' }],
      [{ id: 'seven', label: '不足分を発注', detail: '10 − 3 = 7' }, { id: 'noGlue', label: '不足なし', detail: '発注に書かない' }, { id: 'noScissors', label: '不足なし', detail: '発注に書かない' }],
      [{ id: 'order', label: 'order.csv のデータ行', detail: '折り紙,7', code: true }],
      [{ id: 'out', label: '発注品目の表示', detail: '発注: 1 品目', code: true, tone: 'success' }],
    ],
    edges: [['paper', 'short'], ['glue', 'extra'], ['scissors', 'equal'], ['short', 'seven'], ['extra', 'noGlue'], ['equal', 'noScissors'], ['seven', 'order'], ['order', 'out']],
  },
  header: {
    summary: '例2はstock.csvに見出ししかなく、発注と除外はともに0でも、order.csvには見出しを保存します。',
    rows: [
      [{ id: 'file', label: 'stock.csv', detail: 'name,current,target', code: true }],
      [{ id: 'rows', label: '見出しの次のデータ', detail: '0行' }],
      [{ id: 'order', label: '発注する品目', detail: '0品目' }, { id: 'skip', label: '除外する行', detail: '0行' }],
      [{ id: 'saved', label: 'order.csv に残す見出し', detail: 'name,order', code: true }, { id: 'out', label: '標準出力', detail: '発注: 0 品目\n除外: 0 行', code: true, tone: 'success' }],
    ],
    edges: [['file', 'rows'], ['rows', 'order'], ['rows', 'skip'], ['order', 'saved'], ['order', 'out'], ['skip', 'out']],
  },
  missing: {
    summary: '例3は入力のstock.csvがないので、発注書を作る流れへ進まず、案内だけを表示してorder.csvに触れずに終了します。',
    rows: [
      [{ id: 'file', label: '例3の入力', detail: 'stock.csv がない', tone: 'warning' }],
      [{ id: 'rule', label: '入力がない場合の決まり', detail: '案内だけを表示' }],
      [{ id: 'out', label: '標準出力', detail: 'ファイルがありません', tone: 'warning' }, { id: 'saved', label: 'order.csv', detail: '出力ファイルに触れない' }],
      [{ id: 'end', label: '終了', detail: '発注数・除外数の表示なし' }],
    ],
    edges: [['file', 'rule'], ['rule', 'out'], ['rule', 'saved'], ['out', 'end'], ['saved', 'end']],
  },
} satisfies Record<string, ConceptDiagram>;

export const boothDiagrams = {
  merge: {
    summary: '例1の輪投げの300円と400円は同じ売り場の700円にまとまり、金魚の400円と合わせて1100円になり、保存順は輪投げ、金魚です。',
    rows: [
      [{ id: 'first', label: '最初のデータ行', detail: '輪投げ・100円・3個' }, { id: 'second', label: '次のデータ行', detail: '金魚・200円・2個' }, { id: 'third', label: '最後のデータ行', detail: '輪投げ・100円・4個' }],
      [{ id: 'sale1', label: 'この行の金額', detail: '100 × 3 = 300' }, { id: 'sale2', label: 'この行の金額', detail: '200 × 2 = 400' }, { id: 'sale3', label: 'この行の金額', detail: '100 × 4 = 400' }],
      [{ id: 'ring', label: '同じ輪投げへ', detail: '300 + 400 = 700' }, { id: 'fish', label: '金魚へ', detail: '400' }],
      [{ id: 'firstOut', label: '初めに現れた売り場', detail: '輪投げ,700', code: true }, { id: 'secondOut', label: '次に現れた売り場', detail: '金魚,400', code: true }],
      [{ id: 'total', label: '全売り場の金額', detail: '700 + 400 = 1100' }],
      [{ id: 'out', label: '合計の表示', detail: '合計: 1100 円', code: true, tone: 'success' }],
    ],
    edges: [['first', 'sale1'], ['second', 'sale2'], ['third', 'sale3'], ['sale1', 'ring'], ['sale2', 'fish'], ['sale3', 'ring'], ['ring', 'firstOut'], ['fish', 'secondOut'], ['firstOut', 'total'], ['secondOut', 'total'], ['total', 'out']],
  },
  header: {
    summary: '例2では売り上げデータが0行なので売り場も除外行もなく、report.csvの見出しと合計0円・除外0行をそれぞれ残します。',
    rows: [
      [{ id: 'file', label: 'sales.csv', detail: 'booth,price,quantity', code: true }],
      [{ id: 'rows', label: '見出しの次のデータ', detail: '0行' }],
      [{ id: 'booths', label: '報告する売り場', detail: '0件' }, { id: 'skipped', label: '除外する行', detail: '0行' }],
      [{ id: 'saved', label: 'report.csv に残す見出し', detail: 'booth,total', code: true }, { id: 'out', label: '標準出力', detail: '合計: 0 円\n除外: 0 行', code: true, tone: 'success' }],
    ],
    edges: [['file', 'rows'], ['rows', 'booths'], ['rows', 'skipped'], ['booths', 'saved'], ['booths', 'out'], ['skipped', 'out']],
  },
  missing: {
    summary: '例3はsales.csvがないため集計と報告書の保存へ進まず、案内1行を表示してreport.csvに触れずに終了します。',
    rows: [
      [{ id: 'input', label: '例3の入力', detail: 'sales.csv がない', tone: 'warning' }],
      [{ id: 'rule', label: '入力がない場合の決まり', detail: '案内だけを表示' }],
      [{ id: 'out', label: '標準出力', detail: 'ファイルがありません', tone: 'warning' }, { id: 'saved', label: 'report.csv', detail: '出力ファイルに触れない' }],
      [{ id: 'end', label: '終了', detail: '合計・除外の表示なし' }],
    ],
    edges: [['input', 'rule'], ['rule', 'out'], ['rule', 'saved'], ['out', 'end'], ['saved', 'end']],
  },
} satisfies Record<string, ConceptDiagram>;
