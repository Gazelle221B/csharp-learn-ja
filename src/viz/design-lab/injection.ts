import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const injection = {
  moving: {
    summary: "受付が直接時計を読むと、同じ希望を試しても時刻で答えが変わります。",
    rows: [
      [
        { id: "a1", label: "同じ質問", detail: "今は受け付ける？" },
      ],
      [
        { id: "b1", label: "開園後の試行", detail: "16 時" },
        { id: "b2", label: "閉園後の試行", detail: "17 時" },
      ],
      [
        { id: "c1", label: "16 ＜ 17", detail: "真" },
        { id: "c2", label: "17 ＜ 17", detail: "偽" },
      ],
      [
        { id: "d1", label: "受付", detail: "できる" },
        { id: "d2", label: "受付", detail: "終了" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  feed: {
    summary: "時刻を選ぶ役を呼び出す側に移し、受付には読み取る方法を渡します。",
    rows: [
      [
        { id: "a1", label: "試す側", detail: "16 を選ぶ", tone: "accent" },
      ],
      [
        { id: "b1", label: "時計の代役", detail: "呼ばれると 16 を返す", tone: "reference" },
      ],
      [
        { id: "c1", label: "Desk の中", detail: "readHour を呼ぶ" },
      ],
      [
        { id: "d1", label: "閉園判定", detail: "16 ＜ 17", tone: "value" },
      ],
      [
        { id: "e1", label: "返事", detail: "True", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  edge: {
    title: "時計を閉園の前後に合わせる",
    summary: "17時ちょうどは受け付けません。比較する時刻を一つずつ進めます。",
    rows: [
      [
        { id: "a1", label: "引数で渡す関数", detail: "16 を返す", tone: "accent" },
      ],
      [
        { id: "b1", label: "Open の呼び出し", detail: "readHour()" },
      ],
      [
        { id: "c1", label: "読み取った時刻", detail: "16 時", tone: "value" },
      ],
      [
        { id: "d1", label: "比較", detail: "16 ＜ 17" },
      ],
      [
        { id: "e1", label: "結果", detail: "True" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "16 時を返す関数なら受け付けます。", active: ["a1","b1","c1"] },
      { note: "17 時になると比較結果が変わります。", active: ["c1","d1","e1"], values: {"a1":"17 を返す","c1":"17 時","d1":"17 ＜ 17","e1":"False"} },
      { note: "18 時も終了です。時刻の値だけを変えています。", active: ["c1","d1","e1"], values: {"a1":"18 を返す","c1":"18 時","d1":"18 ＜ 17","e1":"False"} },
    ],
  },
  contract: {
    summary: "時計の種類を知らない受付から、実際に使う読み取り先をたどります。",
    rows: [
      [
        { id: "a1", label: "受付", detail: "いま何時？" },
      ],
      [
        { id: "b1", label: "IClock", detail: "Hour を一度呼ぶ", tone: "accent" },
      ],
      [
        { id: "c1", label: "本番を想定", detail: "時刻を読む実装" },
        { id: "c2", label: "例で使う代役", detail: "FixedHour" },
      ],
      [
        { id: "d1", label: "時刻が変わる", detail: "呼ぶ時刻による" },
        { id: "d2", label: "時刻を固定", detail: "設定した 16", tone: "value" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"]],
  },
  record: {
    summary: "通知を記録に置き換え、受付から渡された中身を後から読みます。",
    rows: [
      [
        { id: "a1", label: "希望", detail: "2 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "Desk.Lend", detail: "時間と枚数を検査" },
      ],
      [
        { id: "c1", label: "send に渡す", detail: "貸出2枚" },
      ],
      [
        { id: "d1", label: "log.Add", detail: "末尾へ追加", tone: "reference" },
      ],
      [
        { id: "e1", label: "後から読む", detail: "1 件、貸出2枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  reject: {
    title: "二つの希望と通知の記録",
    summary: "4枚を断った後も記録が1件のままかを確認します。",
    rows: [
      [
        { id: "a1", label: "受付順", detail: "1 回目", tone: "accent" },
      ],
      [
        { id: "b1", label: "時計", detail: "16 時", tone: "value" },
        { id: "b2", label: "希望", detail: "2 枚", tone: "reference" },
      ],
      [
        { id: "c1", label: "条件", detail: "両方を満たす" },
      ],
      [
        { id: "d1", label: "通知", detail: "貸出2枚 を追加" },
      ],
      [
        { id: "e1", label: "記録", detail: "1 件" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "16 時で 2 枚なら通知が 1 件増えます。", active: ["b1","b2","c1","d1"] },
      { note: "次は 4 枚です。時刻は同じでも枚数が上限を超えます。", active: ["b2","c1","d1","e1"], values: {"a1":"2 回目","b2":"4 枚","c1":"上限を超える","d1":"追加しない"} },
    ],
  },
  count: {
    summary: "件数だけでは、どの枚数を知らせたかまでは区別できません。",
    rows: [
      [
        { id: "a1", label: "受け付けた希望", detail: "2 枚" },
      ],
      [
        { id: "b1", label: "正常な通知", detail: "貸出2枚" },
        { id: "b2", label: "誤った通知", detail: "貸出3枚", tone: "warning" },
      ],
      [
        { id: "c1", label: "件数を読む", detail: "1 件" },
        { id: "c2", label: "件数を読む", detail: "1 件" },
      ],
      [
        { id: "d1", label: "内容も照合", detail: "2 枚で一致", tone: "success" },
        { id: "d2", label: "内容も照合", detail: "3 枚で不一致", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  scope: {
    summary: "記録を各回で作り直すと、前の受付の通知が混ざりません。",
    rows: [
      [
        { id: "a1", label: "試す時刻", detail: "16 → 17 → 16" },
      ],
      [
        { id: "b1", label: "毎回新しい記録", detail: "開始時は常に 0", tone: "accent" },
        { id: "b2", label: "同じ記録を共用", detail: "前の合計を引き継ぐ" },
      ],
      [
        { id: "c1", label: "16 時", detail: "1 件" },
        { id: "c2", label: "16 時", detail: "1 件" },
      ],
      [
        { id: "d1", label: "17 時", detail: "0 件" },
        { id: "d2", label: "17 時", detail: "1 件残る", tone: "warning" },
      ],
      [
        { id: "e1", label: "16 時", detail: "1 件" },
        { id: "e2", label: "16 時", detail: "計 2 件", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e2"]],
  },
  route: {
    summary: "必要な時計を渡す経路と、利用時に取りに行く経路を比較します。",
    rows: [
      [
        { id: "a1", label: "時刻の用意", detail: "16 時の時計を選択", tone: "accent" },
      ],
      [
        { id: "b1", label: "引数で渡す", detail: "受付を作るとき" },
        { id: "b2", label: "案内所へ登録", detail: "共通の置き場へ" },
      ],
      [
        { id: "c1", label: "Desk が持つ", detail: "時計への参照" },
        { id: "c2", label: "Desk が問い合わせる", detail: "登録先に時計を要求" },
      ],
      [
        { id: "d1", label: "Open", detail: "手元の時計を読む" },
        { id: "d2", label: "Open", detail: "取得した時計を読む" },
      ],
      [
        { id: "e1", label: "結果", detail: "16 時、受付可", tone: "value" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  miss: {
    summary: "時計が用意されないまま使う失敗は、仕組みによって発見する場所が違います。",
    rows: [
      [
        { id: "a1", label: "時計の設定を忘れたら", detail: "必須の引数と登録を比較", tone: "accent" },
      ],
      [
        { id: "b1", label: "必須引数", detail: "引数なしで作成" },
        { id: "b2", label: "登録方式", detail: "受付だけ作成" },
      ],
      [
        { id: "c1", label: "コンパイル時", detail: "引数が足りない", tone: "warning" },
        { id: "c2", label: "問い合わせ時", detail: "登録が見つからない" },
      ],
      [
        { id: "d1", label: "作成箇所へ", detail: "渡し方を直す" },
        { id: "d2", label: "登録箇所へ", detail: "未登録時の扱いを確認" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  read: {
    summary: "開いたときに一度だけ読むと、閉園後も古い時刻を使い続けます。",
    rows: [
      [
        { id: "a1", label: "16 時に作成", detail: "同じ受付を使い続ける" },
      ],
      [
        { id: "b1", label: "数を保存", detail: "16" },
        { id: "b2", label: "読む関数を保存", detail: "呼ぶと現在の変数を読む" },
      ],
      [
        { id: "c1", label: "17 時へ", detail: "保存した数は 16", tone: "accent" },
        { id: "c2", label: "変数を 17 に更新", detail: "関数が 17 を返す" },
      ],
      [
        { id: "d1", label: "古い判定", detail: "True", tone: "warning" },
        { id: "d2", label: "その都度判定", detail: "False", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  trail: {
    summary: "在庫切れを挟んでも、通知には実際に渡した枚数だけが受付順に残ります。",
    rows: [
      [
        { id: "a1", label: "開始", detail: "棚 3、記録は空", tone: "value" },
      ],
      [
        { id: "b1", label: "0 枚希望", detail: "範囲外、記録は空" },
      ],
      [
        { id: "c1", label: "2 枚希望", detail: "棚 1、記録 2" },
      ],
      [
        { id: "d1", label: "2 枚希望", detail: "不足、記録 2 のまま", tone: "warning" },
      ],
      [
        { id: "e1", label: "1 枚希望", detail: "棚 0、記録 2 → 1", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
