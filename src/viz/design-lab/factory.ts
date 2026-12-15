import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const factory = {
  lost: {
    summary: "川の札を見せても、返却案内だけ丘のままです。",
    rows: [
      [
        { id: "a1", label: "窓口", detail: "川を選ぶ", tone: "accent" },
      ],
      [
        { id: "b1", label: "札の作成", detail: "川を選択" },
        { id: "b2", label: "案内の作成", detail: "丘に固定" },
      ],
      [
        { id: "c1", label: "川の札", detail: "川/2", tone: "value" },
        { id: "c2", label: "丘の案内", detail: "丘の箱", tone: "warning" },
      ],
      [
        { id: "d1", label: "組み合わせ", detail: "川/2 → 丘の箱", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  sites: {
    summary: "札と案内を別々に選ぶと、選択箇所の片方だけを直し忘れる余地があります。",
    rows: [
      [
        { id: "a1", label: "窓口の設定", detail: "丘 または 川" },
      ],
      [
        { id: "b1", label: "札の分岐", detail: "2 通り" },
        { id: "b2", label: "案内の分岐", detail: "2 通り" },
      ],
      [
        { id: "c1", label: "丘の札に対して", detail: "丘の箱・川の箱" },
        { id: "c2", label: "川の札に対して", detail: "丘の箱・川の箱" },
      ],
      [
        { id: "d1", label: "4 通りの組", detail: "正しいのは 2 通り", tone: "accent" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  hook: {
    summary: "共通の発行手順から、札を作る一か所だけを派生クラスに任せます。",
    rows: [
      [
        { id: "a1", label: "Desk.Issue", detail: "2 枚を受け取る", tone: "accent" },
      ],
      [
        { id: "b1", label: "枚数の検査", detail: "1〜3 枚なら続ける" },
      ],
      [
        { id: "c1", label: "MakeTicket", detail: "札の種類を決める", tone: "reference" },
      ],
      [
        { id: "d1", label: "丘の担当", detail: "HillTicket" },
        { id: "d2", label: "川の担当", detail: "RiverTicket" },
      ],
      [
        { id: "e1", label: "共通の呼び方", detail: "Print に 2 を渡す" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["c1","d2"], ["d1","e1"], ["d2","e1"]],
  },
  trace: {
    title: "受付の実体と希望枚数を切り替える",
    summary: "呼び出し先は受付の実体で決まり、範囲外なら札を作りません。",
    rows: [
      [
        { id: "a1", label: "受付の実体", detail: "Hill", tone: "accent" },
      ],
      [
        { id: "b1", label: "Issue", detail: "2 枚、範囲内" },
      ],
      [
        { id: "c1", label: "呼び出す実装", detail: "Hill の MakeTicket" },
      ],
      [
        { id: "d1", label: "作られた札", detail: "HillTicket" },
      ],
      [
        { id: "e1", label: "結果", detail: "丘-2" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "丘では丘の札を作ります。", active: ["a1","b1","c1","d1"] },
      { note: "川に替えると生成先と印字が替わります。", active: ["a1","c1","d1","e1"], values: {"a1":"River","c1":"River の MakeTicket","d1":"RiverTicket","e1":"川/2"} },
      { note: "4 枚なら生成前に終了します。", active: ["b1","e1"], values: {"a1":"River","b1":"4 枚、範囲外","c1":"呼ばない","d1":"なし","e1":"見送り"} },
    ],
  },
  visibility: {
    summary: "窓口を使う人は発行を頼み、生成の呼び出しは発行手順の中に置きます。",
    rows: [
      [
        { id: "a1", label: "利用する人", detail: "Desk を通して依頼" },
      ],
      [
        { id: "b1", label: "公開された入口", detail: "Issue に希望を渡す" },
      ],
      [
        { id: "c1", label: "内部の手順", detail: "検査を通過", tone: "accent" },
      ],
      [
        { id: "d1", label: "protected", detail: "MakeTicket を呼ぶ" },
      ],
      [
        { id: "e1", label: "内部で使用", detail: "受け取った札に印字" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  kit: {
    summary: "一つの窓口から札と案内を取り出すと、選択は一回にまとまります。",
    rows: [
      [
        { id: "a1", label: "選択", detail: "RiverKit を渡す", tone: "accent" },
      ],
      [
        { id: "b1", label: "IKit", detail: "二つの作り方", tone: "reference" },
      ],
      [
        { id: "c1", label: "Ticket()", detail: "札を要求" },
        { id: "c2", label: "Guide()", detail: "案内を要求" },
      ],
      [
        { id: "d1", label: "RiverTicket", detail: "川/2" },
        { id: "d2", label: "RiverGuide", detail: "川の箱" },
      ],
      [
        { id: "e1", label: "組み合わせ", detail: "川/2 → 川の箱", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  change: {
    title: "丘の一式から川の一式へ替える",
    summary: "受付を変えずに、渡す一式だけで二つの品が替わります。",
    rows: [
      [
        { id: "a1", label: "渡すもの", detail: "HillKit", tone: "accent" },
      ],
      [
        { id: "b1", label: "札の取得元", detail: "HillKit" },
        { id: "b2", label: "案内の取得元", detail: "HillKit" },
      ],
      [
        { id: "c1", label: "Ticket()", detail: "HillTicket" },
        { id: "c2", label: "Guide()", detail: "HillGuide" },
      ],
      [
        { id: "d1", label: "印字", detail: "丘-2" },
        { id: "d2", label: "返却先", detail: "丘の箱" },
      ],
      [
        { id: "e1", label: "一組の出力", detail: "丘-2 → 丘の箱" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
    steps: [
      { note: "丘の一式が両方を作ります。", active: ["a1","b1","b2"] },
      { note: "川の一式を渡しました。二つの作成元を見てください。", active: ["b1","b2","c1","c2"], values: {"a1":"RiverKit","b1":"RiverKit","b2":"RiverKit","c1":"RiverTicket","c2":"RiverGuide","d1":"これから印字","d2":"これから確認","e1":"作成中"} },
      { note: "二つとも川の表記になりました。", active: ["d1","d2","e1"], values: {"a1":"RiverKit","b1":"RiverKit","b2":"RiverKit","c1":"RiverTicket","c2":"RiverGuide","d1":"川/2","d2":"川の箱","e1":"川/2 → 川の箱"} },
    ],
  },
  leak: {
    summary: "作り方をまとめても、実装内の取り違えを型だけでは検出できません。",
    rows: [
      [
        { id: "a1", label: "RiverKit", detail: "二つの戻り値を確認" },
      ],
      [
        { id: "b1", label: "ITicket", detail: "RiverTicket" },
        { id: "b2", label: "IGuide", detail: "HillGuide" },
      ],
      [
        { id: "c1", label: "型の検査", detail: "通る" },
        { id: "c2", label: "型の検査", detail: "通る" },
      ],
      [
        { id: "d1", label: "出力で照合", detail: "川/2 と丘の箱は不一致", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  axes: {
    summary: "窓口を増やす変更と、全窓口の品目を増やす変更では直す範囲が違います。",
    rows: [
      [
        { id: "a1", label: "今の一式", detail: "札と案内" },
      ],
      [
        { id: "b1", label: "林を加える", detail: "新しい場所" },
        { id: "b2", label: "地図を加える", detail: "新しい品目" },
      ],
      [
        { id: "c1", label: "林の札と案内", detail: "林の一式を追加" },
        { id: "c2", label: "IKit に地図", detail: "全ての一式を変更" },
      ],
      [
        { id: "d1", label: "既存の一式", detail: "そのまま使える", tone: "value" },
        { id: "d2", label: "既存の一式", detail: "地図の作り方が必要", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  choose: {
    summary: "変えたいものが決まると、発行手順と生成をどこで分けるかが見えます。",
    rows: [
      [
        { id: "a1", label: "繰り返す仕事", detail: "発行する", tone: "accent" },
      ],
      [
        { id: "b1", label: "札だけ替える", detail: "手順を受け継ぐ" },
        { id: "b2", label: "二つ一緒に替える", detail: "一式を渡す" },
      ],
      [
        { id: "c1", label: "MakeTicket", detail: "作る一手を上書き" },
        { id: "c2", label: "IKit", detail: "二つの生成を呼ぶ" },
      ],
      [
        { id: "d1", label: "Factory Method", detail: "今回の札" },
        { id: "d2", label: "Abstract Factory", detail: "今回の札と案内" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  grove: {
    summary: "林の受付でも、上限の確認は共通の発行手順に残ります。",
    rows: [
      [
        { id: "a1", label: "林の受付", detail: "Issue を呼ぶ" },
      ],
      [
        { id: "b1", label: "1 枚", detail: "範囲内" },
        { id: "b2", label: "4 枚", detail: "上限超過" },
      ],
      [
        { id: "c1", label: "GroveTicket", detail: "新しい札を作る" },
        { id: "c2", label: "早く戻る", detail: "作成なし" },
      ],
      [
        { id: "d1", label: "林・1", detail: "林の書式", tone: "success" },
        { id: "d2", label: "見送り", detail: "共通の返事" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  pair: {
    summary: "一式を受け取る側が場所を決め直さず、二つの値を一行につなぎます。",
    rows: [
      [
        { id: "a1", label: "Pair の引数", detail: "一式、3 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "札を作る", detail: "Ticket()" },
        { id: "b2", label: "案内を作る", detail: "Guide()" },
      ],
      [
        { id: "c1", label: "数を渡す", detail: "Print(3)" },
        { id: "c2", label: "場所を聞く", detail: "ReturnTo()" },
      ],
      [
        { id: "d1", label: "印字と場所", detail: "間に半角空白を一つ", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
