import type { ConceptDiagram } from '../reference/concept-diagram';

export const week1Diagrams = {
  compare: {
    summary: '同じ4を二つの式で比べると、hasSeatはtrue、isFullはfalseになり、その順でTrueとFalseを表示します。',
    rows: [
      [{ id: 'seats', label: '残りの席', detail: 'remaining = 4', code: true }],
      [{ id: 'some', label: '席があるか', detail: '4 > 0 → true', code: true }, { id: 'full', label: '満席か', detail: '4 == 0 → false', code: true }],
      [{ id: 'hasSeat', label: 'hasSeat', detail: 'true', code: true }, { id: 'isFull', label: 'isFull', detail: 'false', code: true }],
      [{ id: 'first', label: '表示の1行目', detail: 'True', code: true, tone: 'success' }, { id: 'second', label: '表示の2行目', detail: 'False', code: true, tone: 'success' }],
    ],
    edges: [['seats', 'some'], ['seats', 'full'], ['some', 'hasSeat'], ['full', 'isFull'], ['hasSeat', 'first'], ['isFull', 'second']],
  },
  assignment: {
    summary: '席数が4のとき、=で0を入れると席数が変わり、==で0と比べると席数は4のままfalseという答えができます。',
    rows: [
      [{ id: 'before', label: 'どちらも残り4席', detail: 'remaining = 4', code: true }],
      [{ id: 'assign', label: '値を入れる', detail: 'remaining = 0;', code: true }, { id: 'check', label: '値を比べる', detail: 'remaining == 0', code: true }],
      [{ id: 'changed', label: '席数が変わる', detail: 'remaining は 0' }, { id: 'answer', label: '比較の答えができる', detail: 'false', code: true }],
      [{ id: 'kept', label: '席数はそのまま', detail: 'remaining は 4' }],
    ],
    edges: [['before', 'assign'], ['before', 'check'], ['assign', 'changed'], ['check', 'answer'], ['answer', 'kept']],
  },
  reception: {
    summary: '席数が3ならif、0ならelseの案内を表示し、どちらの道も囲みの外にある工作受付の表示へ戻ります。',
    rows: [
      [{ id: 'three', label: '元の値', detail: 'remaining = 3', code: true }, { id: 'zero', label: '試す値', detail: 'remaining = 0', code: true }],
      [{ id: 'can', label: '席がある', detail: '3 > 0 → true', code: true }, { id: 'cannot', label: '席がない', detail: '0 > 0 → false', code: true }],
      [{ id: 'if', label: 'if の中', detail: '受付できます' }, { id: 'else', label: 'else の中', detail: '次の回をご案内します' }],
      [{ id: 'end', label: '囲みの外・最後の表示', detail: '工作受付', tone: 'success' }],
    ],
    edges: [['three', 'can'], ['zero', 'cannot'], ['can', 'if'], ['cannot', 'else'], ['if', 'end'], ['else', 'end']],
  },
  paper: {
    summary: '紙が5枚なら0枚の条件を通過して5枚以下で止まり、最後の準備済みの案内には進みません。',
    rows: [
      [{ id: 'start', label: '紙の在庫', detail: 'paper = 5', code: true }],
      [{ id: 'zero', label: '最初の比較', detail: '5 == 0 → false', code: true }],
      [{ id: 'few', label: '次の比較', detail: '5 <= 5 → true', code: true }],
      [{ id: 'out', label: '選んだ案内', detail: '残りわずか', tone: 'success' }, { id: 'skip', label: '選ばれない囲み', detail: '準備済み' }],
    ],
    edges: [['start', 'zero'], ['zero', 'few'], ['few', 'out']],
  },
  order: {
    summary: '同じ0枚でも、0との比較を先に置けば補充が必要になり、5以下の比較を先に置けば残りわずかになります。',
    rows: [
      [{ id: 'paper', label: '比べる在庫', detail: 'paper = 0', code: true }],
      [{ id: 'zero', label: 'コードの順番', detail: '0 == 0 → true', code: true }, { id: 'few', label: '5以下を先にした場合', detail: '0 <= 5 → true', code: true }],
      [{ id: 'replenish', label: '先に選ばれた案内', detail: '補充が必要', tone: 'success' }, { id: 'low', label: '先に選ばれた案内', detail: '残りわずか', tone: 'warning' }],
      [{ id: 'skipFew', label: '次の囲みは実行しない', detail: '残りわずか' }, { id: 'skipZero', label: '次の囲みは実行しない', detail: '補充が必要' }],
    ],
    edges: [['paper', 'zero'], ['paper', 'few'], ['zero', 'replenish'], ['few', 'low'], ['replenish', 'skipFew'], ['low', 'skipZero']],
  },
  paperBoundary: {
    summary: '紙が0、1、5、6枚の四つを並べると、1枚と5枚だけが同じ案内へ集まります。',
    rows: [
      [{ id: 'zero', label: '0枚' }, { id: 'one', label: '1枚' }, { id: 'five', label: '5枚' }, { id: 'six', label: '6枚' }],
      [{ id: 'empty', label: '0枚に等しい' }, { id: 'within', label: '0枚ではなく5枚以下' }, { id: 'above', label: '5枚より多い' }],
      [{ id: 'replenish', label: '補充が必要' }, { id: 'low', label: '残りわずか' }, { id: 'ready', label: '準備済み' }],
    ],
    edges: [['zero', 'empty'], ['one', 'within'], ['five', 'within'], ['six', 'above'], ['empty', 'replenish'], ['within', 'low'], ['above', 'ready']],
  },
  material: {
    summary: '材料が紙なら紙の行で折り紙の机が選ばれ、deskを通じてその文字列が表示されます。',
    rows: [
      [{ id: 'material', label: '選んだ材料', detail: 'material = "紙"', code: true }],
      [{ id: 'paper', label: '一致した行', detail: '"紙"', code: true }, { id: 'string', label: '選ばれない行', detail: '"ひも"', code: true }, { id: 'fallback', label: '選ばれない行', detail: '_', code: true }],
      [{ id: 'answer', label: '式が作る値', detail: '折り紙の机' }],
      [{ id: 'desk', label: '値を入れる変数', detail: 'desk' }],
      [{ id: 'out', label: '表示', detail: '折り紙の机', tone: 'success' }],
    ],
    edges: [['material', 'paper'], ['paper', 'answer'], ['answer', 'desk'], ['desk', 'out']],
  },
  fallback: {
    summary: '木と両端に空白のある紙は、どちらも用意された材料名に一致せず、_の相談カウンターへ進みます。',
    rows: [
      [{ id: 'wood', label: '未登録の名前', detail: '"木"', code: true }, { id: 'space', label: '両端に空白', detail: '" 紙 "', code: true }],
      [{ id: 'noWood', label: '一致しない', detail: '紙・ひも以外' }, { id: 'noSpace', label: '一致しない', detail: '"紙" とは違う', code: true }],
      [{ id: 'fallback', label: 'ほかの名前を受け持つ行', detail: '_', code: true }],
      [{ id: 'out', label: 'どちらも同じ案内', detail: '相談カウンター', tone: 'success' }],
    ],
    edges: [['wood', 'noWood'], ['space', 'noSpace'], ['noWood', 'fallback'], ['noSpace', 'fallback'], ['fallback', 'out']],
  },
  hours: {
    summary: 'メソッドに16を渡すと、10時以上はtrue、16時未満はfalseになり、戻ったfalseで受付時間外の案内が選ばれます。',
    rows: [
      [{ id: 'call', label: '時刻を渡す', detail: 'IsReceptionOpen(16)', code: true }],
      [{ id: 'left', label: '左の比較', detail: '16 >= 10 → true', code: true }, { id: 'right', label: '右の比較', detail: '16 < 16 → false', code: true }],
      [{ id: 'both', label: '両方そろうか', detail: 'true && false → false', code: true }],
      [{ id: 'return', label: '呼び出し元の if に返る', detail: 'false', code: true }],
      [{ id: 'out', label: 'else の表示', detail: '受付時間外', tone: 'success' }],
    ],
    edges: [['call', 'left'], ['call', 'right'], ['left', 'both'], ['right', 'both'], ['both', 'return'], ['return', 'out']],
  },
  hourBoundary: {
    summary: '10時と15時は二つの比較を通って同じ受付中の案内へ集まり、16時は16時未満の比較で外れます。',
    rows: [
      [{ id: 'ten', label: '10時' }, { id: 'fifteen', label: '15時' }, { id: 'sixteen', label: '16時' }],
      [{ id: 'leftTen', label: '10時以上', detail: 'true', code: true }, { id: 'leftFifteen', label: '10時以上', detail: 'true', code: true }, { id: 'leftSixteen', label: '10時以上', detail: 'true', code: true }],
      [{ id: 'rightTen', label: '16時未満', detail: 'true', code: true }, { id: 'rightFifteen', label: '16時未満', detail: 'true', code: true }, { id: 'rightSixteen', label: '16時未満', detail: 'false', code: true }],
      [{ id: 'open', label: '受付中', detail: 'true', code: true, tone: 'success' }, { id: 'closed', label: '受付時間外', detail: 'false', code: true }],
    ],
    edges: [['ten', 'leftTen'], ['fifteen', 'leftFifteen'], ['sixteen', 'leftSixteen'], ['leftTen', 'rightTen'], ['leftFifteen', 'rightFifteen'], ['leftSixteen', 'rightSixteen'], ['rightTen', 'open'], ['rightFifteen', 'open'], ['rightSixteen', 'closed']],
  },
} satisfies Record<string, ConceptDiagram>;
