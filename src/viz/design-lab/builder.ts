import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const builder = {
  swap: {
    summary: "整数を入れ替えても呼び出しは通り、注文の意味だけが変わります。",
    rows: [
      [
        { id: "a1", label: "希望", detail: "シート 2 枚と袋 1 個" },
      ],
      [
        { id: "b1", label: "左に 2", detail: "右に 1" },
        { id: "b2", label: "左に 1", detail: "右に 2" },
      ],
      [
        { id: "c1", label: "シート 2 枚", detail: "袋 1 個" },
        { id: "c2", label: "シート 1 枚", detail: "袋 2 個", tone: "warning" },
      ],
      [
        { id: "d1", label: "組が有効", detail: "1 ≦ 2", tone: "success" },
        { id: "d2", label: "組が無効", detail: "2 ＞ 1", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  named: {
    summary: "引数に名前を付ければ、並びが変わっても役割をたどれます。",
    rows: [
      [
        { id: "a1", label: "呼び出し", detail: "役割を名前で指定", tone: "accent" },
      ],
      [
        { id: "b1", label: "bags に 1", detail: "先に書いてもよい" },
        { id: "b2", label: "sheets に 2", detail: "後で書いてもよい" },
      ],
      [
        { id: "c1", label: "袋", detail: "1 個" },
        { id: "c2", label: "シート", detail: "2 枚" },
      ],
      [
        { id: "d1", label: "注文", detail: "シート2枚 袋1個", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  stages: {
    summary: "枚数は最初に必要で、袋の指定を省いた場合は0個として完成します。",
    rows: [
      [
        { id: "a1", label: "開始", detail: "枚数 2 を渡す", tone: "accent" },
      ],
      [
        { id: "b1", label: "下書き", detail: "袋の初期値は 0" },
      ],
      [
        { id: "c1", label: "袋を省く", detail: "そのまま" },
        { id: "c2", label: "Bags(1)", detail: "1 個に更新" },
      ],
      [
        { id: "d1", label: "Build", detail: "2 枚と 0 個を検査" },
        { id: "d2", label: "Build", detail: "2 枚と 1 個を検査" },
      ],
      [
        { id: "e1", label: "注文 A", detail: "2 枚、0 個", tone: "success" },
        { id: "e2", label: "注文 B", detail: "2 枚、1 個", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e2"]],
  },
  chain: {
    summary: "Bags を通過しても、まだ同じ下書きを扱っています。",
    rows: [
      [
        { id: "a1", label: "draft", detail: "2 枚、0 個", tone: "accent" },
      ],
      [
        { id: "b1", label: "Bags(1)", detail: "袋の数を書き換える" },
      ],
      [
        { id: "c1", label: "return this", detail: "同じ下書きを返す" },
      ],
      [
        { id: "d1", label: "Build()", detail: "現在の組を検査" },
      ],
      [
        { id: "e1", label: "新しい Order", detail: "2 枚、1 個", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  copy: {
    title: "下書きと完成品を並べて変化を見る",
    summary: "先に完成した注文には、後から加えた袋が反映されません。",
    rows: [
      [
        { id: "a1", label: "下書き", detail: "2 枚、0 個", tone: "accent" },
      ],
      [
        { id: "b1", label: "呼び出し", detail: "最初の Build" },
      ],
      [
        { id: "c1", label: "先の完成品", detail: "2 枚、0 個" },
        { id: "c2", label: "次の完成品", detail: "未作成" },
      ],
      [
        { id: "d1", label: "観察", detail: "先の注文を確定" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d1"]],
    steps: [
      { note: "最初の注文が袋なしで完成します。", active: ["a1","b1","c1"] },
      { note: "袋を指定しても、変わるのは下書きだけです。", active: ["a1","b1"], values: {"a1":"2 枚、1 個","b1":"Bags(1)","d1":"先の注文は変化なし"} },
      { note: "次の Build で別の注文を作ります。", active: ["b1","c2","d1"], values: {"a1":"2 枚、1 個","b1":"2 回目の Build","c2":"2 枚、1 個","d1":"袋は先が 0、次が 1"} },
    ],
  },
  rules: {
    summary: "枚数だけでは決まらない袋の上限を、二つの値がそろう時点で調べます。",
    rows: [
      [
        { id: "a1", label: "下書き", detail: "枚数と袋", tone: "accent" },
      ],
      [
        { id: "b1", label: "枚数の条件", detail: "1 以上 3 以下" },
        { id: "b2", label: "袋の条件", detail: "0 以上、枚数以下" },
      ],
      [
        { id: "c1", label: "両方の結果", detail: "一つでも外れるか" },
      ],
      [
        { id: "d1", label: "外れる", detail: "例外を知らせる", tone: "warning" },
        { id: "d2", label: "両方通過", detail: "Order を返す", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"], ["c1","d2"]],
  },
  retry: {
    title: "完成できない注文を直してもう一度試す",
    summary: "同じ下書きで袋を一つ減らすと、完成直前の判定が変わります。",
    rows: [
      [
        { id: "a1", label: "シート", detail: "2 枚で固定", tone: "accent" },
      ],
      [
        { id: "b1", label: "Bags に指定", detail: "3 個" },
      ],
      [
        { id: "c1", label: "上限の比較", detail: "3 ＞ 2" },
      ],
      [
        { id: "d1", label: "Build", detail: "例外" },
      ],
      [
        { id: "e1", label: "次の状態", detail: "下書きだけ残る" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "3 個は多すぎます。注文はまだ作られません。", active: ["b1","c1","d1"] },
      { note: "同じ下書きの袋の数を 2 に直します。", active: ["b1","c1"], values: {"b1":"2 個","c1":"2 ≦ 2","d1":"再試行の前","e1":"下書きは 2 枚、2 個"} },
      { note: "再び Build すると、枚数も袋も条件内です。", active: ["c1","d1","e1"], values: {"b1":"2 個","c1":"2 ≦ 2","d1":"成功","e1":"完成 2枚 2個"} },
    ],
  },
  sum: {
    summary: "袋の数を足し続けると、指定を直すつもりでも前より増えます。",
    rows: [
      [
        { id: "a1", label: "初回の希望", detail: "袋 3 個", tone: "accent" },
      ],
      [
        { id: "b1", label: "次の指定", detail: "袋 2 個" },
      ],
      [
        { id: "c1", label: "置き換え", detail: "2" },
        { id: "c2", label: "加算", detail: "3 ＋ 2" },
      ],
      [
        { id: "d1", label: "2 個に修正", detail: "2 枚に収まる", tone: "success" },
        { id: "d2", label: "5 個に増加", detail: "再び上限を超える", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"]],
  },
  bypass: {
    summary: "ビルダー内の検査は、完成品を直接作る呼び出しには届きません。",
    rows: [
      [
        { id: "a1", label: "作りたい組", detail: "1 枚と袋 2 個", tone: "accent" },
      ],
      [
        { id: "b1", label: "下書きを使う", detail: "Build へ" },
        { id: "b2", label: "直接作る", detail: "new Order へ" },
      ],
      [
        { id: "c1", label: "検査あり", detail: "2 ＞ 1" },
        { id: "c2", label: "検査を通らない", detail: "そのまま格納", tone: "warning" },
      ],
      [
        { id: "d1", label: "見送り", detail: "完成品なし" },
        { id: "d2", label: "不正な注文", detail: "1 枚と 2 個", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  prototype: {
    summary: "完成した見本を起点にする場合と、聞き取りから始める場合を比べます。",
    rows: [
      [
        { id: "a1", label: "次の注文", detail: "どこから始める？" },
      ],
      [
        { id: "b1", label: "完成した見本", detail: "2 枚、袋 1 個" },
        { id: "b2", label: "枚数を聞く", detail: "2 枚" },
      ],
      [
        { id: "c1", label: "見本から写す", detail: "袋だけ変更" },
        { id: "c2", label: "下書きへ", detail: "袋を選択" },
      ],
      [
        { id: "d1", label: "検査する場所", detail: "変更後を確認" },
        { id: "d2", label: "検査する場所", detail: "Build で確認" },
      ],
      [
        { id: "e1", label: "目指す組", detail: "2 枚、袋 2 個", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  border: {
    summary: "袋だけを変え、許す最小と最大の内外を試します。",
    rows: [
      [
        { id: "a1", label: "シート 2 枚", detail: "袋の範囲は 0〜2" },
      ],
      [
        { id: "b1", label: "下端の前後", detail: "−1 と 0" },
        { id: "b2", label: "上端の前後", detail: "2 と 3" },
      ],
      [
        { id: "c1", label: "−1 は負", detail: "0 は省略と同じ" },
        { id: "c2", label: "2 は枚数と同じ", detail: "3 は枚数超え" },
      ],
      [
        { id: "d1", label: "不可 → 完成", detail: "下端は含む", tone: "warning" },
        { id: "d2", label: "完成 → 不可", detail: "上端も含む", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  clear: {
    summary: "0個の指定で下書きを消し直しても、先の完成品には2個残ります。",
    rows: [
      [
        { id: "a1", label: "下書き", detail: "3 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "袋を 2 個", detail: "最初の Build" },
      ],
      [
        { id: "c1", label: "注文 A を保管", detail: "3 枚と 2 個", tone: "value" },
        { id: "c2", label: "下書きを変更", detail: "袋を 0 個" },
      ],
      [
        { id: "d1", label: "注文 A を読む", detail: "2 個のまま" },
        { id: "d2", label: "次の Build", detail: "注文 B は 0 個" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
