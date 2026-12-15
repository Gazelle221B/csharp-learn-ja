import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const requirements = {
  scene: {
    summary: "受付係が答えを出すまでに、棚の残りと一組の希望を突き合わせます。",
    rows: [
      [
        { id: "a1", label: "昼休みの受付", detail: "先頭の一組が到着", tone: "accent" },
      ],
      [
        { id: "b1", label: "棚を見る", detail: "残り 2 枚", tone: "value" },
        { id: "b2", label: "代表に聞く", detail: "希望 3 枚", tone: "reference" },
      ],
      [
        { id: "c1", label: "判断する人", detail: "受付係" },
      ],
      [
        { id: "d1", label: "目の前の問い", detail: "何枚渡す？" },
        { id: "d2", label: "次の組の問い", detail: "何枚残る？" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"], ["c1","d2"]],
  },
  fork: {
    summary: "足りないときだけ、部分貸出と一括貸出で結果が分かれます。",
    rows: [
      [
        { id: "a1", label: "棚に 2 枚", detail: "希望は 3 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "一部でも渡す", detail: "小さい方を取る" },
        { id: "b2", label: "全部そろえて渡す", detail: "希望と残りを比較" },
      ],
      [
        { id: "c1", label: "小さい方", detail: "2 と 3 なら 2", tone: "value" },
        { id: "c2", label: "判定", detail: "3 ≦ 2 は偽", tone: "reference" },
      ],
      [
        { id: "d1", label: "手渡し", detail: "2 枚" },
        { id: "d2", label: "手渡し", detail: "0 枚" },
      ],
      [
        { id: "e1", label: "次の組へ", detail: "残り 0 枚", tone: "warning" },
        { id: "e2", label: "次の組へ", detail: "残り 2 枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e2"]],
  },
  blind: {
    summary: "在庫が足りる例だけを見せると、二つの解釈を見分けられません。",
    rows: [
      [
        { id: "a1", label: "希望だけ変更", detail: "3 枚 → 2 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "部分貸出", detail: "小さい方を選ぶ" },
        { id: "b2", label: "一括貸出", detail: "2 ≦ 2 は真" },
      ],
      [
        { id: "c1", label: "渡す 2 枚", detail: "残り 0 枚", tone: "value" },
        { id: "c2", label: "渡す 2 枚", detail: "残り 0 枚", tone: "value" },
      ],
      [
        { id: "d1", label: "結果が重なる", detail: "どちらの決まりでも同じ", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  scope: {
    summary: "受付の一往復を切り出します。返却までの出来事は今回の観察に含めません。",
    rows: [
      [
        { id: "a1", label: "来園", detail: "希望枚数を伝える" },
      ],
      [
        { id: "b1", label: "今回の開始", detail: "棚の残りを読む", tone: "accent" },
      ],
      [
        { id: "c1", label: "判定", detail: "枚数を確認し、棚と比較" },
      ],
      [
        { id: "d1", label: "今回の終了", detail: "返事と残りを確認", tone: "success" },
      ],
      [
        { id: "e1", label: "後で扱う", detail: "広場で使う" },
        { id: "e2", label: "後で扱う", detail: "返却箱へ戻す" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"], ["d1","e2"]],
  },
  priority: {
    summary: "希望4枚は在庫も超えています。先にどちらを聞くかで返事が変わります。",
    rows: [
      [
        { id: "a1", label: "希望 4 枚", detail: "残り 2 枚" },
      ],
      [
        { id: "b1", label: "上限から", detail: "4 ＞ 3", tone: "accent" },
        { id: "b2", label: "在庫から", detail: "4 ＞ 2" },
      ],
      [
        { id: "c1", label: "枚数を確認", detail: "希望を聞き直す", tone: "value" },
        { id: "c2", label: "不足", detail: "戻ってくるのを待つ", tone: "warning" },
      ],
      [
        { id: "d1", label: "3 枚に変更したら", detail: "在庫を再確認" },
        { id: "d2", label: "在庫が 5 枚でも", detail: "上限にはまだ違反" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  reply: {
    title: "希望を 2、3、0、4 枚と変える",
    summary: "同じ棚から試し直すと、希望枚数だけで返事がどう変わるかを読めます。",
    rows: [
      [
        { id: "a1", label: "試す前", detail: "残り 2 枚", tone: "value" },
      ],
      [
        { id: "b1", label: "希望", detail: "2 枚", tone: "accent" },
      ],
      [
        { id: "c1", label: "範囲内か", detail: "1〜3 枚に入る" },
      ],
      [
        { id: "d1", label: "在庫は足りるか", detail: "2 ≦ 2" },
      ],
      [
        { id: "e1", label: "結果", detail: "受付、残り0枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "ちょうどなら棚は空になります。", active: ["b1","c1","d1","e1"] },
      { note: "3 枚は上限内です。棚が足りません。", active: ["b1","d1","e1"], values: {"b1":"3 枚","d1":"3 ＞ 2","e1":"不足"} },
      { note: "0 枚は範囲の検査で止まります。", active: ["b1","c1","e1"], values: {"b1":"0 枚","c1":"1 枚未満","d1":"調べない","e1":"枚数を確認"} },
      { note: "4 枚も在庫を調べる前に止まります。", active: ["b1","c1","e1"], values: {"b1":"4 枚","c1":"3 枚を超える","d1":"調べない","e1":"枚数を確認"} },
    ],
  },
  contract: {
    summary: "不足の例では渡した枚数と手元の在庫を別々に観察します。",
    rows: [
      [
        { id: "a1", label: "直前の棚", detail: "2 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "操作", detail: "3 枚をまとめて希望" },
      ],
      [
        { id: "c1", label: "渡せた枚数", detail: "0 枚" },
        { id: "c2", label: "返事", detail: "不足" },
      ],
      [
        { id: "d1", label: "差し引き", detail: "2 − 0", tone: "value" },
        { id: "d2", label: "次の組", detail: "2 枚を希望" },
      ],
      [
        { id: "e1", label: "つじつま", detail: "次の組に 2 枚渡せる", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  queue: {
    title: "3 組を順に受け付ける",
    summary: "一組に渡した枚数を引いて、次の組の初期値にします。",
    rows: [
      [
        { id: "a1", label: "受付順", detail: "1 組目", tone: "accent" },
      ],
      [
        { id: "b1", label: "直前の棚", detail: "3 枚", tone: "value" },
        { id: "b2", label: "希望", detail: "2 枚", tone: "reference" },
      ],
      [
        { id: "c1", label: "Take の戻り値", detail: "2 枚" },
      ],
      [
        { id: "d1", label: "left から引く", detail: "3 − 2" },
      ],
      [
        { id: "e1", label: "次に使う残り", detail: "1 枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "最初の組が 2 枚使い、1 枚残ります。", active: ["b1","b2","c1","d1","e1"] },
      { note: "次の組には足りません。渡すのは 0 枚です。", active: ["b1","b2","c1","d1"], values: {"a1":"2 組目","b1":"1 枚","c1":"0 枚","d1":"1 − 0"} },
      { note: "最後の組に残りを渡せます。", active: ["c1","d1","e1"], values: {"a1":"3 組目","b1":"1 枚","b2":"1 枚","c1":"1 枚","d1":"1 − 1","e1":"0 枚"} },
    ],
  },
  subtract: {
    summary: "不足で断った組の希望を引くと、棚がマイナスになります。",
    rows: [
      [
        { id: "a1", label: "2 組目", detail: "残り 1 枚、希望 2 枚" },
      ],
      [
        { id: "b1", label: "希望を引く", detail: "1 − 2", tone: "warning" },
        { id: "b2", label: "渡した分を引く", detail: "1 − 0", tone: "value" },
      ],
      [
        { id: "c1", label: "記録は −1 枚", detail: "棚には 1 枚", tone: "warning" },
        { id: "c2", label: "記録は 1 枚", detail: "棚にも 1 枚", tone: "success" },
      ],
      [
        { id: "d1", label: "次の 1 枚", detail: "断ってしまう" },
        { id: "d2", label: "次の 1 枚", detail: "渡せる" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  change: {
    summary: "一度に上限と棚を変えると、受付が成功した理由を読み違えます。",
    rows: [
      [
        { id: "a1", label: "基準", detail: "上限 3、棚 2、希望 3" },
      ],
      [
        { id: "b1", label: "棚だけ増やす", detail: "棚 3", tone: "accent" },
        { id: "b2", label: "上限だけ増やす", detail: "上限 4" },
      ],
      [
        { id: "c1", label: "希望は範囲内", detail: "3 ≦ 3" },
        { id: "c2", label: "希望は範囲内", detail: "3 ≦ 4" },
      ],
      [
        { id: "d1", label: "3 枚渡せる", detail: "棚も足りる", tone: "success" },
        { id: "d2", label: "まだ不足", detail: "棚は 2 枚のまま", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  reason: {
    summary: "枚数を直せば済む場合と、在庫が戻るまで待つ場合を分けて伝えます。",
    rows: [
      [
        { id: "a1", label: "残り 2 枚", detail: "希望を一つ選ぶ", tone: "value" },
      ],
      [
        { id: "b1", label: "4 枚", detail: "上限を超える" },
        { id: "b2", label: "3 枚", detail: "上限に収まる" },
      ],
      [
        { id: "c1", label: "範囲の検査", detail: "そこで止まる" },
        { id: "c2", label: "在庫の検査", detail: "3 ＞ 2" },
      ],
      [
        { id: "d1", label: "範囲外", detail: "希望を直す", tone: "warning" },
        { id: "d2", label: "不足", detail: "今の棚では足りない", tone: "reference" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  history: {
    summary: "演習2で最後に2枚残るのは、最初と3組目の貸出が成立しないためです。",
    rows: [
      [
        { id: "a1", label: "棚 5 枚", detail: "1 組目は 4 枚希望" },
      ],
      [
        { id: "b1", label: "上限で見送り", detail: "5 − 0 = 5", tone: "warning" },
      ],
      [
        { id: "c1", label: "2 組目は 3 枚希望", detail: "5 − 3 = 2" },
      ],
      [
        { id: "d1", label: "3 組目も 3 枚希望", detail: "2 − 0 = 2", tone: "warning" },
      ],
      [
        { id: "e1", label: "4 組目は 2 枚希望", detail: "2 − 2 = 0", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
