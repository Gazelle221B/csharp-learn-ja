import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const project = {
  last: {
    summary: "最後の1枚に二つの予約が届きます。後から来た人が取り消しても、先の予約は残ります。",
    rows: [
      [
        { id: "a1", label: "公園の棚", detail: "大判シート 1 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "先に到着", detail: "利用札 A" },
        { id: "b2", label: "後から到着", detail: "利用札 B" },
      ],
      [
        { id: "c1", label: "予約 A", detail: "受付" },
        { id: "c2", label: "予約 B", detail: "拒否" },
      ],
      [
        { id: "d1", label: "保持者", detail: "A のまま", tone: "value" },
      ],
      [
        { id: "e1", label: "取消 B", detail: "拒否、A のまま" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"], ["d1","e1"]],
  },
  owner: {
    summary: "利用札とシートのつながりがいつ生まれ、いつ消えるかを見ます。",
    rows: [
      [
        { id: "a1", label: "受付前", detail: "A と B のどちらにも未割当", tone: "accent" },
      ],
      [
        { id: "b1", label: "予約 A", detail: "A とシートがつながる" },
      ],
      [
        { id: "c1", label: "受取 A", detail: "つながりを保つ" },
        { id: "c2", label: "取消 A", detail: "つながりを外す" },
      ],
      [
        { id: "d1", label: "返却 A", detail: "つながりを外す" },
        { id: "d2", label: "空き", detail: "次の予約が可能" },
      ],
      [
        { id: "e1", label: "受付できる札", detail: "A または B", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  states: {
    summary: "予約後は取り消すか受け取るかを選べます。受け取った後は返却で空きに戻ります。",
    rows: [
      [
        { id: "a1", label: "空き", detail: "保持者なし", tone: "value" },
      ],
      [
        { id: "b1", label: "予約 A", detail: "予約中、保持者 A" },
      ],
      [
        { id: "c1", label: "取消 A", detail: "棚に戻す" },
        { id: "c2", label: "受取 A", detail: "貸出中、保持者 A" },
      ],
      [
        { id: "d1", label: "空き", detail: "保持者なし" },
        { id: "d2", label: "返却 A", detail: "棚に戻す" },
      ],
      [
        { id: "e1", label: "次の予約へ", detail: "空き、保持者なし", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  reject: {
    summary: "利用札が合っていても、今の状態によって許す操作が異なります。",
    rows: [
      [
        { id: "a1", label: "保持者 B", detail: "同じ「取消 B」を試す", tone: "accent" },
      ],
      [
        { id: "b1", label: "予約中", detail: "まだ棚にある" },
        { id: "b2", label: "貸出中", detail: "持ち出した後" },
      ],
      [
        { id: "c1", label: "取消を許す", detail: "関係を解除" },
        { id: "c2", label: "取消を拒否", detail: "記録を維持", tone: "warning" },
      ],
      [
        { id: "d1", label: "空き", detail: "保持者なし", tone: "success" },
        { id: "d2", label: "貸出中", detail: "保持者 B", tone: "value" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  parse: {
    title: "入力を切り替え、止める位置を調べる",
    summary: "余分な空白を除いた後で語数を検査し、二語なら利用札を調べます。",
    rows: [
      [
        { id: "a1", label: "入力行", detail: "受取  B", tone: "accent" },
      ],
      [
        { id: "b1", label: "空白で分ける", detail: "空の要素を除く" },
      ],
      [
        { id: "c1", label: "語数", detail: "2 語" },
      ],
      [
        { id: "d1", label: "利用札", detail: "B は有効" },
      ],
      [
        { id: "e1", label: "出力", detail: "操作=受取 利用札=B" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "空白が二つでも、空の要素を除けば二語です。", active: ["b1","c1","d1"] },
      { note: "利用札がなければ、二語目を読む前に止めます。", active: ["a1","c1"], values: {"a1":"予約","c1":"1 語","d1":"調べない","e1":"入力を確認"} },
      { note: "二語あっても C は使えません。", active: ["c1","d1","e1"], values: {"a1":"取消 C","d1":"C は対象外","e1":"入力を確認"} },
    ],
  },
  layers: {
    summary: "入力の形を調べる処理と、今の状態で操作できるか調べる処理を分けます。",
    rows: [
      [
        { id: "a1", label: "呼び出し側", detail: "一行の指示", tone: "accent" },
      ],
      [
        { id: "b1", label: "Run", detail: "語数と利用札を検査" },
      ],
      [
        { id: "c1", label: "Apply", detail: "操作と今の記録を比較" },
      ],
      [
        { id: "d1", label: "返り値", detail: "受け付けたか" },
        { id: "d2", label: "更新後の記録", detail: "状態と保持者" },
      ],
      [
        { id: "e1", label: "照合と表示", detail: "予想と比べて一行にする" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["c1","d2"], ["d1","e1"], ["d2","e1"]],
  },
  hold: {
    title: "A、B、A の順に予約を試す",
    summary: "空きが埋まった後は、本人が繰り返しても予約は増えません。",
    rows: [
      [
        { id: "a1", label: "入力", detail: "予約 A", tone: "accent" },
      ],
      [
        { id: "b1", label: "直前の保持者", detail: "なし" },
      ],
      [
        { id: "c1", label: "Hold", detail: "空いている" },
      ],
      [
        { id: "d1", label: "結果", detail: "True" },
      ],
      [
        { id: "e1", label: "直後の保持者", detail: "A" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "空きなので A を記録します。", active: ["a1","b1","c1","d1","e1"] },
      { note: "B は予約できず、保持者は A のままです。", active: ["a1","c1","e1"], values: {"a1":"予約 B","b1":"A","c1":"すでに予約あり","d1":"False"} },
      { note: "A の重複予約も受け付けません。", active: ["b1","c1","d1"], values: {"b1":"A","c1":"すでに予約あり","d1":"False"} },
    ],
  },
  broken: {
    summary: "断ったという返事が正しくても、保持者を消してしまうと次の予約を通してしまいます。",
    rows: [
      [
        { id: "a1", label: "予約中", detail: "保持者 A", tone: "accent" },
      ],
      [
        { id: "b1", label: "取消 B", detail: "A と B は異なる" },
      ],
      [
        { id: "c1", label: "返事", detail: "False" },
        { id: "c2", label: "記録の更新", detail: "保持者を消去", tone: "warning" },
      ],
      [
        { id: "d1", label: "拒否の検査", detail: "True" },
        { id: "d2", label: "保持者の検査", detail: "False" },
      ],
      [
        { id: "e1", label: "結果が割れる", detail: "拒否だけ見れば成功", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["b1","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
  fix: {
    summary: "許可を確かめる前に記録を消さず、拒否の道からは変更に進めないようにします。",
    rows: [
      [
        { id: "a1", label: "保持者 A", detail: "取消を依頼", tone: "accent" },
      ],
      [
        { id: "b1", label: "利用札 B", detail: "一致しない" },
        { id: "b2", label: "利用札 A", detail: "一致する" },
      ],
      [
        { id: "c1", label: "早く戻る", detail: "更新しない" },
        { id: "c2", label: "予約を外す", detail: "保持者なし" },
      ],
      [
        { id: "d1", label: "False", detail: "A を保持", tone: "value" },
        { id: "d2", label: "True", detail: "空きに戻る", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  twice: {
    summary: "同じ利用札で二度取り消すと、一度目と二度目で直前の記録が違います。",
    rows: [
      [
        { id: "a1", label: "予約 A の後", detail: "保持者 A" },
      ],
      [
        { id: "b1", label: "取消 B", detail: "拒否、A を維持" },
      ],
      [
        { id: "c1", label: "取消 A", detail: "成功、保持者を消す" },
      ],
      [
        { id: "d1", label: "取消 A", detail: "空きなので拒否" },
      ],
      [
        { id: "e1", label: "最後", detail: "保持者なし", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  history: {
    title: "一枚のシートを別の組に引き継ぐ",
    summary: "取り消した後に別の利用札で予約し直し、受取後の取消を拒否するまでを追います。",
    rows: [
      [
        { id: "a1", label: "操作", detail: "予約 A", tone: "accent" },
      ],
      [
        { id: "b1", label: "直前", detail: "空き、保持者なし" },
      ],
      [
        { id: "c1", label: "条件", detail: "空いている" },
      ],
      [
        { id: "d1", label: "結果", detail: "受け付けた" },
      ],
      [
        { id: "e1", label: "記録", detail: "予約中 A" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "A が先に予約します。", active: ["a1","b1","e1"] },
      { note: "B が取り消すことはできません。", active: ["c1","d1","e1"], values: {"a1":"取消 B","b1":"予約中 A","c1":"本人ではない","d1":"拒否"} },
      { note: "A が取り消し、空きます。", active: ["a1","d1","e1"], values: {"a1":"取消 A","b1":"予約中 A","c1":"予約中で本人","e1":"空き、保持者なし"} },
      { note: "次は B が予約できます。", active: ["a1","b1","e1"], values: {"a1":"予約 B","e1":"予約中 B"} },
      { note: "B が受け取ります。", active: ["b1","c1","e1"], values: {"a1":"受取 B","b1":"予約中 B","c1":"予約中で本人","e1":"貸出中 B"} },
      { note: "受取後は本人でも取消ができません。", active: ["c1","d1","e1"], values: {"a1":"取消 B","b1":"貸出中 B","c1":"すでに受取済み","d1":"拒否","e1":"貸出中 B"} },
    ],
  },
  oracle: {
    summary: "一行の一致は、受付の可否、状態、保持者の三つがそろったときだけです。",
    rows: [
      [
        { id: "a1", label: "操作", detail: "貸出中 B に取消 B", tone: "accent" },
      ],
      [
        { id: "b1", label: "返り値", detail: "False" },
        { id: "b2", label: "状態", detail: "貸出中" },
        { id: "b3", label: "保持者", detail: "B" },
      ],
      [
        { id: "c1", label: "期待 False", detail: "一致" },
        { id: "c2", label: "期待 貸出中", detail: "一致" },
        { id: "c3", label: "期待 B", detail: "一致" },
      ],
      [
        { id: "d1", label: "三つを合わせる", detail: "一致", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["a1","b3"], ["b1","c1"], ["b2","c2"], ["b3","c3"], ["c1","d1"], ["c2","d1"], ["c3","d1"]],
  },
  badline: {
    summary: "語が一つしかない返却では記録を維持し、次の正しい返却で初めて空きになります。",
    rows: [
      [
        { id: "a1", label: "貸出中 B", detail: "返却の指示", tone: "accent" },
      ],
      [
        { id: "b1", label: "返却", detail: "1 語" },
      ],
      [
        { id: "c1", label: "Run で拒否", detail: "Apply を呼ばない", tone: "warning" },
      ],
      [
        { id: "d1", label: "貸出中 B", detail: "返却 B を受け取る", tone: "value" },
      ],
      [
        { id: "e1", label: "Apply で成功", detail: "空き、保持者なし", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  extend: {
    summary: "同じ貸出記録から、別の札で返す例と本人が返す例を続けて試します。",
    rows: [
      [
        { id: "a1", label: "貸出中", detail: "利用札 B", tone: "accent" },
      ],
      [
        { id: "b1", label: "返却 A", detail: "保持者が異なる" },
      ],
      [
        { id: "c1", label: "拒否", detail: "貸出中 B を維持", tone: "warning" },
      ],
      [
        { id: "d1", label: "返却 B", detail: "保持者が一致" },
      ],
      [
        { id: "e1", label: "成功", detail: "空きに戻る", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
