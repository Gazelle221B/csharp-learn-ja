import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const responsibility = {
  pile: {
    summary: "棚の決まりと札の表現を同じ受付が引き受けると、別々の要望がそこへ集まります。",
    rows: [
      [
        { id: "a1", label: "係から", detail: "貸出上限を変更" },
        { id: "a2", label: "広報から", detail: "札を短くしたい" },
      ],
      [
        { id: "b1", label: "Desk.Lend", detail: "一つの処理に合流", tone: "accent" },
      ],
      [
        { id: "c1", label: "棚を変える", detail: "Left と Given", tone: "value" },
        { id: "c2", label: "文字を作る", detail: "枚数と残り", tone: "reference" },
      ],
      [
        { id: "d1", label: "返事", detail: "貸出2枚 残り1枚" },
      ],
    ],
    edges: [["a1","b1"], ["a2","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d1"]],
  },
  reset: {
    title: "2 回の貸出の間に何が増えたか",
    summary: "画面を初期表示に戻すために在庫を書き換え、同じ棚から4枚貸した記録になります。",
    rows: [
      [
        { id: "a1", label: "受付の操作", detail: "開けた直後", tone: "accent" },
      ],
      [
        { id: "b1", label: "Left", detail: "3 枚", tone: "value" },
        { id: "b2", label: "Given", detail: "0 枚", tone: "reference" },
      ],
      [
        { id: "c1", label: "記録を足す", detail: "3 ＋ 0" },
      ],
      [
        { id: "d1", label: "開けたときと比較", detail: "合計 3 枚" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"]],
    steps: [
      { note: "開けた時点では全て棚にあります。", active: ["a1","b1","b2"] },
      { note: "渡した分が棚から移ります。", active: ["b1","b2","c1"], values: {"a1":"2 枚貸す","b1":"1 枚","b2":"2 枚","c1":"1 ＋ 2"} },
      { note: "外から残りを 3 に戻すと、合計が 5 になります。", active: ["a1","b1","c1","d1"], values: {"a1":"Left に 3 を代入","b2":"2 枚","c1":"3 ＋ 2","d1":"合計 5 枚"} },
      { note: "次の組にも 2 枚渡せてしまいます。", active: ["b1","b2","d1"], values: {"a1":"もう 2 枚貸す","b1":"1 枚","b2":"4 枚","c1":"1 ＋ 4","d1":"合計 5 枚"} },
    ],
  },
  limit: {
    summary: "記録の合計を比べると、2回目の貸出より先におかしくなったと分かります。",
    rows: [
      [
        { id: "a1", label: "最初の 3 枚", detail: "2 枚手渡した直後" },
      ],
      [
        { id: "b1", label: "正しい棚", detail: "残り 1 枚" },
        { id: "b2", label: "書き換えた棚", detail: "残り 3 枚", tone: "warning" },
      ],
      [
        { id: "c1", label: "貸出済み 2 枚", detail: "1 ＋ 2" },
        { id: "c2", label: "貸出済み 2 枚", detail: "3 ＋ 2" },
      ],
      [
        { id: "d1", label: "合計 3", detail: "変化なし", tone: "success" },
        { id: "d2", label: "合計 5", detail: "2 枚増えた", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  split: {
    summary: "棚から返った数を受けて、札が返事を組み立てます。",
    rows: [
      [
        { id: "a1", label: "希望", detail: "2 枚" },
      ],
      [
        { id: "b1", label: "Shelf.Take", detail: "受け付けて減らす", tone: "accent" },
      ],
      [
        { id: "c1", label: "戻り値", detail: "2 枚", tone: "value" },
        { id: "c2", label: "Left を読む", detail: "1 枚", tone: "reference" },
      ],
      [
        { id: "d1", label: "Ticket.Print", detail: "渡す数と残りを使う" },
      ],
      [
        { id: "e1", label: "印字", detail: "貸出2枚 残り1枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d1"], ["d1","e1"]],
  },
  access: {
    summary: "棚の外から読める値と、棚の中でしかできない更新を分けます。",
    rows: [
      [
        { id: "a1", label: "棚に頼む二つの仕事", detail: "外からの利用", tone: "accent" },
      ],
      [
        { id: "b1", label: "Left を読む", detail: "残りを知りたい" },
        { id: "b2", label: "Take を呼ぶ", detail: "2 枚ほしい" },
      ],
      [
        { id: "c1", label: "読み取り", detail: "値は変わらない" },
        { id: "c2", label: "条件を確認", detail: "希望と在庫を比較" },
      ],
      [
        { id: "d1", label: "表示へ", detail: "今の残り" },
        { id: "d2", label: "棚の内部だけ", detail: "Left を更新" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  words: {
    summary: "印字だけを短くしても、残りの値は同じです。",
    rows: [
      [
        { id: "a1", label: "棚からの答え", detail: "渡す 2 枚、残り 1 枚", tone: "value" },
      ],
      [
        { id: "b1", label: "従来の札", detail: "文章を作る" },
        { id: "b2", label: "短い札", detail: "数字を並べる" },
      ],
      [
        { id: "c1", label: "貸出2枚 残り1枚", detail: "2 と 1 を使用" },
        { id: "c2", label: "2 → 1", detail: "2 と 1 を使用" },
      ],
      [
        { id: "d1", label: "次の棚", detail: "どちらも 1 枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  tree: {
    summary: "場所ごとに印字の種類を増やすと、組ごとの派生クラスが増えます。",
    rows: [
      [
        { id: "a1", label: "受付", detail: "場所を選ぶ" },
      ],
      [
        { id: "b1", label: "丘の受付", detail: "2 書式" },
        { id: "b2", label: "川の受付", detail: "2 書式" },
      ],
      [
        { id: "c1", label: "丘・長文と丘・短文", detail: "2 種類" },
        { id: "c2", label: "川・長文と川・短文", detail: "2 種類" },
      ],
      [
        { id: "d1", label: "書式を 1 種追加", detail: "丘用と川用が必要", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  share: {
    title: "丘と川から一つの棚を見る",
    summary: "二つの窓口から同じ棚が見えるため、川では丘に渡した分が減っています。",
    rows: [
      [
        { id: "a1", label: "受付の呼び出し", detail: "1 回目", tone: "accent" },
      ],
      [
        { id: "b1", label: "丘", detail: "2 枚希望" },
        { id: "b2", label: "川", detail: "待機" },
      ],
      [
        { id: "c1", label: "共用の棚", detail: "3 枚", tone: "value" },
      ],
      [
        { id: "d1", label: "手渡し", detail: "丘 2枚" },
      ],
      [
        { id: "e1", label: "更新後", detail: "1 枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "丘の処理後は残り 1 枚です。", active: ["b1","c1","d1"] },
      { note: "川から見ても 1 枚。2 枚は渡せません。", active: ["b2","c1","d1"], values: {"a1":"2 回目","b1":"待機","b2":"2 枚希望","c1":"1 枚","d1":"川 0枚"} },
      { note: "川が 1 枚に変えると、棚は空になります。", active: ["b2","c1","d1","e1"], values: {"a1":"3 回目","b1":"待機","b2":"1 枚希望","c1":"1 枚","d1":"川 1枚","e1":"0 枚"} },
    ],
  },
  two: {
    summary: "川だけに新しい棚を渡すと、川の最初の2枚も通ってしまいます。",
    rows: [
      [
        { id: "a1", label: "別々に作成", detail: "new Shelf が 2 回", tone: "accent" },
      ],
      [
        { id: "b1", label: "丘の棚", detail: "3 枚" },
        { id: "b2", label: "川の棚", detail: "3 枚" },
      ],
      [
        { id: "c1", label: "丘へ 2 枚", detail: "残り 1 枚" },
        { id: "c2", label: "川へ 2 枚", detail: "残り 1 枚" },
      ],
      [
        { id: "d1", label: "合計 4 枚貸出", detail: "現物は 3 枚", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  promise: {
    summary: "印字の担当を替えるときも、渡された枚数を変えない約束を守ります。",
    rows: [
      [
        { id: "a1", label: "印字への依頼", detail: "受け取るのは 2", tone: "accent" },
      ],
      [
        { id: "b1", label: "長い書式", detail: "枚数をそのまま付ける" },
        { id: "b2", label: "不適切な書式", detail: "1 を足してしまう", tone: "warning" },
      ],
      [
        { id: "c1", label: "貸出2枚", detail: "読んだ人も 2 枚", tone: "success" },
        { id: "c2", label: "川-3", detail: "読んだ人は 3 枚", tone: "warning" },
      ],
      [
        { id: "d1", label: "照合するもの", detail: "棚が渡した 2 枚" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  guard: {
    summary: "受付条件を満たさないときは、更新に届く前に0枚で戻ります。",
    rows: [
      [
        { id: "a1", label: "残り 1 枚", detail: "2 通りの希望" },
      ],
      [
        { id: "b1", label: "希望 2 枚", detail: "残りを超える" },
        { id: "b2", label: "希望 1 枚", detail: "残りと同じ" },
      ],
      [
        { id: "c1", label: "手渡し 0", detail: "更新なし" },
        { id: "c2", label: "手渡し 1", detail: "1 を引く" },
      ],
      [
        { id: "d1", label: "残り 1 枚", detail: "次へ", tone: "value" },
        { id: "d2", label: "残り 0 枚", detail: "次へ", tone: "value" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  print: {
    summary: "共用棚から一度だけ受け取り、成功した側だけが書式を呼びます。",
    rows: [
      [
        { id: "a1", label: "Issue", detail: "一組の希望", tone: "accent" },
      ],
      [
        { id: "b1", label: "棚の処理", detail: "Take を 1 回" },
      ],
      [
        { id: "c1", label: "0 が返る", detail: "印字を呼ばない" },
        { id: "c2", label: "正の数が返る", detail: "印字に数を渡す" },
      ],
      [
        { id: "d1", label: "見送り", detail: "固定の返事" },
        { id: "d2", label: "場所別の札", detail: "選んだ関数の結果" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
