// ゲームプログラミングのパターン 第4〜7回のページに置く、動かない図(ConceptDiagram)のデータです。
// 数はページの C# の例(code/game-patterns)の出力と同じものだけを使います。
import type { ConceptDiagram } from '../reference/concept-diagram';

type Diagrams = Record<string, ConceptDiagram>;

export const commandDiagrams = {
  gardenIntro: {
    summary: '花壇の文字の読み方です。6 つの区画を左から並べ、庭師のいる区画を [ ] で囲みます。.r[y]... は、左から 2 番目に赤、3 番目に黄色があり、庭師は 3 番目にいます。',
    rows: [
      [{ id: 'gi-0', label: '.r[y]...', detail: '6 つの区画', code: true, tone: 'value' }],
      [
        { id: 'gi-1', label: '. と r と y', detail: '何もない・赤い花\n黄色い花', tone: 'neutral' },
        { id: 'gi-2', label: '[ ]', detail: '庭師のいる区画\n左から 3 番目', tone: 'accent' },
      ],
      [
        { id: 'gi-3', label: 'a・d', detail: '左へ 1 つ・右へ 1 つ\n端では動かない', tone: 'reference' },
        { id: 'gi-4', label: 'r・y', detail: '今の区画に植える', tone: 'success' },
      ],
    ],
    edges: [['gi-0', 'gi-1'], ['gi-0', 'gi-2']],
  },
  hardwired: {
    summary: 'hardwired.cs では、どのキーで何をするかが switch の中に固く書き込まれています。2 人目の j・l・u・i には、行き先がありません。',
    rows: [
      [
        { id: 'hw-0', label: '1 人目のキー', detail: 'a・d・r・y', code: true, tone: 'neutral' },
        { id: 'hw-1', label: '2 人目のキー', detail: 'j・l・u・i', code: true, tone: 'neutral' },
      ],
      [{ id: 'hw-2', label: 'switch (key)', detail: "case 'a': garden.Move(-1)\ncase 'r': garden.Plant('r')", code: true, tone: 'value' }],
      [
        { id: 'hw-3', label: '動く・植える', detail: '.r[y]...', code: true, tone: 'success' },
        { id: 'hw-4', label: '割り当てがない', detail: '変えるには\nswitch を書き直す', tone: 'danger' },
      ],
    ],
    edges: [['hw-0', 'hw-2'], ['hw-1', 'hw-2'], ['hw-2', 'hw-3'], ['hw-2', 'hw-4']],
  },
  shape: {
    summary: 'command.cs の流れです。キーで辞書を引き、出てきた命令のオブジェクトに Execute(garden) を頼みます。Play は、命令の中身を知りません。',
    rows: [
      [{ id: 'cs-0', label: '押されたキー', detail: "'d'", code: true, tone: 'neutral' }],
      [{ id: 'cs-1', label: '辞書 keys', detail: "keys['d'] → MoveCommand(1)", code: true, tone: 'reference' }],
      [{ id: 'cs-2', label: '命令のオブジェクト', detail: 'command.Execute(garden)', code: true, tone: 'accent' }],
      [{ id: 'cs-3', label: '花壇', detail: '.[.]....', code: true, tone: 'success' }],
    ],
    edges: [['cs-0', 'cs-1'], ['cs-1', 'cs-2'], ['cs-2', 'cs-3']],
  },
  rebind: {
    summary: 'Rebind は辞書の行き先を付け替えるだけです。命令のオブジェクトも Play も、そのまま使えます。',
    rows: [
      [
        { id: 'rb-0', label: '付け替える前', detail: "'a' → 左へ 1 つ\n'd' → 右へ 1 つ", code: true, tone: 'neutral' },
        { id: 'rb-1', label: '付け替えた後', detail: "'j' → 左へ 1 つ\n'l' → 右へ 1 つ", code: true, tone: 'success' },
      ],
      [{ id: 'rb-2', label: '変わらない物', detail: 'MoveCommand・PlantCommand\nPlay メソッド', tone: 'reference' }],
    ],
    edges: [['rb-0', 'rb-1'], ['rb-1', 'rb-2']],
  },
  whyObject: {
    summary: '命令をオブジェクトにすると、「したいこと」を変数や辞書に入れて、後で・別の場所で・何度でも実行できます。',
    rows: [
      [
        { id: 'wo-0', label: 'メソッドを呼ぶ', detail: 'その場で 1 回\n入れておけない', tone: 'neutral' },
        { id: 'wo-1', label: '命令のオブジェクト', detail: '辞書に入れる・渡す\n後で Execute する', tone: 'accent' },
      ],
      [{ id: 'wo-2', label: 'できるようになること', detail: '付け替え・人とロボット\n取り消し・記録と再生', tone: 'success' }],
    ],
    edges: [['wo-1', 'wo-2']],
  },
  sameDoor: {
    summary: 'robot.cs では、人の命令はキーから、ロボットの命令は Think から来ます。どちらも同じ ICommand で、Execute に花壇を渡します。',
    rows: [
      [
        { id: 'sd-0', label: '人', detail: "keys[input[frame]]", code: true, tone: 'neutral' },
        { id: 'sd-1', label: 'ロボット', detail: 'robot.Think(robots)', code: true, tone: 'neutral' },
      ],
      [{ id: 'sd-2', label: 'ICommand', detail: 'Execute(どの花壇か)', code: true, tone: 'accent' }],
      [
        { id: 'sd-3', label: '人の花壇', detail: '.[r]r...', code: true, tone: 'success' },
        { id: 'sd-4', label: 'ロボットの花壇', detail: 'yy[y]...', code: true, tone: 'success' },
      ],
    ],
    edges: [['sd-0', 'sd-2'], ['sd-1', 'sd-2'], ['sd-2', 'sd-3'], ['sd-2', 'sd-4']],
  },
  robotTrace: {
    summary: 'robot.cs のロボットの花壇です。空いていれば植え、植わっていれば右へ進む、をくり返して、5 フレーム目には yy[y]... になります。',
    rows: [
      [
        { id: 'rtr-0', label: '1 フレーム目', detail: '植える [y].....', code: true, tone: 'success' },
        { id: 'rtr-1', label: '2 フレーム目', detail: '右へ y[.]....', code: true, tone: 'reference' },
      ],
      [
        { id: 'rtr-2', label: '3 フレーム目', detail: '植える y[y]....', code: true, tone: 'success' },
        { id: 'rtr-3', label: '4 フレーム目', detail: '右へ yy[.]...', code: true, tone: 'reference' },
      ],
      [{ id: 'rtr-4', label: '5 フレーム目', detail: '植える yy[y]...', code: true, tone: 'success' }],
    ],
    edges: [['rtr-0', 'rtr-1'], ['rtr-1', 'rtr-2'], ['rtr-2', 'rtr-3'], ['rtr-3', 'rtr-4']],
  },
  robotThink: {
    summary: 'ロボットの Think は、今の区画が空いていれば植える命令、植わっていれば右へ進む命令を返します。1 フレーム目は空いているので植えます。',
    rows: [
      [{ id: 'rt-0', label: '今の区画を見る', detail: "garden.Plots[garden.Position]", code: true, tone: 'value' }],
      [
        { id: 'rt-1', label: "'.'(空いている)", detail: 'PlantCommand(\'y\') を返す', tone: 'accent' },
        { id: 'rt-2', label: '花がある', detail: 'MoveCommand(1) を返す', tone: 'reference' },
      ],
    ],
    edges: [['rt-0', 'rt-1'], ['rt-0', 'rt-2']],
  },
  undoMemory: {
    summary: 'undo-redo.cs の命令は、する前の様子を自分で覚えます。だから押されるたびに新しい命令を作ります(Make)。',
    rows: [
      [
        { id: 'um-0', label: 'MoveCommand', detail: 'before = 動く前の位置', code: false, tone: 'value' },
        { id: 'um-1', label: 'PlantCommand', detail: 'plot = 植えた区画\nbefore = 前にあった物', tone: 'value' },
      ],
      [{ id: 'um-2', label: 'Undo', detail: '覚えた値を\nそのまま戻す', tone: 'accent' }],
    ],
    edges: [['um-0', 'um-2'], ['um-1', 'um-2']],
  },
  stackShape: {
    summary: 'Stack は、後から積んだ物を先に取り出す入れ物です。Push で上に積み、Pop でいちばん上を取り出します。取り消しは、いちばん新しい命令から順に戻します。',
    rows: [
      [{ id: 'sk-0', label: 'Push', detail: '上に積む', code: false, tone: 'value' }],
      [{ id: 'sk-1', label: 'done の中', detail: '上から 左へ 1 つ・黄を植える\n右へ 1 つ・赤を植える', tone: 'reference' }],
      [{ id: 'sk-2', label: 'Pop', detail: 'いちばん上\n(いちばん新しい命令)', code: false, tone: 'accent' }],
    ],
    edges: [['sk-0', 'sk-1'], ['sk-1', 'sk-2']],
  },
  replant: {
    summary: '同じ区画に植え直した命令を取り消すと、植え直す前の花に戻ります。PlantCommand が、植える前にあった物を覚えているからです。',
    rows: [
      [{ id: 'rp-0', label: 'r を植える', detail: '[r].....\nbefore = \'.\'', tone: 'value' }],
      [{ id: 'rp-1', label: '同じ区画に y', detail: '[y].....\nbefore = \'r\'', tone: 'value' }],
      [{ id: 'rp-2', label: 'z で取り消す', detail: '[r].....\n赤に戻る', tone: 'success' }],
    ],
    edges: [['rp-0', 'rp-1'], ['rp-1', 'rp-2']],
  },
  twoStacks: {
    summary: '取り消すと done から undone へ、やり直すと undone から done へ移ります。新しい命令をすると、undone は空にします。',
    rows: [
      [
        { id: 'ts-0', label: 'done(した命令)', detail: 'z で Pop して Undo', tone: 'accent' },
        { id: 'ts-1', label: 'undone(取り消した命令)', detail: 'x で Pop して Execute', tone: 'reference' },
      ],
      [{ id: 'ts-2', label: '新しい命令', detail: 'done に Push\nundone.Clear()', code: false, tone: 'warning' }],
    ],
    edges: [['ts-0', 'ts-1'], ['ts-1', 'ts-0'], ['ts-2', 'ts-0']],
  },
  undoTrace: {
    summary: 'undo-redo.cs の 4〜6 押し目です。a で左へ動いた後、z で 2 回取り消すと、黄色を植える前まで戻ります。',
    rows: [
      [{ id: 'ut-0', label: 'a', detail: '[r]y....  した 4 個', code: true, tone: 'neutral' }],
      [{ id: 'ut-1', label: 'z', detail: 'r[y]....  取り消した 1 個', code: true, tone: 'accent' }],
      [{ id: 'ut-2', label: 'z', detail: 'r[.]....  取り消した 2 個', code: true, tone: 'accent' }],
    ],
    edges: [['ut-0', 'ut-1'], ['ut-1', 'ut-2']],
  },
  replayRecord: {
    summary: 'replay.cs は、命令と出たフレームを組にして記録します。再生では、キーを見ずに記録だけを見て、同じフレームに同じ命令を出します。',
    rows: [
      [{ id: 'rr-0', label: '遊ぶ', detail: 'r.d.y..dr', code: true, tone: 'neutral' }],
      [{ id: 'rr-1', label: '記録(5 個)', detail: '(1, r) (3, d) (5, y)\n(8, d) (9, r)', code: true, tone: 'reference' }],
      [
        { id: 'rr-2', label: '遊んだ花壇', detail: 'ry[r]...', code: true, tone: 'success' },
        { id: 'rr-3', label: '再生した花壇', detail: 'ry[r]...', code: true, tone: 'success' },
      ],
    ],
    edges: [['rr-0', 'rr-1'], ['rr-0', 'rr-2'], ['rr-1', 'rr-3']],
  },
  replayUses: {
    summary: '記録を残しておくと、遊んだ様子を後で見せ直したり、同じ動きを何度でも確かめたりできます。記録に要るのは命令とフレームの番号だけです。',
    rows: [
      [{ id: 'ru-0', label: '記録', detail: '命令とフレームの番号\n5 組', tone: 'reference' }],
      [
        { id: 'ru-1', label: '見せ直す', detail: '遊んだ様子を\n最初から再生する', tone: 'success' },
        { id: 'ru-2', label: '確かめ直す', detail: '同じ命令で\n同じ花壇になるか', tone: 'success' },
      ],
    ],
    edges: [['ru-0', 'ru-1'], ['ru-0', 'ru-2']],
  },
  lambdaShape: {
    summary: 'lambda.cs の辞書です。キーごとに、花壇を受け取って何かをするラムダ式を入れ、keys[key](garden) で呼びます。',
    rows: [
      [{ id: 'ls-0', label: 'Dictionary<char, Action<Garden>>', detail: "keys['a'] = g => g.Move(-1);", code: false, tone: 'reference' }],
      [{ id: 'ls-1', label: '呼ぶ', detail: 'keys[key](garden);', code: true, tone: 'accent' }],
      [{ id: 'ls-2', label: '4 押しの後', detail: '.r[y]...', code: true, tone: 'success' }],
    ],
    edges: [['ls-0', 'ls-1'], ['ls-1', 'ls-2']],
  },
  classOrLambda: {
    summary: '動作 1 つだけの命令はラムダ式で短く書けます。取り消しのように「覚えておく値」が要るときは、クラスにします。',
    rows: [
      [
        { id: 'cl-0', label: 'ラムダ式', detail: "g => g.Move(-1)\n短い・覚える値なし", tone: 'value' },
        { id: 'cl-1', label: 'クラス', detail: 'Execute と Undo\nbefore などを覚える', tone: 'accent' },
      ],
      [
        { id: 'cl-2', label: '向いている', detail: '付け替えだけ\n記録と再生', tone: 'success' },
        { id: 'cl-3', label: '向いている', detail: '取り消し・やり直し\n名前を表示する', tone: 'success' },
      ],
    ],
    edges: [['cl-0', 'cl-2'], ['cl-1', 'cl-3']],
  },
  whenNot: {
    summary: 'キーと動作の組が変わらず、取り消しも記録もしない小さな遊びなら、switch で直接呼ぶほうが短く読みやすいです。',
    rows: [
      [
        { id: 'wn-0', label: '組が変わらない', detail: '付け替えない\n操作する人は 1 人', tone: 'neutral' },
        { id: 'wn-1', label: '取り消さない', detail: '記録も再生もしない', tone: 'neutral' },
      ],
      [{ id: 'wn-2', label: 'switch で直接呼ぶ', detail: 'クラスが増えない', tone: 'reference' }],
    ],
    edges: [['wn-0', 'wn-2'], ['wn-1', 'wn-2']],
  },
  ex1: {
    summary: '演習1の PullCommand です。Execute で区画と花を覚えてから抜き、Undo で同じ区画に同じ花を戻します。',
    rows: [
      [{ id: 'e1-0', label: 'p(抜く)', detail: 'r[y]... → r[.]...', code: true, tone: 'warning' }],
      [{ id: 'e1-1', label: '覚える', detail: "plot = 1、before = 'y'", code: true, tone: 'value' }],
      [{ id: 'e1-2', label: 'z(取り消す)', detail: 'r[.]... → r[y]...', code: true, tone: 'success' }],
    ],
    edges: [['e1-0', 'e1-1'], ['e1-1', 'e1-2']],
  },
  ex2: {
    summary: '演習2で x を 2 回押すと、取り消した 2 個が、取り消した順と逆の順でやり直されます。',
    rows: [
      [{ id: 'e2-0', label: 'z を 2 回', detail: 'undone: 上から r・d', code: false, tone: 'accent' }],
      [{ id: 'e2-1', label: 'x 1 回目', detail: 'r をやり直す [r].....', code: true, tone: 'success' }],
      [{ id: 'e2-2', label: 'x 2 回目', detail: 'd をやり直す r[.]....', code: true, tone: 'success' }],
    ],
    edges: [['e2-0', 'e2-1'], ['e2-1', 'e2-2']],
  },
  unityFlow: {
    summary: 'Unity の GardenInput です。Keyboard.current で押されたキーを見て、辞書から命令を作り、Run に渡します。',
    rows: [
      [{ id: 'uf-0', label: 'Keyboard.current', detail: 'keyboard[Key.D]\n.wasPressedThisFrame', code: true, tone: 'neutral' }],
      [{ id: 'uf-1', label: '辞書 bindings', detail: 'Key.D → () => new MoveCommand(1)', code: true, tone: 'reference' }],
      [{ id: 'uf-2', label: 'Run(command)', detail: 'Execute → done に Push', code: false, tone: 'accent' }],
      [{ id: 'uf-3', label: 'GardenBed の Update', detail: '花と庭師の箱を\n文字に合わせて置く', tone: 'success' }],
    ],
    edges: [['uf-0', 'uf-1'], ['uf-1', 'uf-2'], ['uf-2', 'uf-3']],
  },
  unityRun: {
    summary: 'Unity の GardenInput では、キーから来た命令も、テストや自動で動かす係から来た命令も、同じ Run を通ります。どれも done に積まれ、同じように取り消せます。',
    rows: [
      [
        { id: 'ur-0', label: 'キー', detail: 'Update で\n辞書から作る', tone: 'neutral' },
        { id: 'ur-1', label: 'テスト・自動の係', detail: 'new MoveCommand(1)\nなどを渡す', tone: 'neutral' },
      ],
      [{ id: 'ur-2', label: 'Run(command)', detail: 'Execute して done に積む\nundone は空にする', tone: 'accent' }],
      [{ id: 'ur-3', label: 'Undo・Redo', detail: 'Z・X でも\nメソッドからでも', tone: 'success' }],
    ],
    edges: [['ur-0', 'ur-2'], ['ur-1', 'ur-2'], ['ur-2', 'ur-3']],
  },
  unityFunc: {
    summary: 'Unity の辞書には、命令そのものではなく「命令を作る関数」(Func<IGardenCommand>)を入れます。押すたびに新しい命令ができ、それぞれが取り消し用の値を覚えます。',
    rows: [
      [
        { id: 'un-0', label: '命令そのものを入れる', detail: '1 つの命令を使い回す\nbefore が上書きされる', tone: 'warning' },
        { id: 'un-1', label: '作る関数を入れる', detail: '押すたびに new する\nbefore は命令ごと', tone: 'success' },
      ],
    ],
    edges: [['un-0', 'un-1']],
  },
} satisfies Diagrams;

export const stateDiagrams = {
  flagsTrace: {
    summary: 'flags.cs の 4 フレームです。1 フレーム目に線をつなぎ、2 フレーム目に u で飛ぶと、旗が 2 本とも立ちます。',
    rows: [
      [
        { id: 'ft-0', label: '1: c', detail: '飛ぶ False・充電 True\n電池 50', tone: 'success' },
        { id: 'ft-1', label: '2: u', detail: '飛ぶ True・充電 True\n電池 60', tone: 'danger' },
      ],
      [
        { id: 'ft-2', label: '3: c', detail: '飛ぶ True・充電 False\n電池 50', tone: 'neutral' },
        { id: 'ft-3', label: '4: u', detail: '飛ぶ True・充電 False\n電池 40', tone: 'neutral' },
      ],
    ],
    edges: [['ft-0', 'ft-1'], ['ft-1', 'ft-2'], ['ft-2', 'ft-3']],
  },
  flagsCombos: {
    summary: 'flags.cs の旗 2 本は、4 通りの組み合わせを作ります。そのうち「飛んでいて、充電もしている」は、あってはいけない組み合わせです。',
    rows: [
      [
        { id: 'fc-0', label: '飛ぶ False・充電 False', detail: '着地', tone: 'success' },
        { id: 'fc-1', label: '飛ぶ True・充電 False', detail: '飛行', tone: 'success' },
      ],
      [
        { id: 'fc-2', label: '飛ぶ False・充電 True', detail: '充電', tone: 'success' },
        { id: 'fc-3', label: '飛ぶ True・充電 True', detail: 'あってはいけない\n2 フレーム目に起きた', tone: 'danger' },
      ],
    ],
    edges: [],
  },
  flagsChecks: {
    summary: '旗のまま直すには、キーごとに「ほかの旗が立っていないか」を確かめる if を足すことになります。様子が 1 つ増えるたびに、確かめる組み合わせも増えます。',
    rows: [
      [{ id: 'fk-0', label: "u が押された", detail: 'if (!charging) flying = true;', code: true, tone: 'value' }],
      [{ id: 'fk-1', label: "c が押された", detail: 'if (!flying) charging = !charging;', code: true, tone: 'value' }],
      [{ id: 'fk-2', label: '旗が 3 本になると', detail: '8 通りの組み合わせ\nを確かめ直す', tone: 'warning' }],
    ],
    edges: [['fk-0', 'fk-2'], ['fk-1', 'fk-2']],
  },
  enumOne: {
    summary: 'enum-switch.cs では、様子を enum の 1 つの値で持ちます。値は同時に 1 つだけなので、「飛びながら充電」は書けません。',
    rows: [
      [{ id: 'eo-0', label: 'DroneState state', detail: 'Landed・Flying・Charging\nのどれか 1 つ', code: false, tone: 'accent' }],
      [
        { id: 'eo-1', label: 'switch (state)', detail: '今の様子ごとに\nキーへの反応を書く', tone: 'value' },
        { id: 'eo-2', label: '2 フレーム目の u', detail: '充電中なので無視\nCharging、電池 70', tone: 'success' },
      ],
    ],
    edges: [['eo-0', 'eo-1'], ['eo-1', 'eo-2']],
  },
  transitions: {
    summary: 'ドローンの様子と、移るきっかけです。着地から飛行へは u、飛行から着地へは l か電池切れ、着地と充電の間は c で移ります。',
    rows: [
      [{ id: 'tr-0', label: '飛行', detail: '毎フレーム電池 -10', tone: 'accent' }],
      [{ id: 'tr-1', label: '着地', detail: 'u で飛行へ\nc で充電へ', tone: 'neutral' }],
      [{ id: 'tr-2', label: '充電', detail: '毎フレーム電池 +20\n(100 まで)', tone: 'success' }],
    ],
    edges: [['tr-1', 'tr-0'], ['tr-0', 'tr-1'], ['tr-1', 'tr-2'], ['tr-2', 'tr-1']],
  },
  enumGrows: {
    summary: 'enum-grows.cs で、着陸の仕事(プロペラを止める・枚数を知らせる)は、l の所にしか書いていません。電池切れで着陸した 3 フレーム目には、どちらも行われません。',
    rows: [
      [
        { id: 'eg-0', label: 'l で着陸', detail: 'propeller = false\n枚数を知らせる', tone: 'success' },
        { id: 'eg-1', label: '電池 0 で着陸', detail: 'state = Landed だけ\n(書き忘れ)', tone: 'danger' },
      ],
      [{ id: 'eg-2', label: '3 フレーム目', detail: 'Landed、電池 0、プロペラ 回る', code: true, tone: 'warning' }],
    ],
    edges: [['eg-1', 'eg-2']],
  },
  enumScatter: {
    summary: 'switch で書くと、1 つの様子についての仕事が、キーへの反応・毎フレームの仕事・入るとき・出るときとして、あちこちに散らばります。',
    rows: [
      [
        { id: 'es-0', label: 'キーの switch', detail: 'case Flying:', code: true, tone: 'neutral' },
        { id: 'es-1', label: '毎フレームの if', detail: 'if (state == Flying)', code: true, tone: 'neutral' },
      ],
      [{ id: 'es-2', label: '飛行についての仕事', detail: 'photos・propeller は\n飛行中だけの値なのに外にある', tone: 'warning' }],
    ],
    edges: [['es-0', 'es-2'], ['es-1', 'es-2']],
  },
  enumFrames: {
    summary: 'enum-switch.cs の 4 フレームです。充電中の u は無視され、c で着地に戻ってから、u で飛びます。',
    rows: [
      [
        { id: 'ef-0', label: '1: c', detail: 'Charging、電池 50', tone: 'success' },
        { id: 'ef-1', label: '2: u', detail: 'Charging のまま\n電池 70', tone: 'reference' },
      ],
      [
        { id: 'ef-2', label: '3: c', detail: 'Landed、電池 70', tone: 'neutral' },
        { id: 'ef-3', label: '4: u', detail: 'Flying、電池 60', tone: 'accent' },
      ],
    ],
    edges: [['ef-0', 'ef-1'], ['ef-1', 'ef-2'], ['ef-2', 'ef-3']],
  },
  stateClass: {
    summary: 'state-pattern.cs では、様子ごとにクラスを作り、キーへの反応・毎フレームの仕事・入るとき・出るときの仕事を、そのクラスにまとめます。',
    rows: [
      [{ id: 'sc-0', label: 'interface IDroneState', detail: 'Handle・Update\nEnter・Exit', code: false, tone: 'accent' }],
      [
        { id: 'sc-1', label: 'LandedState', detail: 'u → 飛行\nc → 充電', tone: 'neutral' },
        { id: 'sc-2', label: 'FlyingState', detail: 'photos を持つ\nExit でプロペラを止める', tone: 'value' },
      ],
      [{ id: 'sc-3', label: 'ChargingState', detail: 'c → 着地\n毎フレーム +20', tone: 'success' }],
    ],
    edges: [['sc-0', 'sc-1'], ['sc-0', 'sc-2'], ['sc-0', 'sc-3']],
  },
  nullMeans: {
    summary: 'Handle と Update が返す物の意味です。次の様子のオブジェクトを返したら移り、null を返したら今の様子のままです。',
    rows: [
      [
        { id: 'nm-0', label: 'new FlyingState() を返す', detail: '飛行へ移る', tone: 'accent' },
        { id: 'nm-1', label: 'null を返す', detail: '今の様子のまま\n(p で撮った、など)', tone: 'neutral' },
      ],
      [{ id: 'nm-2', label: 'Drone の ChangeTo', detail: 'null なら何もしない', tone: 'reference' }],
    ],
    edges: [['nm-0', 'nm-2'], ['nm-1', 'nm-2']],
  },
  changeTo: {
    summary: 'Drone の ChangeTo は、次の様子が返ってきたら、出る仕事 → 入れ替え → 入る仕事 の順にします。どこから着陸しても、この 3 つが必ず通ります。',
    rows: [
      [{ id: 'ct-0', label: '次の様子が返る', detail: 'new LandedState()', code: true, tone: 'neutral' }],
      [{ id: 'ct-1', label: 'State.Exit(this)', detail: 'プロペラを止める\n枚数を知らせる', tone: 'warning' }],
      [{ id: 'ct-2', label: 'State = next', detail: '入れ替える', tone: 'reference' }],
      [{ id: 'ct-3', label: 'State.Enter(this)', detail: '新しい様子の\n入る仕事', tone: 'success' }],
    ],
    edges: [['ct-0', 'ct-1'], ['ct-1', 'ct-2'], ['ct-2', 'ct-3']],
  },
  perStateData: {
    summary: '写真の枚数 photos は飛行中にだけ意味がある数なので、FlyingState の中に持たせます。飛ぶたびに新しい FlyingState を作るので、0 から数え直されます。',
    rows: [
      [
        { id: 'pd-0', label: '1 回目の飛行', detail: 'p を 2 回 → 2 枚', tone: 'value' },
        { id: 'pd-1', label: '2 回目の飛行', detail: '新しい FlyingState\n0 枚から', tone: 'value' },
      ],
      [{ id: 'pd-2', label: 'enum のときは', detail: 'photos = 0 を\n自分で書き忘れないように', tone: 'warning' }],
    ],
    edges: [],
  },
  whoDecides: {
    summary: '次の様子を決めるのは、今の様子のクラスです(移るときに次の様子を返す)。実際に入れ替えるのは Drone の ChangeTo だけです。',
    rows: [
      [
        { id: 'wd-0', label: '決める', detail: 'Handle・Update が\n次の様子か null を返す', tone: 'accent' },
        { id: 'wd-1', label: '入れ替える', detail: 'Drone.ChangeTo だけ\nState は private set', tone: 'reference' },
      ],
    ],
    edges: [['wd-0', 'wd-1']],
  },
  hierarchy: {
    summary: '様子が増えて、いくつかの様子に同じ反応(どれでも p で撮る、など)が出てきたら、共通の反応を親の様子にまとめる形もあります。',
    rows: [
      [{ id: 'hi-0', label: '空にいる(親)', detail: 'p で撮る\n電池 0 で着地', tone: 'reference' }],
      [
        { id: 'hi-1', label: 'ふつうに飛ぶ', detail: '親に無い反応だけ書く', tone: 'neutral' },
        { id: 'hi-2', label: 'その場で止まる', detail: '親に無い反応だけ書く', tone: 'neutral' },
      ],
    ],
    edges: [['hi-0', 'hi-1'], ['hi-0', 'hi-2']],
  },
  pushdown: {
    summary: '「写真の画面を見て、閉じたら前の様子に戻る」ように、戻り先を覚えたいときは、様子を Stack に積む形もあります。',
    rows: [
      [{ id: 'pu-0', label: 'Push(写真を見る)', detail: '今の様子の上に積む', tone: 'accent' }],
      [{ id: 'pu-1', label: 'Pop', detail: '下にあった様子に戻る\n(着地でも飛行でも)', tone: 'success' }],
    ],
    edges: [['pu-0', 'pu-1']],
  },
  threeWays: {
    summary: 'この回の 3 つの書き方の比べです。下へ行くほど、ありえない組み合わせと書き忘れが起きにくくなり、そのぶんクラスが増えます。',
    rows: [
      [{ id: 'tw-0', label: 'bool の旗', detail: '短い\nありえない組み合わせが起きる', tone: 'warning' }],
      [{ id: 'tw-1', label: 'enum と switch', detail: '1 つの値\n仕事が散らばる', tone: 'neutral' }],
      [{ id: 'tw-2', label: '様子ごとのクラス', detail: '仕事がまとまる\nクラスが増える', tone: 'success' }],
    ],
    edges: [['tw-0', 'tw-1'], ['tw-1', 'tw-2']],
  },
  whenNot: {
    summary: '様子が 2 つで反応も少ないなら、bool 1 本や enum と switch で十分です。様子ごとのクラスは、様子や入る・出る仕事が増えてから考えます。',
    rows: [
      [
        { id: 'sn-0', label: '様子が 2 つ', detail: 'bool 1 本で足りる', tone: 'neutral' },
        { id: 'sn-1', label: '様子が少なく仕事も少ない', detail: 'enum と switch', tone: 'neutral' },
      ],
      [{ id: 'sn-2', label: '同時に 2 つの様子', detail: '飛び方と撮影の様子は\n別々の様子として持つ', tone: 'reference' }],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習1では、飛行中の l と、充電中の c で、着地に戻れるようにします。',
    rows: [
      [
        { id: 's1-0', label: 'case DroneState.Flying', detail: "l → Landed", code: true, tone: 'value' },
        { id: 's1-1', label: 'case DroneState.Charging', detail: "c → Landed", code: true, tone: 'value' },
      ],
      [{ id: 's1-2', label: '5 フレーム目', detail: 'l → Landed、電池 60', code: true, tone: 'success' }],
    ],
    edges: [['s1-0', 's1-2']],
  },
  ex2: {
    summary: '演習2の ChargingState です。4 フレーム目で電池は 100 になり、それ以上は増えません。',
    rows: [
      [{ id: 's2-0', label: 'Update', detail: 'Math.Min(電池 + 20, 100)', code: true, tone: 'value' }],
      [{ id: 's2-1', label: '電池', detail: '50 → 70 → 90 → 100', code: true, tone: 'success' }],
      [{ id: 's2-2', label: 'Handle', detail: "c → new LandedState()", code: true, tone: 'reference' }],
    ],
    edges: [['s2-0', 's2-1'], ['s2-1', 's2-2']],
  },
  unityStates: {
    summary: 'Unity の Drone は、Update でキーを文字にして今の様子に渡し、続けて Tick(毎フレームの仕事)を頼みます。電池の増減には Time.deltaTime を掛けます。',
    rows: [
      [{ id: 'us-0', label: 'Drone の Update', detail: 'キー → Handle(文字)\nTick(drone, deltaTime)', tone: 'accent' }],
      [
        { id: 'us-1', label: 'FlyingState', detail: '1 秒に 10 減る\nEnter で浮かぶ', tone: 'value' },
        { id: 'us-2', label: 'ChargingState', detail: '1 秒に 20 増える\nEnter で線をつなぐ', tone: 'success' },
      ],
    ],
    edges: [['us-0', 'us-1'], ['us-0', 'us-2']],
  },
  unityBattery: {
    summary: 'Unity では 1 フレームの長さが決まっていないので、電池の増減に Time.deltaTime(前のフレームからの秒数)を掛けます。1 フレームが 0.1 秒なら、飛行中は 1 フレームに 1 減ります。',
    rows: [
      [{ id: 'ub-0', label: '飛行', detail: '10 × Time.deltaTime\nずつ減る', tone: 'value' }],
      [
        { id: 'ub-1', label: '0.1 秒のフレーム', detail: '1 ずつ減る\n3 秒で 30 → 0', tone: 'neutral' },
        { id: 'ub-2', label: '0.02 秒のフレーム', detail: '0.2 ずつ減る\nやはり 3 秒で 0', tone: 'neutral' },
      ],
    ],
    edges: [['ub-0', 'ub-1'], ['ub-0', 'ub-2']],
  },
  unityEnterExit: {
    summary: '線をつなぐ・外すのは ChargingState の Enter と Exit だけです。どこから充電に入っても出ても、線の見た目が様子と合います。',
    rows: [
      [
        { id: 'ue-0', label: 'Enter', detail: 'drone.Cable = true', code: true, tone: 'success' },
        { id: 'ue-1', label: 'Exit', detail: 'drone.Cable = false', code: true, tone: 'warning' },
      ],
      [{ id: 'ue-2', label: 'Drone の Draw', detail: '線の箱を Cable に合わせて\n出したり隠したりする', tone: 'reference' }],
    ],
    edges: [['ue-0', 'ue-2'], ['ue-1', 'ue-2']],
  },
} satisfies Diagrams;

export const observerDiagrams = {
  listenersIntro: {
    summary: '魚が釣れたことを知りたい相手です。図鑑は新しい種類なら載せ、音は毎回鳴り、画面は 50cm 以上だけ出し、大会は数を数えます。',
    rows: [
      [{ id: 'oli-0', label: '釣れた', detail: 'Fish(名前, 大きさ)', code: false, tone: 'value' }],
      [
        { id: 'oli-1', label: '図鑑', detail: '新しい種類なら載せる', tone: 'neutral' },
        { id: 'oli-2', label: '音', detail: '毎回 ♪ピロン', tone: 'neutral' },
      ],
      [
        { id: 'oli-3', label: '画面', detail: '50cm 以上で 大物!', tone: 'neutral' },
        { id: 'oli-4', label: '大会', detail: '釣れた数を数える', tone: 'neutral' },
      ],
    ],
    edges: [['oli-0', 'oli-1'], ['oli-0', 'oli-2'], ['oli-0', 'oli-3'], ['oli-0', 'oli-4']],
  },
  direct: {
    summary: 'direct.cs の竿は、図鑑・音・画面を自分で直接呼びます。大会が始まっても、竿を書き換えない限り、大会には知らせが届きません。',
    rows: [
      [{ id: 'od-0', label: '竿の Catch', detail: 'book.OnCaught(fish)\n音・画面も直接', tone: 'value' }],
      [
        { id: 'od-1', label: '図鑑・音・画面', detail: '竿が名前を知っている', tone: 'success' },
        { id: 'od-2', label: '大会', detail: '竿が知らない\n記録 0 匹', tone: 'danger' },
      ],
    ],
    edges: [['od-0', 'od-1']],
  },
  coupling: {
    summary: '直接呼ぶ竿は、知らせたい相手が増えるたびに書き換えになります。竿は「釣れた」ことだけを知らせ、誰が聞くかは知らないようにします。',
    rows: [
      [
        { id: 'oc-0', label: '直接呼ぶ竿', detail: '相手を足すたびに\n竿を書き換える', tone: 'warning' },
        { id: 'oc-1', label: '一覧を持つ竿', detail: '聞きたい相手が\n自分で一覧に入る', tone: 'success' },
      ],
    ],
    edges: [['oc-0', 'oc-1']],
  },
  listShape: {
    summary: 'observer.cs の竿は、聞きたい相手の一覧(List<ICatchListener>)を持ち、釣れたら一覧の全員の OnCaught を順に呼びます。',
    rows: [
      [{ id: 'ol-0', label: '竿の一覧', detail: '図鑑 → 音 → 画面 → 大会', tone: 'reference' }],
      [{ id: 'ol-1', label: 'Catch(fish)', detail: 'foreach で 1 人ずつ\nlistener.OnCaught(fish)', code: false, tone: 'accent' }],
      [{ id: 'ol-2', label: '大会の記録', detail: '2 匹', tone: 'success' }],
    ],
    edges: [['ol-0', 'ol-1'], ['ol-1', 'ol-2']],
  },
  roles: {
    summary: '知らせる側(竿)と聞く側(図鑑・大会など)の決まりは、ICatchListener の OnCaught 1 つだけです。',
    rows: [
      [
        { id: 'or-0', label: '知らせる側', detail: '竿: Subscribe・Unsubscribe\nCatch で全員を呼ぶ', tone: 'value' },
        { id: 'or-1', label: '聞く側', detail: 'ICatchListener\nOnCaught(Fish)', tone: 'accent' },
      ],
    ],
    edges: [['or-0', 'or-1']],
  },
  eventKeyword: {
    summary: 'C# の event は、一覧・登録・解除・全員を呼ぶ、をまとめて持っています。+= で登録、-= で解除、Invoke で全員を順に呼びます。',
    rows: [
      [
        { id: 'oe-0', label: '+=', detail: 'rod.Caught += book.OnCaught;', code: true, tone: 'success' },
        { id: 'oe-1', label: '-=', detail: 'rod.Caught -= summer.OnCaught;', code: true, tone: 'warning' },
      ],
      [{ id: 'oe-2', label: 'Caught?.Invoke(fish)', detail: '登録した順に全員を呼ぶ\n誰もいなければ何もしない', tone: 'accent' }],
    ],
    edges: [['oe-0', 'oe-2'], ['oe-1', 'oe-2']],
  },
  listOrEvent: {
    summary: '自分で書いた一覧と、C# の event の対応です。することは同じで、書き方だけが違います。',
    rows: [
      [
        { id: 'loe-0', label: '自分で書いた一覧', detail: 'List<ICatchListener>\nSubscribe・Unsubscribe', tone: 'neutral' },
        { id: 'loe-1', label: 'C# の event', detail: 'event Action<Fish>\n+=・-=', tone: 'accent' },
      ],
      [
        { id: 'loe-2', label: '全員を呼ぶ', detail: 'foreach で OnCaught', tone: 'neutral' },
        { id: 'loe-3', label: '全員を呼ぶ', detail: 'Caught?.Invoke(fish)', tone: 'accent' },
      ],
    ],
    edges: [['loe-0', 'loe-2'], ['loe-1', 'loe-3']],
  },
  eventLambda: {
    summary: 'event.cs で登録した 3 つです。Action<Fish>(Fish を 1 つ受け取り、何も返さない)に合えば、メソッドでもラムダ式でも登録できます。',
    rows: [
      [
        { id: 'oel-0', label: 'book.OnCaught', detail: 'FishBook のメソッド', tone: 'value' },
        { id: 'oel-1', label: 'fish => ...', detail: '音のラムダ式', tone: 'value' },
      ],
      [{ id: 'oel-2', label: 'contest.OnCaught', detail: 'Contest のメソッド', tone: 'value' }],
      [{ id: 'oel-3', label: 'rod.Caught', detail: '図鑑 → 音 → 大会 の順', tone: 'accent' }],
    ],
    edges: [['oel-0', 'oel-3'], ['oel-1', 'oel-3'], ['oel-2', 'oel-3']],
  },
  sync: {
    summary: 'event.cs で、Invoke は全員を呼び終えるまで戻りません。「(竿に戻った)」は、いつも大会の行の後に出ます。',
    rows: [
      [{ id: 'os-0', label: 'Invoke', detail: '図鑑 → 音 → 大会', tone: 'accent' }],
      [{ id: 'os-1', label: '全員が終わる', detail: '1 人が遅いと\n竿も待たされる', tone: 'warning' }],
      [{ id: 'os-2', label: '(竿に戻った)', detail: 'Catch の続き', tone: 'neutral' }],
    ],
    edges: [['os-0', 'os-1'], ['os-1', 'os-2']],
  },
  syncTrace: {
    summary: 'event.cs で、フナ 20cm が釣れたときに出た行の順です。図鑑・音・大会が終わってから、竿に戻ります。',
    rows: [
      [{ id: 'ost-0', label: '1', detail: '図鑑: フナ を登録', tone: 'neutral' }],
      [{ id: 'ost-1', label: '2', detail: '音: ♪ピロン', tone: 'neutral' }],
      [{ id: 'ost-2', label: '3', detail: '大会: 1 匹目', tone: 'neutral' }],
      [{ id: 'ost-3', label: '4', detail: '(竿に戻った)', tone: 'accent' }],
    ],
    edges: [['ost-0', 'ost-1'], ['ost-1', 'ost-2'], ['ost-2', 'ost-3']],
  },
  finishVsLeave: {
    summary: '大会の Finish は「終わった」と覚えるだけで、竿の一覧からは出ません。一覧から出るのは -= だけです。',
    rows: [
      [
        { id: 'ofl-0', label: 'Finish()', detail: 'finished = true\n一覧には残る', tone: 'warning' },
        { id: 'ofl-1', label: '-=', detail: '一覧から外す\nもう呼ばれない', tone: 'success' },
      ],
    ],
    edges: [],
  },
  lapsed: {
    summary: 'lapsed.cs の春の大会は、終わっても解除していないので、竿の一覧に残り続け、終わった後の魚まで数えます。',
    rows: [
      [
        { id: 'ola-0', label: '春の大会', detail: '終わった\n-= を忘れた', tone: 'danger' },
        { id: 'ola-1', label: '夏の大会', detail: '終わった\n-= で解除した', tone: 'success' },
      ],
      [
        { id: 'ola-2', label: 'コイ 60cm', detail: '5 匹目(もう終わったのに)', tone: 'warning' },
        { id: 'ola-3', label: 'コイ 60cm', detail: '呼ばれない', tone: 'neutral' },
      ],
    ],
    edges: [['ola-0', 'ola-2'], ['ola-1', 'ola-3']],
  },
  lapsedTimeline: {
    summary: 'lapsed.cs で、竿の一覧の中身が移り変わる様子です。春の大会は最後まで一覧に残ります。',
    rows: [
      [{ id: 'olt-0', label: 'フナ・コイ', detail: '一覧: 春', tone: 'neutral' }],
      [{ id: 'olt-1', label: 'アユ・フナ', detail: '一覧: 春・夏\n(春はもう終わった)', tone: 'warning' }],
      [{ id: 'olt-2', label: 'コイ 60cm', detail: '一覧: 春\n(夏は -= で外れた)', tone: 'warning' }],
    ],
    edges: [['olt-0', 'olt-1'], ['olt-1', 'olt-2']],
  },
  lapsedKeep: {
    summary: '竿の一覧が春の大会を指している限り、春の大会のオブジェクトは片付けられずに残ります。使い終わった相手は、自分で解除します。',
    rows: [
      [{ id: 'olk-0', label: '竿の一覧', detail: '春の大会を指したまま', tone: 'reference' }],
      [{ id: 'olk-1', label: '春の大会', detail: 'もう使わないのに\n残り続け、呼ばれ続ける', tone: 'warning' }],
    ],
    edges: [['olk-0', 'olk-1']],
  },
  duringList: {
    summary: 'during.cs で、List を foreach で回している途中に、その List から 1 人を取り除くと、InvalidOperationException で止まります。',
    rows: [
      [{ id: 'odl-0', label: 'foreach で回す', detail: '記念品の OnCaught', tone: 'value' }],
      [{ id: 'odl-1', label: '途中で Remove', detail: '記念品が自分を外す', tone: 'warning' }],
      [{ id: 'odl-2', label: '次へ進もうとする', detail: 'InvalidOperationException', code: true, tone: 'danger' }],
    ],
    edges: [['odl-0', 'odl-1'], ['odl-1', 'odl-2']],
  },
  duringWhy: {
    summary: 'foreach は、回している途中で List の中身が変わったことに気付くと、それ以上進まずに例外を投げます。どこまで回したかが分からなくなるからです。',
    rows: [
      [{ id: 'odw-0', label: '回し始める', detail: '記念品・音', tone: 'neutral' }],
      [{ id: 'odw-1', label: '記念品が自分を外す', detail: '一覧は 音 だけになる', tone: 'warning' }],
      [{ id: 'odw-2', label: 'foreach が気付く', detail: '次へ進まずに止まる', tone: 'danger' }],
    ],
    edges: [['odw-0', 'odw-1'], ['odw-1', 'odw-2']],
  },
  duringEvent: {
    summary: 'event では、Invoke を始めたときの一覧で最後まで呼びます。途中の -= は、次の Invoke から効きます。',
    rows: [
      [
        { id: 'ode-0', label: '1 匹目(フナ)', detail: '記念品が -= する\n音はこの回も鳴る', tone: 'value' },
        { id: 'ode-1', label: '2 匹目(コイ)', detail: '記念品はもういない\n音だけ', tone: 'success' },
      ],
    ],
    edges: [['ode-0', 'ode-1']],
  },
  whenNot: {
    summary: '知らせる相手が 1 人だけで増えないなら、直接呼ぶほうが追いかけやすいです。順番が大事な処理を、聞く側の登録順に頼るのも避けます。',
    rows: [
      [
        { id: 'on-0', label: '相手が 1 人で増えない', detail: '直接呼ぶ', tone: 'neutral' },
        { id: 'on-1', label: '順番が大事', detail: '登録順に頼らず\n順に呼ぶ処理を書く', tone: 'neutral' },
      ],
      [{ id: 'on-2', label: '知らせの中で重い仕事', detail: '竿が待たされる\n(第7回で後に回す)', tone: 'reference' }],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習1の「はかり」です。竿を書き換えずに、+= で登録するだけで、釣れた大きさの合計が出ます。',
    rows: [
      [{ id: 'oe1-0', label: 'rod.Caught += scale.OnCaught;', detail: '竿は変えない', code: false, tone: 'accent' }],
      [{ id: 'oe1-1', label: '合計', detail: '20cm → 75cm', tone: 'success' }],
    ],
    edges: [['oe1-0', 'oe1-1']],
  },
  ex2: {
    summary: '演習2では、終わった春の大会を -= で解除します。コイが釣れても、春の大会の行は出なくなります。',
    rows: [
      [{ id: 'oe2-0', label: 'spring.Finish()', detail: '大会が終わる', tone: 'neutral' }],
      [{ id: 'oe2-1', label: 'rod.Caught -= spring.OnCaught;', detail: '一覧から外す', code: false, tone: 'warning' }],
      [{ id: 'oe2-2', label: 'コイ 55cm', detail: '音だけ鳴る', tone: 'success' }],
    ],
    edges: [['oe2-0', 'oe2-1'], ['oe2-1', 'oe2-2']],
  },
  unityLife: {
    summary: 'Unity では、動いている間だけ聞くように、OnEnable で += し、OnDisable で -= します。消されるときも止められるときも OnDisable が呼ばれるので、解除を忘れません。',
    rows: [
      [{ id: 'ou-0', label: 'OnEnable', detail: 'Rod.Caught += OnCaught;', code: true, tone: 'success' }],
      [{ id: 'ou-1', label: '動いている間', detail: '釣れるたびに呼ばれる', tone: 'accent' }],
      [{ id: 'ou-2', label: 'OnDisable', detail: 'Rod.Caught -= OnCaught;', code: true, tone: 'warning' }],
    ],
    edges: [['ou-0', 'ou-1'], ['ou-1', 'ou-2']],
  },
  unitySetActive: {
    summary: '聞く側を作る順番です。動いていない状態で作り、竿を渡してから動かすと、OnEnable の時点で竿が決まっています。',
    rows: [
      [{ id: 'osa-0', label: 'SetActive(false)', detail: '動いていない状態で作る', code: false, tone: 'neutral' }],
      [{ id: 'osa-1', label: 'AddComponent・Rod = 竿', detail: 'まだ OnEnable は来ない', tone: 'value' }],
      [{ id: 'osa-2', label: 'SetActive(true)', detail: 'OnEnable で += する', code: false, tone: 'success' }],
    ],
    edges: [['osa-0', 'osa-1'], ['osa-1', 'osa-2']],
  },
  unityMKey: {
    summary: 'M で明かりを止めた後に大物が釣れたときです。止めたときに OnDisable で解除されているので、明かりには届きません。',
    rows: [
      [{ id: 'omk-0', label: 'M を押す', detail: 'Lamp.enabled = false', code: false, tone: 'neutral' }],
      [{ id: 'omk-1', label: 'OnDisable', detail: 'Rod.Caught -= OnCaught;', code: true, tone: 'warning' }],
      [
        { id: 'omk-2', label: 'コイ 55cm', detail: '図鑑の棚には届く', tone: 'success' },
        { id: 'omk-3', label: '明かり', detail: '届かない\n点かない', tone: 'neutral' },
      ],
    ],
    edges: [['omk-0', 'omk-1'], ['omk-1', 'omk-2'], ['omk-1', 'omk-3']],
  },
  unityDestroy: {
    summary: '図鑑の棚のゲームオブジェクトを消すときも、Unity は OnDisable を呼びます。解除してから消えるので、その後に釣れても、消えた棚は呼ばれません。',
    rows: [
      [{ id: 'odd-0', label: 'Destroy(棚)', detail: '棚を消す', code: false, tone: 'neutral' }],
      [{ id: 'odd-1', label: 'OnDisable', detail: '-= で解除', tone: 'warning' }],
      [{ id: 'odd-2', label: 'その後に釣れる', detail: '明かりだけに届く\nエラーにならない', tone: 'success' }],
    ],
    edges: [['odd-0', 'odd-1'], ['odd-1', 'odd-2']],
  },
  unityScene: {
    summary: '第6回の場面です。竿は Caught で知らせるだけで、図鑑の棚と大物の明かりは、竿の中身を知らずに聞いています。M で明かりを止めると、その間は届きません。',
    rows: [
      [{ id: 'oun-0', label: 'FishingRod', detail: 'Space で次の魚\nCaught?.Invoke(fish)', tone: 'value' }],
      [
        { id: 'oun-1', label: 'FishBookShelf', detail: '新しい種類なら\n棚に箱を足す', tone: 'success' },
        { id: 'oun-2', label: 'BigCatchLamp', detail: '50cm 以上で\n1 秒点ける', tone: 'accent' },
      ],
    ],
    edges: [['oun-0', 'oun-1'], ['oun-0', 'oun-2']],
  },
} satisfies Diagrams;

export const eventQueueDiagrams = {
  noticeCodes: {
    summary: 'この回の例の出来事です。1 フレーム目に t、2 フレーム目に c を 4 回と l が起き、3・4 フレーム目には何も起きません。',
    rows: [
      [
        { id: 'qnc-0', label: 't', detail: '宝箱を開けた', tone: 'warning' },
        { id: 'qnc-1', label: 'c', detail: 'コインを拾った', tone: 'value' },
      ],
      [{ id: 'qnc-2', label: 'l', detail: 'レベルが上がった', tone: 'reference' }],
      [{ id: 'qnc-3', label: 'フレームごとの出来事', detail: 't ・ ccccl ・ なし ・ なし', tone: 'neutral' }],
    ],
    edges: [['qnc-0', 'qnc-3'], ['qnc-1', 'qnc-3'], ['qnc-2', 'qnc-3']],
  },
  immediate: {
    summary: 'immediate.cs では、出来事が起きたその場で画面に出します。2 フレーム目に 5 個が一度に出て、画面があふれます。',
    rows: [
      [{ id: 'qi-0', label: '2 フレーム目に起きた', detail: 'コイン 4 つ\nレベルが上がった', tone: 'neutral' }],
      [{ id: 'qi-1', label: 'その場で出す', detail: '画面に 5 個', tone: 'danger' }],
      [{ id: 'qi-2', label: '3・4 フレーム目', detail: '何も出ない', tone: 'neutral' }],
    ],
    edges: [['qi-0', 'qi-1'], ['qi-1', 'qi-2']],
  },
  sendAndShow: {
    summary: 'queue.cs では、知らせる側の Send は列の後ろに積むだけです。画面の係が、毎フレームの Update で前から取り出して出します。',
    rows: [
      [{ id: 'qs-0', label: 'Send(お知らせ)', detail: 'waiting.Enqueue\nすぐ戻る', code: false, tone: 'value' }],
      [{ id: 'qs-1', label: '待ち行列', detail: 'Queue<string> waiting', code: true, tone: 'reference' }],
      [{ id: 'qs-2', label: '画面の係の Update', detail: '前から Dequeue\n1 フレームに 2 個まで', tone: 'accent' }],
    ],
    edges: [['qs-0', 'qs-1'], ['qs-1', 'qs-2']],
  },
  fifo: {
    summary: 'Queue は、後ろに積み(Enqueue)、前から取り出す(Dequeue)入れ物です。先に起きた出来事が、先に画面に出ます。',
    rows: [
      [{ id: 'qff-0', label: 'Enqueue', detail: '後ろに積む', code: false, tone: 'value' }],
      [{ id: 'qff-1', label: '列', detail: '前 コイン・コイン・レベル 後ろ', tone: 'reference' }],
      [{ id: 'qff-2', label: 'Dequeue', detail: '前から取り出す', code: false, tone: 'accent' }],
    ],
    edges: [['qff-0', 'qff-1'], ['qff-1', 'qff-2']],
  },
  spread: {
    summary: 'queue.cs では、2 フレーム目の 5 個が、2 個・2 個・1 個と、3 フレームに分かれて出ます。',
    rows: [
      [
        { id: 'qp-0', label: '2 フレーム目', detail: '2 個出す\n待っている 3 個', tone: 'accent' },
        { id: 'qp-1', label: '3 フレーム目', detail: '2 個出す\n待っている 1 個', tone: 'accent' },
      ],
      [{ id: 'qp-2', label: '4 フレーム目', detail: '1 個出す\n待っている 0 個', tone: 'success' }],
    ],
    edges: [['qp-0', 'qp-1'], ['qp-1', 'qp-2']],
  },
  perFrameCompare: {
    summary: '1 フレームに出した数の比べです。その場で出すと 1・5・0・0 個、積んで 2 個ずつ出すと 1・2・2・1 個になります。',
    rows: [
      [
        { id: 'qpc-0', label: 'その場で出す', detail: '1 → 5 → 0 → 0', tone: 'warning' },
        { id: 'qpc-1', label: '積んで 2 個ずつ', detail: '1 → 2 → 2 → 1', tone: 'success' },
      ],
      [{ id: 'qpc-2', label: '出した数の合計', detail: 'どちらも 6 個', tone: 'reference' }],
    ],
    edges: [['qpc-0', 'qpc-2'], ['qpc-1', 'qpc-2']],
  },
  decouple: {
    summary: '待ち行列を挟むと、「いつ起きたか」と「いつ出すか」を分けられます。知らせる側は、画面の係が今いくつ出したかを知らなくてよくなります。',
    rows: [
      [
        { id: 'qd-0', label: '知らせる側', detail: '起きたときに積む', tone: 'value' },
        { id: 'qd-1', label: '画面の係', detail: '出せるときに出す', tone: 'accent' },
      ],
      [{ id: 'qd-2', label: '第6回の event との違い', detail: 'event はその場で全員を呼ぶ\n列は後で 1 人が取り出す', tone: 'reference' }],
    ],
    edges: [['qd-0', 'qd-1']],
  },
  merge: {
    summary: 'merge.cs では、積むときに同じお知らせがもう待っていれば、新しく積まずに Count を 1 増やします。コイン 4 つが「×4」の 1 個にまとまります。',
    rows: [
      [{ id: 'qm-0', label: 'コインを 4 回 Send', detail: '1 回目だけ積む\n2〜4 回目は Count++', tone: 'value' }],
      [{ id: 'qm-1', label: '待ち行列', detail: 'コインを拾った(Count 4)\nレベルが上がった', tone: 'reference' }],
      [{ id: 'qm-2', label: '2 フレーム目', detail: 'コインを拾った ×4\nレベルが上がった', tone: 'success' }],
    ],
    edges: [['qm-0', 'qm-1'], ['qm-1', 'qm-2']],
  },
  mergeWindow: {
    summary: 'まとめられるのは、まだ列で待っている間だけです。出してしまったお知らせとは、まとめません。',
    rows: [
      [
        { id: 'qmw-0', label: '待っている', detail: '同じ物があれば\nCount を 1 増やす', tone: 'success' },
        { id: 'qmw-1', label: 'もう出した', detail: '列にないので\n新しく積む', tone: 'neutral' },
      ],
    ],
    edges: [],
  },
  mergeClass: {
    summary: 'Notice をクラス(参照型)にしたので、列に入ったままの Notice の Count を、foreach の中から書き換えられます。',
    rows: [
      [
        { id: 'qc-0', label: 'class Notice', detail: 'Text・Count\n列は同じ物を指す', tone: 'accent' },
        { id: 'qc-1', label: 'notice.Count++', detail: '列の中の 1 個が\nそのまま増える', tone: 'success' },
      ],
    ],
    edges: [['qc-0', 'qc-1']],
  },
  chainLoop: {
    summary: 'chain.cs で「空になるまで取り出す」と、レベル → 称号 → レベル … と、出すたびに次が積まれ、1 フレームが終わりません(6 個で打ち切り)。',
    rows: [
      [{ id: 'qcl-0', label: 'レベルが上がった を出す', detail: '称号の係が\n称号が増えた を積む', tone: 'value' }],
      [{ id: 'qcl-1', label: '称号が増えた を出す', detail: 'レベルの係が\nレベルが上がった を積む', tone: 'value' }],
      [{ id: 'qcl-2', label: 'while (waiting.Count > 0)', detail: 'いつまでも空にならない', tone: 'danger' }],
    ],
    edges: [['qcl-0', 'qcl-1'], ['qcl-1', 'qcl-2']],
  },
  chainFix: {
    summary: 'フレームの初めに積まれていた数(count)だけ取り出すと、出している途中に積まれた物は次のフレームに回り、毎フレーム終わります。',
    rows: [
      [{ id: 'qf-0', label: 'int count = waiting.Count;', detail: '先に数を決める', code: false, tone: 'accent' }],
      [{ id: 'qf-1', label: 'count 個だけ出す', detail: '途中で積まれた 1 個は\n待たせておく', tone: 'success' }],
      [{ id: 'qf-2', label: '1・2・3 フレーム目', detail: '毎回 1 個出して終わる', tone: 'success' }],
    ],
    edges: [['qf-0', 'qf-1'], ['qf-1', 'qf-2']],
  },
  ring: {
    summary: 'Queue<T> の中では、配列の先頭と末尾の位置を覚えて、取り出した所を次に積む所として使い回しています。端まで来たら、配列の左端へ戻ります。',
    rows: [
      [{ id: 'qr-0', label: '配列', detail: '[ ][コ][レ][ ]\n先頭 1・末尾 3', code: true, tone: 'reference' }],
      [{ id: 'qr-1', label: '取り出す・積む', detail: '中身は動かさず\n位置の数だけ進める', tone: 'accent' }],
    ],
    edges: [['qr-0', 'qr-1']],
  },
  cautions: {
    summary: '待ち行列を使うと、出すのが遅れるぶん、出すときには様子が変わっていることがあります。積みすぎて待ちが長くならないようにも気を付けます。',
    rows: [
      [
        { id: 'qa-0', label: '遅れて出る', detail: '出すときには\n様子が変わっている', tone: 'warning' },
        { id: 'qa-1', label: '待ちがたまる', detail: '出す数より積む数が\n多いと減らない', tone: 'warning' },
      ],
      [{ id: 'qa-2', label: 'どこからでも積める', detail: '誰が積んだか\n追いかけにくくなる', tone: 'reference' }],
    ],
    edges: [],
  },
  whenNot: {
    summary: '起きたらすぐ結果が要る処理(当たったら体力を減らす、など)は、後に回すと困ります。そういう処理は、第6回のようにその場で呼びます。',
    rows: [
      [
        { id: 'qn-0', label: 'すぐ結果が要る', detail: '当たり判定・体力', tone: 'neutral' },
        { id: 'qn-1', label: '数が少なく重くない', detail: 'その場で出して困らない', tone: 'neutral' },
      ],
      [{ id: 'qn-2', label: 'その場で呼ぶ', detail: '第6回の event', tone: 'reference' }],
    ],
    edges: [['qn-0', 'qn-2'], ['qn-1', 'qn-2']],
  },
  ex1: {
    summary: '演習1で 1 フレームに 3 個まで出すと、2 フレーム目に 3 個、3 フレーム目に残りの 2 個が出ます。',
    rows: [
      [
        { id: 'q1-0', label: '2 フレーム目', detail: '3 個出す\n待っている 2 個', tone: 'accent' },
        { id: 'q1-1', label: '3 フレーム目', detail: '2 個出す\n待っている 0 個', tone: 'success' },
      ],
    ],
    edges: [['q1-0', 'q1-1']],
  },
  ex2: {
    summary: '演習2では、1 フレーム目のコイン 2 つが「×2」にまとまります。2 フレーム目のコインは、そのとき待っているコインがもう無いので、新しく積まれます。',
    rows: [
      [{ id: 'q2-0', label: '1 フレーム目', detail: 'コインを拾った ×2', tone: 'success' }],
      [{ id: 'q2-1', label: '2 フレーム目', detail: '宝箱を開けた\n(コインを新しく積む)', tone: 'accent' }],
      [{ id: 'q2-2', label: '3 フレーム目', detail: 'コインを拾った', tone: 'success' }],
    ],
    edges: [['q2-0', 'q2-1'], ['q2-1', 'q2-2']],
  },
  unityQueue: {
    summary: 'Unity の NoticeQueue です。Send は積むだけで、Update でフレームの初めに数を決め、1 フレームに MaxPerFrame 個まで出します。',
    rows: [
      [{ id: 'qu-0', label: 'キー T・C・L', detail: 'Queue.Send(お知らせ)', tone: 'neutral' }],
      [{ id: 'qu-1', label: 'NoticeQueue の Update', detail: 'Math.Min(待ち, MaxPerFrame)\n個だけ取り出す', tone: 'accent' }],
      [{ id: 'qu-2', label: 'Shown で知らせる', detail: '場面が棒を 1 本足す', tone: 'success' }],
    ],
    edges: [['qu-0', 'qu-1'], ['qu-1', 'qu-2']],
  },
  unityFrameStart: {
    summary: 'NoticeQueue の Update の初めに、Math.Min(待っている数, MaxPerFrame) で出す数を決めます。出している途中に Shown の先で積まれても、このフレームの数は増えません。',
    rows: [
      [{ id: 'qfs-0', label: 'Update の初め', detail: 'count を決める', tone: 'accent' }],
      [{ id: 'qfs-1', label: 'count 個だけ Dequeue', detail: '途中で積まれた物は\n列の後ろで待つ', tone: 'value' }],
      [{ id: 'qfs-2', label: '次のフレーム', detail: '待っていた物が出る', tone: 'success' }],
    ],
    edges: [['qfs-0', 'qfs-1'], ['qfs-1', 'qfs-2']],
  },
  unityBars: {
    summary: '撮影では、宝箱 1 つ・コイン 4 つ・レベル 1 つを同じフレームに積み、1 フレームに 1 個ずつ出しました。白い印が 1 つずつ右へずれ、別々のフレームに出たことが見えます。',
    rows: [
      [{ id: 'qb-0', label: '1 本目', detail: '宝箱を開けた\n長さ 1', tone: 'warning' }],
      [{ id: 'qb-1', label: '2 本目', detail: 'コインを拾った ×4\n長さ 4', tone: 'value' }],
      [{ id: 'qb-2', label: '3 本目', detail: 'レベルが上がった\n長さ 1', tone: 'reference' }],
    ],
    edges: [['qb-0', 'qb-1'], ['qb-1', 'qb-2']],
  },
} satisfies Diagrams;
