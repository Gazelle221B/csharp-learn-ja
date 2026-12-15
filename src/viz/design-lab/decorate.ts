import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const decorate = {
  goal: {
    summary: "同じ札でも場所の印を枠の中に置くか外に置くかで読める範囲が違います。",
    rows: [
      [
        { id: "a1", label: "元の札", detail: "2枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "場所と枚数を強調", detail: "印を内側に" },
        { id: "b2", label: "枚数だけ強調", detail: "印を外側に" },
      ],
      [
        { id: "c1", label: "枠に入れる部分", detail: "丘 2枚", tone: "value" },
        { id: "c2", label: "枠に入れる部分", detail: "2枚", tone: "reference" },
      ],
      [
        { id: "d1", label: "完成", detail: "【丘 2枚】" },
        { id: "d2", label: "完成", detail: "丘 【2枚】" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  functions: {
    summary: "どちらの関数も文字列を受け取って文字列を返すので続けて使えます。",
    rows: [
      [
        { id: "a1", label: "入力", detail: "2枚", tone: "value" },
      ],
      [
        { id: "b1", label: "mark", detail: "手前に場所を足す" },
        { id: "b2", label: "frame", detail: "前後を囲む" },
      ],
      [
        { id: "c1", label: "途中の文字列", detail: "丘 2枚" },
        { id: "c2", label: "途中の文字列", detail: "【2枚】" },
      ],
      [
        { id: "d1", label: "次に使える関数", detail: "文字列を受け取れるもの" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  order: {
    title: "内側の関数から順に読む",
    summary: "先に印を付ける場合と、先に囲む場合で、枠の内側が変わります。",
    rows: [
      [
        { id: "a1", label: "元の文字列", detail: "2枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "最初の関数", detail: "mark" },
      ],
      [
        { id: "c1", label: "途中の値", detail: "丘 2枚" },
      ],
      [
        { id: "d1", label: "次の関数", detail: "frame" },
      ],
      [
        { id: "e1", label: "返り値", detail: "【丘 2枚】", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "mark の結果を frame に渡します。", active: ["a1","b1","c1"] },
      { note: "枠の中に場所も入ります。", active: ["c1","d1","e1"] },
      { note: "順番を逆にすると、場所は閉じた枠の外です。", active: ["b1","c1","d1","e1"], values: {"b1":"frame","c1":"【2枚】","d1":"mark","e1":"丘 【2枚】"} },
    ],
  },
  types: {
    summary: "入力と出力の型をたどれば、どの順なら呼べるかを確認できます。",
    rows: [
      [
        { id: "a1", label: "貸出枚数", detail: "整数 2", tone: "accent" },
      ],
      [
        { id: "b1", label: "枚数を文字にする", detail: "整数 → 文字列" },
      ],
      [
        { id: "c1", label: "結果", detail: "2枚", tone: "value" },
      ],
      [
        { id: "d1", label: "枠を付ける", detail: "文字列 → 文字列" },
      ],
      [
        { id: "e1", label: "結果", detail: "【2枚】", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  live: {
    summary: "二つの関数が読む変数は別です。後から place だけが川に変わります。",
    rows: [
      [
        { id: "a1", label: "最初の値", detail: "丘", tone: "accent" },
      ],
      [
        { id: "b1", label: "live が見る場所", detail: "place" },
        { id: "b2", label: "saved が見る場所", detail: "Prefix の mark" },
      ],
      [
        { id: "c1", label: "値を変更", detail: "place は川" },
        { id: "c2", label: "値を保つ", detail: "mark は丘" },
      ],
      [
        { id: "d1", label: "実行", detail: "川 2枚" },
        { id: "d2", label: "実行", detail: "丘 2枚" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  capture: {
    title: "変数を替えてから二つの関数を呼ぶ",
    summary: "関数を作ったときと実際に使ったときの間に変数が変わります。",
    rows: [
      [
        { id: "a1", label: "時点", detail: "関数を二つ用意", tone: "accent" },
      ],
      [
        { id: "b1", label: "外の place", detail: "丘" },
        { id: "b2", label: "呼び出し時の mark", detail: "丘" },
      ],
      [
        { id: "c1", label: "live", detail: "まだ呼ばない" },
        { id: "c2", label: "saved", detail: "まだ呼ばない" },
      ],
      [
        { id: "d1", label: "比較", detail: "同じ値から開始" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
    steps: [
      { note: "Prefix の呼び出しごとに引数用の変数があります。", active: ["b1","b2"] },
      { note: "外の変数だけが川に変わりました。", active: ["a1","b1"], values: {"a1":"place に川を代入","b1":"川","d1":"mark は丘のまま"} },
      { note: "それぞれが自分の参照する変数を読みます。", active: ["b1","b2","c1","c2"], values: {"a1":"両方に 2枚 を渡す","b1":"川","c1":"川 2枚","c2":"丘 2枚","d1":"場所の違いが表れる"} },
    ],
  },
  layers: {
    summary: "外から受け取った印字依頼は中へ進み、できた文が戻るたびに加工されます。",
    rows: [
      [
        { id: "a1", label: "呼び出す側", detail: "Text(2)", tone: "accent" },
      ],
      [
        { id: "b1", label: "外側 Frame", detail: "内側に依頼" },
      ],
      [
        { id: "c1", label: "内側 Mark", detail: "さらに内側に依頼" },
      ],
      [
        { id: "d1", label: "中心 CountLabel", detail: "2枚 を返す" },
      ],
      [
        { id: "e1", label: "戻る順", detail: "Mark → Frame" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  back: {
    title: "外側のオブジェクトを入れ替える",
    summary: "枠が最も外側のとき、場所を付けた後の文字列全体を囲みます。",
    rows: [
      [
        { id: "a1", label: "呼び出し", detail: "a.Text(2)", tone: "accent" },
      ],
      [
        { id: "b1", label: "中心の返り値", detail: "2枚" },
      ],
      [
        { id: "c1", label: "ひとつ目の加工", detail: "印を付ける" },
      ],
      [
        { id: "d1", label: "ふたつ目の加工", detail: "枠で囲む" },
      ],
      [
        { id: "e1", label: "完成", detail: "【丘 2枚】", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "中心から返った 2枚 に印を付けます。", active: ["b1","c1"], values: {"c1":"丘 2枚"} },
      { note: "一番外の Frame が全体を囲みます。", active: ["d1","e1"], values: {"c1":"丘 2枚","d1":"【丘 2枚】"} },
      { note: "b では先に枠を作り、最後に印を付けます。", active: ["c1","d1","e1"], values: {"a1":"b.Text(2)","c1":"【2枚】","d1":"丘 【2枚】","e1":"丘 【2枚】"} },
    ],
  },
  plain: {
    summary: "元の印字を共用しても、包む側の加工は元の札に残りません。",
    rows: [
      [
        { id: "a1", label: "同じ中心", detail: "CountLabel" },
      ],
      [
        { id: "b1", label: "a から依頼", detail: "Frame → Mark" },
        { id: "b2", label: "b から依頼", detail: "Mark → Frame" },
      ],
      [
        { id: "c1", label: "中心から返る", detail: "2枚" },
        { id: "c2", label: "中心から返る", detail: "2枚" },
      ],
      [
        { id: "d1", label: "a の完成", detail: "【丘 2枚】" },
        { id: "d2", label: "b の完成", detail: "丘 【2枚】" },
      ],
      [
        { id: "e1", label: "直接呼ぶと", detail: "2枚" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  twice: {
    summary: "内側に二度頼むと、内側に記録処理があるとき呼び出し回数も二倍になります。",
    rows: [
      [
        { id: "a1", label: "外からは 1 回", detail: "Text(2)" },
      ],
      [
        { id: "b1", label: "正しい呼び方", detail: "内側を 1 回" },
        { id: "b2", label: "余分な呼び方", detail: "内側を 2 回", tone: "warning" },
      ],
      [
        { id: "c1", label: "記録付きの内側", detail: "1 行追加" },
        { id: "c2", label: "記録付きの内側", detail: "2 行追加" },
      ],
      [
        { id: "d1", label: "表示が同じでも", detail: "記録に差が残る" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  rooms: {
    summary: "場所を別々に受け取った二つの関数を、それぞれ別の札に使います。",
    rows: [
      [
        { id: "a1", label: "AddBox", detail: "呼び出しは 2 回", tone: "accent" },
      ],
      [
        { id: "b1", label: "1 回目", detail: "丘" },
        { id: "b2", label: "2 回目", detail: "川" },
      ],
      [
        { id: "c1", label: "渡す本文", detail: "3枚" },
        { id: "c2", label: "渡す本文", detail: "1枚" },
      ],
      [
        { id: "d1", label: "枠を付ける前", detail: "丘 3枚" },
        { id: "d2", label: "枠を付ける前", detail: "川 1枚" },
      ],
      [
        { id: "e1", label: "出来上がり", detail: "【丘 3枚】", tone: "success" },
        { id: "e2", label: "出来上がり", detail: "【川 1枚】", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e2"]],
  },
  bag: {
    summary: "袋の追記が枠の前か後かを、閉じかっこの位置から読み取れます。",
    rows: [
      [
        { id: "a1", label: "印字の依頼", detail: "両方に袋の印", tone: "accent" },
      ],
      [
        { id: "b1", label: "中心", detail: "1枚" },
        { id: "b2", label: "中心", detail: "3枚" },
      ],
      [
        { id: "c1", label: "先に Bag", detail: "1枚 袋付" },
        { id: "c2", label: "先に Frame", detail: "【3枚】" },
      ],
      [
        { id: "d1", label: "次に Frame", detail: "【1枚 袋付】" },
        { id: "d2", label: "次に Bag", detail: "【3枚】 袋付" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
