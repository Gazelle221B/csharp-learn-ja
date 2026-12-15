import type { ConceptDiagram } from '../reference/concept-diagram';

type Trace = ConceptDiagram & {
  title: string;
  steps: { note: string; active: string[]; values?: Record<string, string> }[];
};

export const cases = {
  partition: {
    summary: "希望枚数を一組の上限で分け、各組から一つずつ試します。",
    rows: [
      [
        { id: "a1", label: "一組の希望", detail: "棚は十分あるとする", tone: "accent" },
      ],
      [
        { id: "b1", label: "下限より小さい", detail: "…、−1、0" },
        { id: "b2", label: "範囲内", detail: "1、2、3" },
        { id: "b3", label: "上限より大きい", detail: "4、5、…" },
      ],
      [
        { id: "c1", label: "代表 0", detail: "不可" },
        { id: "c2", label: "代表 2", detail: "可", tone: "value" },
        { id: "c3", label: "代表 4", detail: "不可" },
      ],
      [
        { id: "d1", label: "例をまとめる", detail: "0、2、4 の 3 件" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["a1","b3"], ["b1","c1"], ["b2","c2"], ["b3","c3"], ["c1","d1"], ["c2","d1"], ["c3","d1"]],
  },
  blind: {
    summary: "真ん中の2枚は二つの比較式を区別できません。",
    rows: [
      [
        { id: "a1", label: "代表を代入", detail: "希望 2 枚", tone: "value" },
      ],
      [
        { id: "b1", label: "上限を含む", detail: "2 ≦ 3" },
        { id: "b2", label: "上限を含まない", detail: "2 ＜ 3" },
      ],
      [
        { id: "c1", label: "判定", detail: "True" },
        { id: "c2", label: "判定", detail: "True" },
      ],
      [
        { id: "d1", label: "差が出ない", detail: "3 枚の間違いを見逃す", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  edges: {
    summary: "両端の直前、端、直後の重なりを整理すると五つの値になります。",
    rows: [
      [
        { id: "a1", label: "範囲の両端", detail: "1 枚から 3 枚まで" },
      ],
      [
        { id: "b1", label: "下端 1 の近く", detail: "0 → 1 → 2" },
        { id: "b2", label: "上端 3 の近く", detail: "2 → 3 → 4" },
      ],
      [
        { id: "c1", label: "変わる所", detail: "0 不可 → 1 可" },
        { id: "c2", label: "変わる所", detail: "3 可 → 4 不可" },
      ],
      [
        { id: "d1", label: "重なる 2 は一度", detail: "0、1、2、3、4", tone: "accent" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  compare: {
    title: "端の前、端、端の後を照合する",
    summary: "上限を含めない式で誤るのは、表の中では3枚だけです。",
    rows: [
      [
        { id: "a1", label: "入力", detail: "2 枚", tone: "accent" },
      ],
      [
        { id: "b1", label: "受付と決めた答え", detail: "True", tone: "value" },
        { id: "b2", label: "Allowed の式", detail: "2 ＜ 3", tone: "reference" },
      ],
      [
        { id: "c1", label: "期待値", detail: "True" },
        { id: "c2", label: "実際の値", detail: "True" },
      ],
      [
        { id: "d1", label: "照合", detail: "一致" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
    steps: [
      { note: "2 枚はどちらも True です。", active: ["a1","b1","b2"] },
      { note: "3 枚は期待に含まれますが、式では外れます。", active: ["b2","c2","d1"], values: {"a1":"3 枚","b2":"3 ＜ 3","c2":"False","d1":"不一致"} },
      { note: "4 枚はどちらも False に戻ります。", active: ["c1","c2","d1"], values: {"a1":"4 枚","b1":"False","b2":"4 ＜ 3","c1":"False","c2":"False"} },
    ],
  },
  fix: {
    summary: "比較記号を直しても上限を超えた4枚が通らないか見ます。",
    rows: [
      [
        { id: "a1", label: "修正後", detail: "1 以上かつ 3 以下", tone: "accent" },
      ],
      [
        { id: "b1", label: "3 枚を代入", detail: "3 ≦ 3" },
        { id: "b2", label: "4 枚を代入", detail: "4 ≦ 3" },
      ],
      [
        { id: "c1", label: "実際 True", detail: "期待 True", tone: "value" },
        { id: "c2", label: "実際 False", detail: "期待 False", tone: "value" },
      ],
      [
        { id: "d1", label: "確認", detail: "端を含み、外側は拒否", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d1"]],
  },
  levels: {
    summary: "同じ3枚でも、棚の条件を変えると確かめるものが変わります。",
    rows: [
      [
        { id: "a1", label: "希望は 3 枚", detail: "一組の上限内", tone: "accent" },
      ],
      [
        { id: "b1", label: "棚 3 枚", detail: "ちょうど" },
        { id: "b2", label: "棚 2 枚", detail: "一枚足りない" },
      ],
      [
        { id: "c1", label: "枚数の判定", detail: "可" },
        { id: "c2", label: "枚数の判定", detail: "可" },
      ],
      [
        { id: "d1", label: "手渡し", detail: "3 枚", tone: "value" },
        { id: "d2", label: "手渡し", detail: "0 枚", tone: "reference" },
      ],
      [
        { id: "e1", label: "直後の棚", detail: "0 枚" },
        { id: "e2", label: "直後の棚", detail: "2 枚" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e2"]],
  },
  negative: {
    summary: "空の棚は通常の結果で、負の棚だけが呼び出す側の誤りです。",
    rows: [
      [
        { id: "a1", label: "希望は 1 枚", detail: "左と右で在庫だけが違う", tone: "accent" },
      ],
      [
        { id: "b1", label: "left が 0", detail: "空の棚", tone: "value" },
        { id: "b2", label: "left が −1", detail: "記録が壊れている", tone: "warning" },
      ],
      [
        { id: "c1", label: "戻り値", detail: "0 枚" },
        { id: "c2", label: "例外", detail: "範囲が不正" },
      ],
      [
        { id: "d1", label: "通常の表示", detail: "渡す0枚" },
        { id: "d2", label: "捕まえた所", detail: "引数名 left" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  catching: {
    title: "例外が出た後の行き先を追う",
    summary: "例外を出すと、戻り値を表示する行を通らず処理が移ります。",
    rows: [
      [
        { id: "a1", label: "呼び出し", detail: "Take に残りを渡す", tone: "accent" },
      ],
      [
        { id: "b1", label: "残りの検査", detail: "left = 2" },
      ],
      [
        { id: "c1", label: "進む先", detail: "return 1" },
      ],
      [
        { id: "d1", label: "呼び出した側", detail: "渡す1枚を表示" },
      ],
      [
        { id: "e1", label: "次の例", detail: "残り 0 枚" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
    steps: [
      { note: "2 枚の棚から 1 枚渡せます。", active: ["b1","c1","d1"] },
      { note: "0 は通常の戻り値です。", active: ["b1","c1","d1"], values: {"b1":"left = 0","c1":"return 0","d1":"渡す0枚を表示","e1":"残り −1 枚"} },
      { note: "負の棚では、例外を捕まえる側が引数名を読みます。", active: ["c1","d1","e1"], values: {"b1":"left = −1","c1":"throw で飛ぶ","d1":"catch で left を表示","e1":"終了"} },
    ],
  },
  unit: {
    summary: "単体で確かめた戻り値が、結合したときの引き算に使われます。",
    rows: [
      [
        { id: "a1", label: "棚 1 枚", detail: "希望 2 枚", tone: "value" },
      ],
      [
        { id: "b1", label: "Take だけで確認", detail: "渡す 0 枚" },
      ],
      [
        { id: "c1", label: "呼び出す側", detail: "渡した枚数を引く", tone: "accent" },
      ],
      [
        { id: "d1", label: "変化を見る", detail: "1 − 0 = 1" },
      ],
      [
        { id: "e1", label: "次の呼び出し", detail: "棚 1 枚、希望 1 枚", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["b1","c1"], ["c1","d1"], ["d1","e1"]],
  },
  bad: {
    summary: "渡した数は正しくても、引く数を取り違えると結合で失敗します。",
    rows: [
      [
        { id: "a1", label: "2 組目の前", detail: "1 枚" },
      ],
      [
        { id: "b1", label: "Take の結果", detail: "0 枚" },
        { id: "b2", label: "希望", detail: "2 枚" },
      ],
      [
        { id: "c1", label: "正しい更新", detail: "1 − 0" },
        { id: "c2", label: "更新の誤り", detail: "1 − 2", tone: "warning" },
      ],
      [
        { id: "d1", label: "期待 1", detail: "実際 1", tone: "success" },
        { id: "d2", label: "期待 1", detail: "実際 −1", tone: "warning" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"]],
  },
  equal: {
    summary: "左の棚を固定して、在庫と同数の希望だけが失敗するかを読みます。",
    rows: [
      [
        { id: "a1", label: "棚 2 枚", detail: "1〜3 枚の希望を試す", tone: "accent" },
      ],
      [
        { id: "b1", label: "1 枚", detail: "1 ＜ 2" },
        { id: "b2", label: "2 枚", detail: "2 ＜ 2" },
        { id: "b3", label: "3 枚", detail: "3 ＜ 2" },
      ],
      [
        { id: "c1", label: "実際 1", detail: "期待 1" },
        { id: "c2", label: "実際 0", detail: "期待 2", tone: "warning" },
        { id: "c3", label: "実際 0", detail: "期待 0" },
      ],
      [
        { id: "d1", label: "報告対象", detail: "希望 2 枚の一行" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["a1","b3"], ["b1","c1"], ["b2","c2"], ["b3","c3"], ["c1","d1"], ["c2","d1"], ["c3","d1"]],
  },
  caught: {
    summary: "例外が起きたかと、起きるはずだったかを最後に比較します。",
    rows: [
      [
        { id: "a1", label: "確認前", detail: "caught は false", tone: "accent" },
      ],
      [
        { id: "b1", label: "負の棚", detail: "−1" },
        { id: "b2", label: "空の棚", detail: "0" },
      ],
      [
        { id: "c1", label: "引数名 left", detail: "捕まえて true" },
        { id: "c2", label: "例外なし", detail: "false のまま" },
      ],
      [
        { id: "d1", label: "期待は true", detail: "true と比較" },
        { id: "d2", label: "期待は false", detail: "false と比較" },
      ],
      [
        { id: "e1", label: "両方とも一致", detail: "例外の有無は別々", tone: "success" },
      ],
    ],
    edges: [["a1","b1"], ["a1","b2"], ["b1","c1"], ["b2","c2"], ["c1","d1"], ["c2","d2"], ["d1","e1"], ["d2","e1"]],
  },
} satisfies Record<string, ConceptDiagram | Trace>;
