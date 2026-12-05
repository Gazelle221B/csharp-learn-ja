import type { ConceptDiagram } from '../reference/concept-diagram';

export const inkDiagrams = {
  fiveAndThree: {
    summary: '青 5 mL と透明 3 mL を合わせた 8 mL のうち、青が占める部分を百分率にすると 62.5% になります。',
    rows: [
      [{ id: 'blue', label: '青', detail: '5 mL', tone: 'reference' }, { id: 'clear', label: '透明', detail: '3 mL' }],
      [{ id: 'all', label: '混ぜた液の全体', detail: '5 + 3 = 8 mL' }],
      [{ id: 'part', label: '全体のうち青の部分', detail: '5 / 8' }],
      [{ id: 'percent', label: '全体を 100 とする', detail: '62.5%' }],
      [{ id: 'out', label: '小数点以下 1 桁で表示', detail: '青 62.5%', tone: 'success' }],
    ],
    edges: [['blue', 'all'], ['clear', 'all'], ['all', 'part'], ['part', 'percent'], ['percent', 'out']],
  },
  rounding: {
    summary: '青 1 mL と透明 15 mL の場合は百分率が 6.25% になり、小数第 2 位で四捨五入して 6.3% と表示します。',
    rows: [
      [{ id: 'blue', label: '青', detail: '1 mL', tone: 'reference' }, { id: 'clear', label: '透明', detail: '15 mL' }],
      [{ id: 'all', label: '混ぜた液の全体', detail: '1 + 15 = 16 mL' }],
      [{ id: 'percent', label: '青の占める百分率', detail: '1 / 16 × 100 = 6.25' }],
      [{ id: 'round', label: '小数第 2 位は 5', detail: '6.25 → 6.3', tone: 'accent' }],
      [{ id: 'out', label: '小数点以下 1 桁で表示', detail: '青 6.3%', tone: 'success' }],
    ],
    edges: [['blue', 'all'], ['clear', 'all'], ['all', 'percent'], ['percent', 'round'], ['round', 'out']],
  },
  limits: {
    summary: '問題文の下限である青 0 mL と透明 0 mL は個別の範囲内でも、合計が 0 なので入力エラーになります。',
    rows: [
      [{ id: 'blue', label: '青', detail: '0 mL' }, { id: 'clear', label: '透明', detail: '0 mL' }],
      [{ id: 'blueRange', label: '0 以上 1000 以下', detail: '範囲内' }, { id: 'clearRange', label: '0 以上 1000 以下', detail: '範囲内' }],
      [{ id: 'sum', label: '合計', detail: '0 + 0 = 0 mL' }],
      [{ id: 'rule', label: '合計は 1 以上', detail: '満たさない', tone: 'warning' }],
      [{ id: 'out', label: '表示する 1 行', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['blue', 'blueRange'], ['clear', 'clearRange'], ['blueRange', 'sum'], ['clearRange', 'sum'], ['sum', 'rule'], ['rule', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const stockDiagrams = {
  sevenSets: {
    summary: '台紙 18 枚とリボン 7 本から 7 組を作ると、リボンがなくなり、残った台紙だけでは次の 1 組を作れません。',
    rows: [
      [{ id: 'paper', label: 'paper', detail: '台紙 18 枚' }, { id: 'ribbon', label: 'ribbon', detail: 'リボン 7 本' }],
      [{ id: 'pair', label: '1 組に必要な材料', detail: '台紙 1 枚 ＋ リボン 1 本' }],
      [{ id: 'used', label: '7 組に入る材料', detail: '台紙 7 枚 ＋ リボン 7 本' }],
      [{ id: 'paperLeft', label: '台紙の残り', detail: '11 枚' }, { id: 'ribbonLeft', label: 'リボンの残り', detail: '0 本', tone: 'warning' }],
      [{ id: 'out', label: '両方そろう最大の組数', detail: '工作セット 7 組', tone: 'success' }],
    ],
    edges: [['paper', 'pair'], ['ribbon', 'pair'], ['pair', 'used'], ['used', 'paperLeft'], ['used', 'ribbonLeft'], ['paperLeft', 'out'], ['ribbonLeft', 'out']],
  },
  noPaper: {
    summary: '項目の順番が逆でも台紙は 0 枚、リボンは 9 本と読み取れ、台紙がないので 1 組もそろいません。',
    rows: [
      [{ id: 'first', label: '先の項目', detail: 'ribbon: 9' }, { id: 'second', label: '後の項目', detail: 'paper: 0' }],
      [{ id: 'ribbon', label: 'リボン', detail: '9 本' }, { id: 'paper', label: '台紙', detail: '0 枚' }],
      [{ id: 'pair', label: '1 組に必要な材料', detail: '台紙 1 枚 ＋ リボン 1 本' }],
      [{ id: 'missing', label: '台紙がそろわない', detail: '作れる組は 0', tone: 'warning' }],
      [{ id: 'out', label: '範囲内の在庫として表示', detail: '工作セット 0 組', tone: 'success' }],
    ],
    edges: [['first', 'ribbon'], ['second', 'paper'], ['ribbon', 'pair'], ['paper', 'pair'], ['pair', 'missing'], ['missing', 'out']],
  },
  quotedNumber: {
    summary: '実行例の paper の値は引用符付きの文字列なので、リボンが整数でも材料の個数として受け付けられません。',
    rows: [
      [{ id: 'paper', label: 'paper の値', detail: '"8"', code: true }, { id: 'ribbon', label: 'ribbon の値', detail: '3', code: true }],
      [{ id: 'string', label: '引用符付き', detail: '文字列', tone: 'warning' }, { id: 'number', label: '引用符なし', detail: '整数' }],
      [{ id: 'rule', label: '両方とも整数が必要', detail: 'paper が条件に合わない', tone: 'warning' }],
      [{ id: 'out', label: '組数の代わりに表示', detail: '入力エラー', tone: 'warning' }],
    ],
    edges: [['paper', 'string'], ['ribbon', 'number'], ['string', 'rule'], ['number', 'rule'], ['rule', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const drawDiagrams = {
  threeCorners: {
    summary: '3 コーナーで 3 回引く実行例では、同じ道具から順に 3、1、1 が出て、重なった 1 も別々の回として表示します。',
    rows: [
      [{ id: 'corners', label: 'コーナー数 3', detail: '番号 1・2・3' }, { id: 'draws', label: '引く回数 3', detail: '3 回分を表示' }],
      [{ id: 'tool', label: '最初に作った同じ道具', detail: 'シード 42' }],
      [{ id: 'first', label: '1 回目', detail: '3' }],
      [{ id: 'second', label: '2 回目', detail: '1' }],
      [{ id: 'third', label: '3 回目', detail: '1', tone: 'accent' }],
      [{ id: 'repeat', label: '同じ番号が続く', detail: '2 回目も 3 回目も表示', tone: 'success' }],
    ],
    edges: [['corners', 'tool'], ['draws', 'tool'], ['tool', 'first'], ['first', 'second'], ['second', 'third'], ['third', 'repeat']],
  },
  oneCorner: {
    summary: 'コーナーが 1 つなら選ばれる番号は毎回 1 になり、2 回引く指定に合わせて 2 行の結果が並びます。',
    rows: [
      [{ id: 'corner', label: 'コーナー数', detail: '1' }],
      [{ id: 'available', label: '選べる番号', detail: '1 だけ' }],
      [{ id: 'first', label: '1 回目の結果', detail: '1 回目: 1', tone: 'success' }],
      [{ id: 'second', label: '2 回目の結果', detail: '2 回目: 1', tone: 'success' }],
      [{ id: 'end', label: '引く回数は 2', detail: 'ここで表示がそろう' }],
    ],
    edges: [['corner', 'available'], ['available', 'first'], ['first', 'second'], ['second', 'end']],
  },
  bounds: {
    summary: '問題文の上限であるコーナー数 8 と回数 5 は受け付けられ、番号の範囲と出力する回数は別々に決まります。',
    rows: [
      [{ id: 'corners', label: 'コーナー数', detail: '8' }, { id: 'draws', label: '引く回数', detail: '5' }],
      [{ id: 'cornerRange', label: '1 以上 8 以下', detail: '上限を含む', tone: 'success' }, { id: 'drawRange', label: '1 以上 5 以下', detail: '上限を含む', tone: 'success' }],
      [{ id: 'number', label: '出てよい番号', detail: '1 から 8' }, { id: 'lines', label: '結果の行数', detail: '5 行' }],
      [{ id: 'same', label: '番号が重なっても', detail: '5 回分をそのまま表示' }],
    ],
    edges: [['corners', 'cornerRange'], ['draws', 'drawRange'], ['cornerRange', 'number'], ['drawRange', 'lines'], ['number', 'same'], ['lines', 'same']],
  },
} satisfies Record<string, ConceptDiagram>;
