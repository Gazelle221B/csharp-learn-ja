import type { ConceptDiagram } from '../reference/concept-diagram';

export const patternsDiagrams = {
  typeInt: {
    summary: "Describe に42と-7を渡すと、42は負の整数の条件を通らず整数の行へ進み、-7は先に負の整数の行で決まります。",
    rows: [
      [{ id: "r0c0", label: "o", detail: "42" }, { id: "r0c1", label: "o", detail: "-7" }],
      [{ id: "r1c0", label: "null か", detail: "違う" }, { id: "r1c1", label: "null か", detail: "違う" }],
      [{ id: "r2c0", label: "int n かつ n < 0", detail: "false" }, { id: "r2c1", label: "int n かつ n < 0", detail: "true" }],
      [{ id: "r3c0", label: "次の int の行", detail: "一致" }, { id: "r3c1", label: "ここで結果が決まる", detail: "負の整数" }],
      [{ id: "r4c0", label: "結果", detail: "整数", tone: "success" }, { id: "r4c1", label: "以降は調べない", detail: "int の行へ進まない" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r3c0","r4c0"], ["r3c1","r4c1"]],
  },
  typeString: {
    summary: "Describe は hello が文字列と分かったときだけ s に取り出し、長さ5を結果へ組み込みます。",
    rows: [
      [{ id: "r0c0", label: "渡される値", detail: "hello" }],
      [{ id: "r1c0", label: "null の行", detail: "当てはまらない" }],
      [{ id: "r2c0", label: "二つの int の行", detail: "当てはまらない" }],
      [{ id: "r3c0", label: "string s の行", detail: "s = hello" }],
      [{ id: "r4c0", label: "s.Length を読む", detail: "5" }],
      [{ id: "r5c0", label: "返す文字列", detail: "文字列(5)", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r1c0","r2c0"], ["r2c0","r3c0"], ["r3c0","r4c0"], ["r4c0","r5c0"]],
  },
  typeFallback: {
    summary: "同じ配列の3.5・null・文字xは、それぞれ double・null・最後の_の行で結果が決まります。",
    rows: [
      [{ id: "r0c0", label: "入力", detail: "3.5" }, { id: "r0c1", label: "入力", detail: "null" }, { id: "r0c2", label: "入力", detail: "文字 x" }],
      [{ id: "r1c0", label: "null の行", detail: "不一致" }, { id: "r1c1", label: "null の行", detail: "一致" }, { id: "r1c2", label: "null の行", detail: "不一致" }],
      [{ id: "r2c0", label: "int と string", detail: "不一致" }, { id: "r2c1", label: "結果が決まる", detail: "null" }, { id: "r2c2", label: "int と string", detail: "不一致" }],
      [{ id: "r3c0", label: "double の行", detail: "一致" }, { id: "r3c1", label: "以降", detail: "調べない" }, { id: "r3c2", label: "double の行", detail: "不一致" }],
      [{ id: "r4c0", label: "結果", detail: "小数", tone: "success" }, { id: "r4c1", label: "結果", detail: "null", tone: "success" }, { id: "r4c2", label: "最後の _", detail: "その他", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r0c2","r1c2"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r1c2","r2c2"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r2c2","r3c2"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r3c2","r4c2"]],
  },
  score: {
    summary: "実行例の95・80・65・30は上からの比較で順に優・良・可・不可へ分かれ、最初に合った行で止まります。",
    rows: [
      [{ id: "r0c0", label: "score", detail: "95" }, { id: "r0c1", label: "score", detail: "80" }, { id: "r0c2", label: "score", detail: "65" }, { id: "r0c3", label: "score", detail: "30" }],
      [{ id: "r1c0", label: "90以上", detail: "一致 → 優" }, { id: "r1c1", label: "90以上", detail: "不一致" }, { id: "r1c2", label: "90以上", detail: "不一致" }, { id: "r1c3", label: "90以上", detail: "不一致" }],
      [{ id: "r2c0", label: "結果確定", detail: "優" }, { id: "r2c1", label: "70以上90未満", detail: "一致 → 良" }, { id: "r2c2", label: "70以上90未満", detail: "不一致" }, { id: "r2c3", label: "70以上90未満", detail: "不一致" }],
      [{ id: "r3c0", label: "後ろは調べない", detail: "優" }, { id: "r3c1", label: "結果確定", detail: "良" }, { id: "r3c2", label: "50以上70未満", detail: "一致 → 可" }, { id: "r3c3", label: "50以上70未満", detail: "不一致" }],
      [{ id: "r4c0", label: "表示", detail: "95: 優", tone: "success" }, { id: "r4c1", label: "表示", detail: "80: 良", tone: "success" }, { id: "r4c2", label: "表示", detail: "65: 可", tone: "success" }, { id: "r4c3", label: "最後の _", detail: "30: 不可", tone: "warning" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r0c2","r1c2"], ["r0c3","r1c3"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r1c2","r2c2"], ["r1c3","r2c3"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r2c2","r3c2"], ["r2c3","r3c3"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r3c2","r4c2"], ["r3c3","r4c3"]],
  },
  notOr: {
    summary: "text は int に一致しないので not int が真になり、文字bは五つの母音のどれにも一致しないのでFalseになります。",
    rows: [
      [{ id: "r0c0", label: "value", detail: "文字列 text" }, { id: "r0c1", label: "c", detail: "文字 b" }],
      [{ id: "r1c0", label: "調べる型・値", detail: "int" }, { id: "r1c1", label: "or で並べた候補", detail: "a ／ e ／ i ／ o ／ u" }],
      [{ id: "r2c0", label: "一致するか", detail: "false" }, { id: "r2c1", label: "どれかに一致するか", detail: "false" }],
      [{ id: "r3c0", label: "not で反転", detail: "true" }, { id: "r3c1", label: "反転はしない", detail: "false" }],
      [{ id: "r4c0", label: "if の中へ進む", detail: "value は int ではない", tone: "success" }, { id: "r4c1", label: "表示", detail: "母音: False", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r3c0","r4c0"], ["r3c1","r4c1"]],
  },
  shipping: {
    summary: "A-1は会員なので最初の行、A-2は最後の行、A-3は50000以上の行で送料が決まり、後ろの条件は使いません。",
    rows: [
      [{ id: "r0c0", label: "A-1", detail: "Total 12000 ／ 会員" }, { id: "r0c1", label: "A-2", detail: "Total 3000 ／ 非会員" }, { id: "r0c2", label: "A-3", detail: "Total 60000 ／ 非会員" }],
      [{ id: "r1c0", label: "会員か", detail: "一致 → 0円" }, { id: "r1c1", label: "会員か", detail: "不一致" }, { id: "r1c2", label: "会員か", detail: "不一致" }],
      [{ id: "r2c0", label: "結果確定", detail: "0円" }, { id: "r2c1", label: "50000以上", detail: "不一致" }, { id: "r2c2", label: "50000以上", detail: "一致 → 0円" }],
      [{ id: "r3c0", label: "後ろは調べない", detail: "10000以上にも合う" }, { id: "r3c1", label: "10000以上", detail: "不一致" }, { id: "r3c2", label: "後ろは調べない", detail: "10000以上にも合う" }],
      [{ id: "r4c0", label: "表示へ", detail: "送料 0 円", tone: "success" }, { id: "r4c1", label: "最後の _", detail: "送料 800 円", tone: "success" }, { id: "r4c2", label: "表示へ", detail: "送料 0 円", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r0c2","r1c2"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r1c2","r2c2"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r2c2","r3c2"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r3c2","r4c2"]],
  },
  position: {
    summary: "Point(0,5) は record の X・Y の順に比べられ、原点には合わず、Xが0の次の行でY軸の上になります。",
    rows: [
      [{ id: "r0c0", label: "point", detail: "X = 0 ／ Y = 5" }],
      [{ id: "r1c0", label: "分解と同じ順番", detail: "(0, 5)" }],
      [{ id: "r2c0", label: "(0, 0) と比べる", detail: "Y が違う → 不一致" }],
      [{ id: "r3c0", label: "(0, _) と比べる", detail: "X は0 ／ Y は何でもよい" }],
      [{ id: "r4c0", label: "最初に一致した行", detail: "(0, _)" }],
      [{ id: "r5c0", label: "where の値", detail: "Y 軸の上", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r1c0","r2c0"], ["r2c0","r3c0"], ["r3c0","r4c0"], ["r4c0","r5c0"]],
  },
  janken: {
    summary: "Janken の三つの呼び出しは、勝つ組・同じ手・残りの組の順に調べられ、それぞれ別の行で結果が決まります。",
    rows: [
      [{ id: "r0c0", label: "1人目／2人目", detail: "グー ／ チョキ" }, { id: "r0c1", label: "1人目／2人目", detail: "パー ／ パー" }, { id: "r0c2", label: "1人目／2人目", detail: "グー ／ パー" }],
      [{ id: "r1c0", label: "勝つ3組のどれか", detail: "一致" }, { id: "r1c1", label: "勝つ3組のどれか", detail: "不一致" }, { id: "r1c2", label: "勝つ3組のどれか", detail: "不一致" }],
      [{ id: "r2c0", label: "ここで結果確定", detail: "1人目の勝ち" }, { id: "r2c1", label: "a == b", detail: "一致" }, { id: "r2c2", label: "a == b", detail: "不一致" }],
      [{ id: "r3c0", label: "以降は調べない", detail: "同じ手の行へ進まない" }, { id: "r3c1", label: "ここで結果確定", detail: "あいこ" }, { id: "r3c2", label: "最後の _", detail: "2人目の勝ち" }],
      [{ id: "r4c0", label: "戻り値", detail: "1 人目の勝ち", tone: "success" }, { id: "r4c1", label: "戻り値", detail: "あいこ", tone: "success" }, { id: "r4c2", label: "戻り値", detail: "2 人目の勝ち", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r0c2","r1c2"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r1c2","r2c2"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r2c2","r3c2"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r3c2","r4c2"]],
  },
  listExact: {
    summary: "空・7だけ・1と2の配列はそれぞれ長さと中身の条件で最初の三つの行に一致し、その後の行は使いません。",
    rows: [
      [{ id: "r0c0", label: "配列", detail: "[]" }, { id: "r0c1", label: "配列", detail: "[7]" }, { id: "r0c2", label: "配列", detail: "[1, 2]" }],
      [{ id: "r1c0", label: "[] に一致するか", detail: "一致" }, { id: "r1c1", label: "[] に一致するか", detail: "不一致" }, { id: "r1c2", label: "[] に一致するか", detail: "不一致" }],
      [{ id: "r2c0", label: "ここで決まる", detail: "空" }, { id: "r2c1", label: "[var only]", detail: "only = 7" }, { id: "r2c2", label: "[var only]", detail: "要素が2個 → 不一致" }],
      [{ id: "r3c0", label: "後ろへ進まない", detail: "終了" }, { id: "r3c1", label: "ここで決まる", detail: "1 個だけ(7)" }, { id: "r3c2", label: "[1, 2]", detail: "個数も値も一致" }],
      [{ id: "r4c0", label: "結果", detail: "空", tone: "success" }, { id: "r4c1", label: "結果", detail: "1 個だけ(7)", tone: "success" }, { id: "r4c2", label: "結果", detail: "ちょうど 1, 2", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r0c2","r1c2"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r1c2","r2c2"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r2c2","r3c2"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r3c2","r4c2"]],
  },
  listEnds: {
    summary: "9・8・9では先頭と末尾がともに9なので両端が同じ行に一致し、1〜5では両端が異なるため残り4個を取り出す行へ進みます。",
    rows: [
      [{ id: "r0c0", label: "配列", detail: "[9, 8, 9]" }, { id: "r0c1", label: "配列", detail: "[1, 2, 3, 4, 5]" }],
      [{ id: "r1c0", label: "先頭を取り出す", detail: "first = 9" }, { id: "r1c1", label: "先頭を取り出す", detail: "first = 1" }],
      [{ id: "r2c0", label: "末尾を取り出す", detail: "last = 9" }, { id: "r2c1", label: "末尾を取り出す", detail: "last = 5" }],
      [{ id: "r3c0", label: "first == last", detail: "true" }, { id: "r3c1", label: "first == last", detail: "false → 次の行" }],
      [{ id: "r4c0", label: "その場で結果確定", detail: "両端が同じ(9)" }, { id: "r4c1", label: "rest へ残りを取り出す", detail: "[2, 3, 4, 5]" }],
      [{ id: "r5c0", label: "返す文字列", detail: "両端が同じ(9)", tone: "success" }, { id: "r5c1", label: "返す文字列", detail: "先頭 1、残り 4 個", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c1","r1c1"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r3c0","r4c0"], ["r3c1","r4c1"], ["r4c0","r5c0"], ["r4c1","r5c1"]],
  },
  word: {
    summary: "word の ab を二つの文字として調べると、先頭がaで残りが任意の1文字という形に合うのでTrueになります。",
    rows: [
      [{ id: "r0c0", label: "word", detail: "ab" }],
      [{ id: "r1c0", label: "位置0", detail: "a" }, { id: "r1c1", label: "位置1", detail: "b" }],
      [{ id: "r2c0", label: "パターンの先頭", detail: "a と等しい" }, { id: "r2c1", label: "パターンの次", detail: "_ は何でもよい" }],
      [{ id: "r3c0", label: "全体の長さ", detail: "2文字で一致" }],
      [{ id: "r4c0", label: "is の結果", detail: "true" }],
      [{ id: "r5c0", label: "表示", detail: "True", tone: "success" }],
    ],
    edges: [["r0c0","r1c0"], ["r0c0","r1c1"], ["r1c0","r2c0"], ["r1c1","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c0"], ["r3c0","r4c0"], ["r4c0","r5c0"]],
  },
  combined: {
    summary: "実用例の注文の条件は、Order であること、注文額が10000以上、購入者の会員の印がtrueの三つをまとめて確かめます。",
    rows: [
      [{ id: "r0c0", label: "調べる値", detail: "o" }],
      [{ id: "r1c0", label: "型の確認", detail: "Order" }],
      [{ id: "r2c0", label: "金額を読む", detail: "Total" }, { id: "r2c1", label: "購入者を読む", detail: "Customer" }],
      [{ id: "r3c0", label: "金額の条件", detail: ">= 10000" }, { id: "r3c1", label: "購入者の印の条件", detail: "IsMember: true" }],
      [{ id: "r4c0", label: "両方が一致した行", detail: "優良な注文" }],
      [{ id: "r5c0", label: "最初に一致すれば", detail: "ここで結果を返す" }],
    ],
    edges: [["r0c0","r1c0"], ["r1c0","r2c0"], ["r1c0","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r3c0","r4c0"], ["r3c1","r4c0"], ["r4c0","r5c0"]],
  },
  orderIs: {
    summary: "is の実用例では、Order と金額の条件に合った場合だけ order に取り出され、if の中で Id を読めます。",
    rows: [
      [{ id: "r0c0", label: "調べる値", detail: "obj" }],
      [{ id: "r1c0", label: "型と中身を確認", detail: "Order ／ Total > 0" }],
      [{ id: "r2c0", label: "条件が一致", detail: "order に取り出す", tone: "value" }, { id: "r2c1", label: "不一致・null", detail: "if の中へ進まない" }],
      [{ id: "r3c0", label: "if の中", detail: "order.Id を読める" }, { id: "r3c1", label: "条件の外", detail: "order.Id を読まない" }],
      [{ id: "r4c0", label: "一致した場合の表示", detail: "その注文の Id" }],
    ],
    edges: [["r0c0","r1c0"], ["r1c0","r2c0"], ["r1c0","r2c1"], ["r2c0","r3c0"], ["r2c1","r3c1"], ["r3c0","r4c0"]],
  },
} satisfies Record<string, ConceptDiagram>;
