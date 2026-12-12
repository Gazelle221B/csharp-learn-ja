// ゲームプログラミングのパターンのページに置く、動かない図(ConceptDiagram)のデータです。
// 数はページの C# の例(code/game-patterns)の出力と同じものだけを使います。
import type { ConceptDiagram } from '../reference/concept-diagram';

type Diagrams = Record<string, ConceptDiagram>;

export const overviewDiagrams = {
  shape: {
    summary: '各回は、困ることを動かして見る、パターンで直す、直ったことを確かめる、使わないほうがよい場面を知る、の順に進みます。',
    rows: [
      [{ id: 'shape-0', label: '1. 困ることを見る', detail: '小さな例を動かして\n出力のおかしさを見る', tone: 'warning' }],
      [{ id: 'shape-1', label: '2. パターンで直す', detail: '形を 1 つだけ足して\nもう一度動かす', tone: 'accent' }],
      [{ id: 'shape-2', label: '3. 直ったことを確かめる', detail: '出力と図で\n数が合うかを見る', tone: 'success' }],
      [{ id: 'shape-3', label: '4. 使わない場面を知る', detail: '道具が要らない\nゲームもある', tone: 'reference' }],
    ],
    edges: [['shape-0', 'shape-1'], ['shape-1', 'shape-2'], ['shape-2', 'shape-3']],
  },
  firstThree: {
    summary: '最初の 3 回は、ゲームが毎フレーム動く仕組みを、ループ、1 つずつの更新、入れ替える 2 つの置き場の順に積み上げます。',
    rows: [
      [{ id: 'first-0', label: '第1回 ゲームループ', detail: '入力 → 進める → 描く\nを時間に合わせてくり返す', tone: 'accent' }],
      [{ id: 'first-1', label: '第2回 毎フレームの更新', detail: '物ごとに Update を持たせ\nループが順に呼ぶ', tone: 'value' }],
      [{ id: 'first-2', label: '第3回 二重バッファー', detail: '読む置き場と書く置き場を分け\n書き終えたら入れ替える', tone: 'reference' }],
    ],
    edges: [['first-0', 'first-1'], ['first-1', 'first-2']],
  },
  csharpUsed: {
    summary: 'このパスの例は、学習パスで学んだ C# の書き方だけで書いてあります。',
    rows: [
      [
        { id: 'used-0', label: '制御フロー', detail: 'for・while・配列\nメソッド', tone: 'neutral' },
        { id: 'used-1', label: 'オブジェクト指向', detail: 'クラス・interface\nList<T>', tone: 'neutral' },
      ],
      [
        { id: 'used-2', label: '関数とデータ処理', detail: 'ラムダ式\n(RemoveAll に渡す)', tone: 'neutral' },
        { id: 'used-3', label: '型をもっと知る', detail: 'タプルで 2 つを入れ替える\n参照型の配列', tone: 'neutral' },
      ],
      [{ id: 'used-4', label: 'このパスの例', detail: '小さなコンソールのゲーム\n毎回同じ出力になる', tone: 'success' }],
    ],
    edges: [['used-0', 'used-4'], ['used-1', 'used-4'], ['used-2', 'used-4'], ['used-3', 'used-4']],
  },
} satisfies Diagrams;

export const gameLoopDiagrams = {
  waiting: {
    summary: 'Console.ReadLine は押されるまで止まって待ちますが、ゲームのループは押されていなくても次の周へ進みます。',
    rows: [
      [
        { id: 'wait-0', label: 'これまでのプログラム', detail: 'Console.ReadLine で\n打たれるまで止まる', tone: 'neutral' },
        { id: 'wait-1', label: 'ゲームのループ', detail: '今押されているかを見て\nすぐ次へ進む', tone: 'accent' },
      ],
      [
        { id: 'wait-2', label: '何も押さないと', detail: '画面はずっと同じ', tone: 'warning' },
        { id: 'wait-3', label: '何も押さないと', detail: '入力「なし」として\n進めて描く', tone: 'success' },
      ],
    ],
    edges: [['wait-0', 'wait-2'], ['wait-1', 'wait-3']],
  },
  loopTrace: {
    summary: 'loop.cs の 3 周目と 4 周目です。入力がなくても周は回り、4 周目は左で 1 マス戻ります。',
    rows: [
      [
        { id: 'trace-0', label: '3 周目の入力', detail: 'なし', tone: 'neutral' },
        { id: 'trace-1', label: '4 周目の入力', detail: '左', tone: 'value' },
      ],
      [
        { id: 'trace-2', label: '進める', detail: 'position は 3 のまま' },
        { id: 'trace-3', label: '進める', detail: 'position 3 → 2' },
      ],
      [
        { id: 'trace-4', label: '描く', detail: '...R....', code: true, tone: 'success' },
        { id: 'trace-5', label: '描く', detail: '..R.....', code: true, tone: 'success' },
      ],
    ],
    edges: [['trace-0', 'trace-2'], ['trace-2', 'trace-4'], ['trace-1', 'trace-3'], ['trace-3', 'trace-5']],
  },
  machines: {
    summary: '1 周で 1 マス進めると、同じ 2 秒でも、速い機械は 16 マス、遅い機械は 4 マス進みます。',
    rows: [
      [
        { id: 'mach-0', label: '速い機械', detail: '1 周 125 ミリ秒\n2 秒で 16 周', tone: 'accent' },
        { id: 'mach-1', label: '遅い機械', detail: '1 周 500 ミリ秒\n2 秒で 4 周', tone: 'value' },
      ],
      [
        { id: 'mach-2', label: '進んだ距離', detail: '16 マス' },
        { id: 'mach-3', label: '進んだ距離', detail: '4 マス' },
      ],
      [{ id: 'mach-4', label: '困ること', detail: '同じ時間遊んでも\n機械によって 4 倍の差', tone: 'warning' }],
    ],
    edges: [['mach-0', 'mach-2'], ['mach-1', 'mach-3'], ['mach-2', 'mach-4'], ['mach-3', 'mach-4']],
  },
  lagFast: {
    summary: '刻み 250 ミリ秒で、速い機械(1 周 125 ミリ秒)は 2 周に 1 回だけ進めます。',
    rows: [
      [{ id: 'fast-0', label: '1 周目', detail: 'lag 0 + 125 = 125\n250 に足りない → 進めない', tone: 'neutral' }],
      [{ id: 'fast-1', label: '2 周目', detail: 'lag 125 + 125 = 250\n進める 1 回 → lag 0', tone: 'accent' }],
      [{ id: 'fast-2', label: '2 秒で', detail: '描いた 16 回\n進めた 8 回', tone: 'success' }],
    ],
    edges: [['fast-0', 'fast-1'], ['fast-1', 'fast-2']],
  },
  lagSlow: {
    summary: '同じ刻みで、遅い機械(1 周 500 ミリ秒)は 1 周に 2 回進めます。2 秒で進めた回数は、速い機械と同じ 8 回です。',
    rows: [
      [{ id: 'slow-0', label: '1 周目', detail: 'lag 0 + 500 = 500', tone: 'neutral' }],
      [{ id: 'slow-1', label: '進める', detail: '1 回目 → lag 250\n2 回目 → lag 0', tone: 'value' }],
      [{ id: 'slow-2', label: '2 秒で', detail: '描いた 4 回\n進めた 8 回', tone: 'success' }],
    ],
    edges: [['slow-0', 'slow-1'], ['slow-1', 'slow-2']],
  },
  hiccup: {
    summary: 'hiccup.cs の 3 周目です。900 ミリ秒の遅れのうち 500 ミリ秒分を 5 回で進め、残りの 400 ミリ秒は捨てます。',
    rows: [
      [{ id: 'hic-0', label: '3 周目にかかった時間', detail: '900 ミリ秒(刻み 9 つ分)', tone: 'warning' }],
      [
        { id: 'hic-1', label: '上限まで進める', detail: '5 回\n位置 2 → 7', tone: 'value' },
        { id: 'hic-2', label: '残った遅れ', detail: '400 ミリ秒\n捨てる', tone: 'danger' },
      ],
      [{ id: 'hic-3', label: '4 周目から', detail: 'いつもどおり 1 回ずつ\n位置 8、9', tone: 'success' }],
    ],
    edges: [['hic-0', 'hic-1'], ['hic-0', 'hic-2'], ['hic-1', 'hic-3']],
  },
  spiral: {
    summary: '進める 1 回にかかる時間が刻みより長いと、進めるほど遅れが増えます。上限はこの悪循環を止めます。',
    rows: [
      [{ id: 'spi-0', label: '遅れを取り戻そうと進める', detail: '進める 1 回に\n刻みより長い時間がかかる', tone: 'warning' }],
      [{ id: 'spi-1', label: 'その周が長くなる', detail: '次の周の遅れが\n前より大きい', tone: 'danger' }],
      [{ id: 'spi-2', label: '上限で切る', detail: '残りを捨て、ゲームが\nゆっくりになるだけで済む', tone: 'success' }],
    ],
    edges: [['spi-0', 'spi-1'], ['spi-1', 'spi-2']],
  },
  threeWays: {
    summary: '時間に合わせる 3 つのやり方と、それぞれの困る所です。',
    rows: [
      [
        { id: 'way-0', label: '休んで合わせる', detail: '早く終わった周は\n残り時間を休む', tone: 'neutral' },
        { id: 'way-1', label: '困る所', detail: '遅い機械は休めないので\n遅いまま', tone: 'warning' },
      ],
      [
        { id: 'way-2', label: 'かかった時間を掛ける', detail: '進む量 = 速さ × 時間', tone: 'neutral' },
        { id: 'way-3', label: '困る所', detail: '機械ごとに\n小数の誤差が違う', tone: 'warning' },
      ],
      [
        { id: 'way-4', label: '決まった刻みで進める', detail: '時間を貯めて\n刻みごとに進める', tone: 'accent' },
        { id: 'way-5', label: '気を付ける所', detail: '遅れの上限を決める', tone: 'success' },
      ],
    ],
    edges: [['way-0', 'way-1'], ['way-2', 'way-3'], ['way-4', 'way-5']],
  },
  rounding: {
    summary: 'variable-step.cs の結果です。どちらも 1 秒分進めたのに、小数の誤差で位置が一致しません。',
    rows: [
      [
        { id: 'round-0', label: '0.1 秒 × 10 周', detail: '0.9999999999999999', code: true, tone: 'value' },
        { id: 'round-1', label: '0.5 秒 × 2 周', detail: '1', code: true, tone: 'accent' },
      ],
      [{ id: 'round-2', label: 'fast == slow', detail: 'False', code: true, tone: 'warning' }],
      [{ id: 'round-3', label: '困る場面', detail: '録った入力の再生や\n2 台で同じ結果が要る対戦', tone: 'danger' }],
    ],
    edges: [['round-0', 'round-2'], ['round-1', 'round-2'], ['round-2', 'round-3']],
  },
  stepSize: {
    summary: '刻みの大きさは、細かさと重さの間で決めます。',
    rows: [
      [
        { id: 'size-0', label: '小さい刻み', detail: '動きが細かい', tone: 'success' },
        { id: 'size-1', label: '大きい刻み', detail: '1 秒に進める回数が少なく軽い', tone: 'success' },
      ],
      [
        { id: 'size-2', label: '困る所', detail: '1 秒に進める回数が多く\n遅い機械が追いつけない', tone: 'warning' },
        { id: 'size-3', label: '困る所', detail: '1 回で大きく動き\n速い物が壁を飛び越える', tone: 'warning' },
      ],
    ],
    edges: [['size-0', 'size-2'], ['size-1', 'size-3']],
  },
  whenNot: {
    summary: 'ゲームループを自分で書かなくてよい場面です。',
    rows: [
      [
        { id: 'not-0', label: '押されたときだけ変わる', detail: 'パズルやカードで\n動く物がない', tone: 'neutral' },
        { id: 'not-1', label: 'ループを持つ道具の上で作る', detail: 'Unity などのエンジン', tone: 'neutral' },
      ],
      [
        { id: 'not-2', label: '代わりに', detail: '押されたら 1 回だけ\n進めて描く', tone: 'success' },
        { id: 'not-3', label: '代わりに', detail: '道具が呼ぶ場所に\n処理を書く', tone: 'success' },
      ],
    ],
    edges: [['not-0', 'not-2'], ['not-1', 'not-3']],
  },
  ex1: {
    summary: '演習 1 の答えです。刻み 200 ミリ秒なら、2 秒でどちらの機械も 10 回進めます。',
    rows: [
      [
        { id: 'ex1-0', label: '速い機械', detail: '1 周 100 ミリ秒\n2 周に 1 回進める', tone: 'accent' },
        { id: 'ex1-1', label: '遅い機械', detail: '1 周 400 ミリ秒\n1 周に 2 回進める', tone: 'value' },
      ],
      [
        { id: 'ex1-2', label: '2 秒で', detail: '描いた 20 回\n進めた 10 回', tone: 'success' },
        { id: 'ex1-3', label: '2 秒で', detail: '描いた 5 回\n進めた 10 回', tone: 'success' },
      ],
    ],
    edges: [['ex1-0', 'ex1-2'], ['ex1-1', 'ex1-3']],
  },
  ex2: {
    summary: '演習 2 の各周の lag(まだ進めていない時間)です。刻みは 200 ミリ秒です。',
    rows: [
      [
        { id: 'ex2-0', label: '1 周目 50', detail: 'lag 50 → 0 回', tone: 'neutral' },
        { id: 'ex2-1', label: '2 周目 300', detail: 'lag 350 → 1 回\n残り 150', tone: 'value' },
      ],
      [
        { id: 'ex2-2', label: '3 周目 50', detail: 'lag 200 → 1 回\n残り 0', tone: 'value' },
        { id: 'ex2-3', label: '4 周目 150', detail: 'lag 150 → 0 回', tone: 'neutral' },
      ],
      [{ id: 'ex2-4', label: '5 周目 450', detail: 'lag 600 → 3 回 → 残り 0\n位置 5', tone: 'success' }],
    ],
    edges: [['ex2-0', 'ex2-1'], ['ex2-1', 'ex2-2'], ['ex2-2', 'ex2-3'], ['ex2-3', 'ex2-4']],
  },
  unityFrame: {
    summary: 'Unity の 1 フレームの中で、FixedUpdate は 0 回から何回か、Update は 1 回呼ばれ、その後に画面が描かれます。',
    rows: [
      [{ id: 'uf-0', label: 'FixedUpdate', detail: '貯まった時間の分だけ\n0.02 秒の刻みごとに呼ぶ', tone: 'value' }],
      [{ id: 'uf-1', label: 'Update', detail: '1 フレームに 1 回\n入力を見て、見た目を置く', tone: 'accent' }],
      [{ id: 'uf-2', label: '描く', detail: 'カメラが写した絵を\n画面に出す', tone: 'success' }],
    ],
    edges: [['uf-0', 'uf-1'], ['uf-1', 'uf-2']],
  },
  unityTime: {
    summary: 'このページのループと、Unity の時間の値の対応です。',
    rows: [
      [
        { id: 'ut-0', label: 'Time.deltaTime', detail: '前のフレームから\nたった秒数(毎回違う)', code: false, tone: 'accent' },
        { id: 'ut-1', label: 'Time.fixedDeltaTime', detail: '刻み 1 つ分の秒数\n(Step にあたる)', tone: 'value' },
      ],
      [
        { id: 'ut-2', label: 'Fixed Timestep', detail: 'Project Settings > Time\nこのプロジェクトは約 0.02', tone: 'reference' },
        { id: 'ut-3', label: 'Maximum Allowed Timestep', detail: '1 フレームで取り戻す上限\n(MaxUpdates にあたる)', tone: 'reference' },
      ],
    ],
    edges: [['ut-1', 'ut-2'], ['ut-1', 'ut-3']],
  },
  powerCap: {
    summary: '1 秒に描く回数に上限を付けると、早く終わった周の残りの時間を休めるので、電気を使いすぎません。',
    rows: [
      [{ id: 'cap-0', label: '1 周を描き終えた', detail: '次に描く時刻まで\nまだ時間がある', tone: 'neutral' }],
      [{ id: 'cap-1', label: '残りの時間は休む', detail: 'すぐ次の周へ進まない', tone: 'accent' }],
      [{ id: 'cap-2', label: 'よいこと', detail: '電池の減りと\n機械の熱さを抑える', tone: 'success' }],
    ],
    edges: [['cap-0', 'cap-1'], ['cap-1', 'cap-2']],
  },
  pressed: {
    summary: 'スペースキーを押したままにしても、wasPressedThisFrame が true になるのは押した最初のフレームだけです。そのため、止める・動かすは 1 回だけ切り替わります。',
    rows: [
      [
        { id: 'pr-0', label: '押した最初のフレーム', detail: 'true → 切り替える', tone: 'accent' },
        { id: 'pr-1', label: '押したままの次のフレーム', detail: 'false → そのまま', tone: 'neutral' },
      ],
      [{ id: 'pr-2', label: '離してもう一度押す', detail: 'その最初のフレームだけ true\nもう一度切り替わる', tone: 'value' }],
    ],
    edges: [['pr-0', 'pr-1'], ['pr-1', 'pr-2']],
  },
  marks: {
    summary: '場面の印の読み方です。緑の点は FixedUpdate で進めた位置、青い線は Update で描いた位置です。',
    rows: [
      [
        { id: 'mk-0', label: 'FixedUpdate', detail: '位置を進める\nStepped で知らせる', tone: 'value' },
        { id: 'mk-1', label: 'Update', detail: '見た目を置く\nDrawn で知らせる', tone: 'accent' },
      ],
      [
        { id: 'mk-2', label: '線路の下', detail: '緑の点を 1 つ置く', tone: 'success' },
        { id: 'mk-3', label: '線路の上', detail: '青い線を 1 本置く', tone: 'reference' },
      ],
    ],
    edges: [['mk-0', 'mk-2'], ['mk-1', 'mk-3']],
  },
  restWait: {
    summary: '1 周を 250 ミリ秒と決めて休むやり方です。速い機械は休んで合わせられますが、遅い機械は休む時間がありません。',
    rows: [
      [
        { id: 'rw-0', label: '速い機械', detail: '1 周 125 ミリ秒\n残り 125 ミリ秒休む', tone: 'success' },
        { id: 'rw-1', label: '遅い機械', detail: '1 周 500 ミリ秒\n休む時間がない', tone: 'warning' },
      ],
      [
        { id: 'rw-2', label: '結果', detail: '1 周 250 ミリ秒にそろう', tone: 'success' },
        { id: 'rw-3', label: '結果', detail: '1 周 500 ミリ秒のまま\n遅いまま', tone: 'danger' },
      ],
    ],
    edges: [['rw-0', 'rw-2'], ['rw-1', 'rw-3']],
  },
  fixedFlow: {
    summary: 'fixed-step.cs の 1 周の流れです。lag に時間を足し、刻み 1 つ分以上あるあいだ進め、最後に 1 回描きます。',
    rows: [
      [{ id: 'ff-0', label: 'lag += 1 周の時間', detail: 'まだ進めていない時間を貯める', tone: 'neutral' }],
      [{ id: 'ff-1', label: 'while (lag >= Step)', detail: '1 回進めて\nlag から 250 を引く', tone: 'accent' }],
      [{ id: 'ff-2', label: '描く', detail: '1 周に 1 回', tone: 'success' }],
    ],
    edges: [['ff-0', 'ff-1'], ['ff-1', 'ff-2']],
  },
} satisfies Diagrams;

export const updateMethodDiagrams = {
  oneLoop: {
    summary: '動かし方を全部ループに書くと、物の種類を足すたびにループを書き換えることになり、書き忘れが起きます。',
    rows: [
      [{ id: 'one-0', label: 'ループ', detail: 'ロケットの動かし方\n風船の動かし方 ← 書き忘れ', tone: 'neutral' }],
      [
        { id: 'one-1', label: 'ロケット', detail: '高さ 1, 2, 3, 4', tone: 'success' },
        { id: 'one-2', label: '風船', detail: '高さ 0 のまま', tone: 'warning' },
      ],
    ],
    edges: [['one-0', 'one-1'], ['one-0', 'one-2']],
  },
  callShape: {
    summary: 'ループは IThing の Update を呼ぶだけで、ロケットか風船かは知りません。動かし方はそれぞれのクラスの中にあります。',
    rows: [
      [{ id: 'call-0', label: 'ループ', detail: 'foreach で\nthing.Update() を呼ぶ', tone: 'accent' }],
      [{ id: 'call-1', label: 'IThing', detail: 'Update を持つ、という約束', tone: 'reference' }],
      [
        { id: 'call-2', label: 'Rocket.Update', detail: '1 マス上がる', tone: 'value' },
        { id: 'call-3', label: 'Balloon.Update', detail: '2 フレームに 1 マス', tone: 'value' },
      ],
    ],
    edges: [['call-0', 'call-1'], ['call-1', 'call-2'], ['call-1', 'call-3']],
  },
  ownState: {
    summary: '風船は、何フレーム目かを自分のフィールド frames に覚えておき、偶数のフレームだけ上がります。',
    rows: [
      [
        { id: 'own-0', label: '1 フレーム目', detail: 'frames 1 → 上がらない\n高さ 0', tone: 'neutral' },
        { id: 'own-1', label: '2 フレーム目', detail: 'frames 2 → 上がる\n高さ 1', tone: 'value' },
      ],
      [
        { id: 'own-2', label: '3 フレーム目', detail: 'frames 3 → 上がらない\n高さ 1', tone: 'neutral' },
        { id: 'own-3', label: '4 フレーム目', detail: 'frames 4 → 上がる\n高さ 2', tone: 'value' },
      ],
    ],
    edges: [['own-0', 'own-1'], ['own-1', 'own-2'], ['own-2', 'own-3']],
  },
  noWait: {
    summary: 'Update は 1 フレーム分だけ仕事をして、すぐ戻ります。中で待つと、ほかの物が動けなくなります。',
    rows: [
      [
        { id: 'nw-0', label: 'Update の中で待つ', detail: '2 フレーム待つループを\nUpdate の中に書く', tone: 'warning' },
        { id: 'nw-1', label: '1 フレーム分だけする', detail: '続きの目印を\nフィールドに覚えて戻る', tone: 'success' },
      ],
      [
        { id: 'nw-2', label: '結果', detail: '待つ間ほかの物の\nUpdate が呼ばれない', tone: 'danger' },
        { id: 'nw-3', label: '結果', detail: '次のフレームで\n覚えた所から続ける', tone: 'success' },
      ],
    ],
    edges: [['nw-0', 'nw-2'], ['nw-1', 'nw-3']],
  },
  crash: {
    summary: 'burst-crash.cs の 3 フレーム目です。foreach で回している最中のリストに Add したので、例外で止まりました。',
    rows: [
      [{ id: 'crash-0', label: 'foreach で回している', detail: 'things の 1 個目\nロケットの Update', tone: 'neutral' }],
      [{ id: 'crash-1', label: '高さ 3', detail: 'world.Add(new Spark())\nを 2 回', code: false, tone: 'warning' }],
      [{ id: 'crash-2', label: '次の要素へ進もうとする', detail: 'InvalidOperationException', tone: 'danger' }],
    ],
    edges: [['crash-0', 'crash-1'], ['crash-1', 'crash-2']],
  },
  pendingFlow: {
    summary: 'pending.cs の 1 フレームの順番です。全員の Update が終わってから、生まれた物を足し、終わった物を取り除きます。',
    rows: [
      [{ id: 'pf-0', label: '1. 全員の Update', detail: '生まれた物は born に入れる\n終わった物は IsDone を true に', tone: 'accent' }],
      [{ id: 'pf-1', label: '2. things.AddRange(born)', detail: '生まれた物を足す', tone: 'value' }],
      [{ id: 'pf-2', label: '3. things.RemoveAll(...)', detail: 'IsDone が true の物を取り除く', tone: 'value' }],
      [{ id: 'pf-3', label: '4. 描く', detail: '今いる物を並べて出す', tone: 'success' }],
    ],
    edges: [['pf-0', 'pf-1'], ['pf-1', 'pf-2'], ['pf-2', 'pf-3']],
  },
  pendingTrace: {
    summary: 'pending.cs の 3 フレーム目と 4 フレーム目です。生まれた火花は、生まれたフレームでは Update されないので、残り 2 のまま描かれます。',
    rows: [
      [
        { id: 'pt-0', label: '3 フレーム目', detail: 'ロケット 高さ 3\n火花 3 つを born へ', tone: 'value' },
        { id: 'pt-1', label: '4 フレーム目', detail: '火花 3 つの Update\n残り 2 → 1', tone: 'value' },
      ],
      [
        { id: 'pt-2', label: '描く', detail: '火花1(2) 火花2(2) 火花3(2)', code: true, tone: 'success' },
        { id: 'pt-3', label: '描く', detail: '火花1(1) 火花2(1) 火花3(1)', code: true, tone: 'success' },
      ],
    ],
    edges: [['pt-0', 'pt-2'], ['pt-1', 'pt-3']],
  },
  order: {
    summary: 'order.cs の結果です。同じ物でも、Update を呼ぶ順番で煙の高さが変わります。',
    rows: [
      [
        { id: 'ord-0', label: 'ロケット → 煙', detail: '煙は動いた後の\nロケットを読む', tone: 'accent' },
        { id: 'ord-1', label: '煙 → ロケット', detail: '煙は動く前の\nロケットを読む', tone: 'value' },
      ],
      [
        { id: 'ord-2', label: '3 フレーム後', detail: 'ロケット 3、煙 2', tone: 'success' },
        { id: 'ord-3', label: '3 フレーム後', detail: 'ロケット 3、煙 1', tone: 'warning' },
      ],
    ],
    edges: [['ord-0', 'ord-2'], ['ord-1', 'ord-3']],
  },
  orderFixes: {
    summary: '呼ぶ順番に左右されないための 3 つの手です。',
    rows: [
      [{ id: 'fix-0', label: '並べる順番を決める', detail: '読まれる物を先に並べる', tone: 'neutral' }],
      [{ id: 'fix-1', label: '後でもう一度呼ぶ', detail: '全員の Update の後に\n付いていく物だけ動かす', tone: 'neutral' }],
      [{ id: 'fix-2', label: '前のフレームの値を読む', detail: '第3回の二重バッファー', tone: 'reference' }],
    ],
  },
  whenNot: {
    summary: '物ごとの Update が要らない場面です。',
    rows: [
      [
        { id: 'wn-0', label: '動く物が 1 つか 2 つ', detail: 'ループに直接書くほうが\n読みやすい', tone: 'neutral' },
        { id: 'wn-1', label: '押されたときだけ変わる', detail: '毎フレーム呼ぶ\n意味がない', tone: 'neutral' },
      ],
      [{ id: 'wn-2', label: '同じ物が何千もある', detail: '1 つずつ呼ぶより\nまとめて処理するほうが速い', tone: 'neutral' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。ループは書き換えず、Bird の Update だけで、1 フレームに 2 マス上がります。',
    rows: [
      [
        { id: 'ue1-0', label: 'ロケット', detail: '高さ 1, 2, 3', tone: 'accent' },
        { id: 'ue1-1', label: '鳥', detail: 'Height += 2\n高さ 2, 4, 6', tone: 'value' },
      ],
    ],
  },
  ex2: {
    summary: '演習 2 の答えです。2 フレーム目に火花 2 つが生まれ、3 フレーム目に燃え尽きて取り除かれます。',
    rows: [
      [
        { id: 'ue2-0', label: '1 フレーム目', detail: 'ロケット 高さ 1\n1 個', tone: 'neutral' },
        { id: 'ue2-1', label: '2 フレーム目', detail: 'ロケット → 火花 2 つ\n2 個', tone: 'value' },
      ],
      [
        { id: 'ue2-2', label: '3 フレーム目', detail: '火花の残り 1 → 0\n0 個', tone: 'success' },
        { id: 'ue2-3', label: '4 フレーム目', detail: '何もない\n0 個', tone: 'neutral' },
      ],
    ],
    edges: [['ue2-0', 'ue2-1'], ['ue2-1', 'ue2-2'], ['ue2-2', 'ue2-3']],
  },
  unityShape: {
    summary: 'Unity では、コンポーネントの Update がこのページの Update にあたります。ループと、呼ぶ物の一覧は Unity が持っています。',
    rows: [
      [{ id: 'us-0', label: 'Unity のループ', detail: '動いているコンポーネントの\nUpdate を順に呼ぶ', tone: 'accent' }],
      [
        { id: 'us-1', label: 'Rocket', detail: '上がる\n高さ 3 で火花を作る', tone: 'value' },
        { id: 'us-2', label: 'Spark', detail: '広がる\n時間が尽きたら消える', tone: 'value' },
      ],
      [{ id: 'us-3', label: '全員の Update の後', detail: 'Smoke の LateUpdate\nロケットの下へ付いていく', tone: 'reference' }],
    ],
    edges: [['us-0', 'us-1'], ['us-0', 'us-2'], ['us-1', 'us-3'], ['us-2', 'us-3']],
  },
  unityDestroy: {
    summary: 'Destroy はすぐには消さず、このフレームの Update がひととおり終わった後、描く前に消します。pending.cs の RemoveAll と同じ考えです。',
    rows: [
      [{ id: 'ud-0', label: 'Rocket の Update', detail: 'Destroy(gameObject)', code: true, tone: 'warning' }],
      [{ id: 'ud-1', label: 'このフレームの残り', detail: 'ほかの物の Update は\nいつもどおり呼ばれる', tone: 'neutral' }],
      [{ id: 'ud-2', label: 'Update の後、描く前', detail: 'ロケットが消える', tone: 'success' }],
    ],
    edges: [['ud-0', 'ud-1'], ['ud-1', 'ud-2']],
  },
  removeAll: {
    summary: 'RemoveAll は、リストの物を 1 つずつ条件のラムダ式に渡し、true が返った物をまとめて取り除きます。',
    rows: [
      [{ id: 'ra-0', label: 'things.RemoveAll(thing => thing.IsDone)', detail: '取り除く条件をラムダ式で渡す', tone: 'accent' }],
      [
        { id: 'ra-1', label: 'IsDone が true', detail: '燃え尽きた火花\n取り除く', tone: 'warning' },
        { id: 'ra-2', label: 'IsDone が false', detail: 'まだ残りがある火花\n残す', tone: 'success' },
      ],
    ],
    edges: [['ra-0', 'ra-1'], ['ra-0', 'ra-2']],
  },
  deltaTime: {
    summary: 'Update に「前のフレームからたった時間」を渡すと、物の側で「速さ × 時間」だけ進められます。',
    rows: [
      [{ id: 'dt-0', label: 'ループ', detail: '前のフレームから\nたった秒数を測る', tone: 'neutral' }],
      [{ id: 'dt-1', label: '物の Update', detail: '進む量 = 速さ × 秒数', tone: 'accent' }],
      [
        { id: 'dt-2', label: '長いフレーム', detail: '1 回で多く進む', tone: 'value' },
        { id: 'dt-3', label: '短いフレーム', detail: '1 回で少し進む', tone: 'value' },
      ],
    ],
    edges: [['dt-0', 'dt-1'], ['dt-1', 'dt-2'], ['dt-1', 'dt-3']],
  },
  sparkLife: {
    summary: '火花は残りの時間 Life を自分で覚え、毎フレーム減らします。尽きたら自分で Destroy します。',
    rows: [
      [{ id: 'sl-0', label: '生まれたとき', detail: 'Life = 0.6 秒', tone: 'value' }],
      [{ id: 'sl-1', label: '毎フレームの Update', detail: '外へ広がる\nLife -= Time.deltaTime', tone: 'accent' }],
      [{ id: 'sl-2', label: 'Life が 0 以下', detail: 'Destroy(gameObject)', code: true, tone: 'warning' }],
    ],
    edges: [['sl-0', 'sl-1'], ['sl-1', 'sl-2']],
  },
  unknownOrder: {
    summary: 'Unity では、ロケットと煙のどちらの Update が先に呼ばれるかを当てにできません。煙を LateUpdate で動かすと、いつもロケットが動いた後になります。',
    rows: [
      [
        { id: 'uo-0', label: '煙を Update で動かすと', detail: 'ロケットより先か後か\nフレームごとに当てにできない', tone: 'warning' },
        { id: 'uo-1', label: '煙を LateUpdate で動かすと', detail: '全員の Update の後\nいつもロケットが先', tone: 'success' },
      ],
      [
        { id: 'uo-2', label: '見え方', detail: '1 フレーム遅れることがある', tone: 'danger' },
        { id: 'uo-3', label: '見え方', detail: 'いつもすぐ下にいる', tone: 'success' },
      ],
    ],
    edges: [['uo-0', 'uo-2'], ['uo-1', 'uo-3']],
  },
  enabled: {
    summary: 'Inspector でコンポーネントのチェックを外すと enabled が false になり、Unity はその Update を呼ばなくなります。',
    rows: [
      [{ id: 'en-0', label: 'チェックを外す', detail: 'enabled = false', code: true, tone: 'warning' }],
      [{ id: 'en-1', label: 'Unity のループ', detail: 'このコンポーネントの\nUpdate を飛ばす', tone: 'neutral' }],
      [{ id: 'en-2', label: 'チェックを戻す', detail: 'enabled = true\n次のフレームから動く', tone: 'success' }],
    ],
    edges: [['en-0', 'en-1'], ['en-1', 'en-2']],
  },
  newKind: {
    summary: '新しい種類を足すときに書き足すのは、IThing を実装したクラスと、リストに入れる 1 行だけです。',
    rows: [
      [{ id: 'nk-0', label: '新しいクラスを書く', detail: 'IThing を実装し\n自分の Update を持つ', tone: 'accent' }],
      [{ id: 'nk-1', label: 'リストに入れる', detail: 'things.Add(…)', code: true, tone: 'value' }],
      [{ id: 'nk-2', label: 'ループ', detail: '書き換えない\n順に Update を呼ぶだけ', tone: 'success' }],
    ],
    edges: [['nk-0', 'nk-1'], ['nk-1', 'nk-2']],
  },
  cast: {
    summary: 'この回に出てくる花火大会の物と、それぞれの動き方です。動き方は物ごとに違います。',
    rows: [
      [
        { id: 'cast-0', label: 'ロケット', detail: '1 フレームに 1 マス上がる\n高さ 3 で火花に分かれる', tone: 'accent' },
        { id: 'cast-1', label: '風船', detail: '2 フレームに 1 マス上がる', tone: 'value' },
      ],
      [
        { id: 'cast-2', label: '火花', detail: '2 フレームで燃え尽きる', tone: 'warning' },
        { id: 'cast-3', label: '煙', detail: 'ロケットのすぐ下\n(高さ − 1)に付いていく', tone: 'neutral' },
      ],
    ],
    edges: [['cast-0', 'cast-2'], ['cast-0', 'cast-3']],
  },
} satisfies Diagrams;

export const doubleBufferDiagrams = {
  torn: {
    summary: 'torn.cs で見えた画面です。上の 2 行は新しい右向き、下の 3 行は古い左向きのままで、どちらでもない絵になりました。',
    rows: [
      [{ id: 'torn-0', label: '描く係', detail: '1 行ずつ右向きに\n書き換えている途中', tone: 'value' }],
      [
        { id: 'torn-1', label: '上の 2 行', detail: '....#..\n....##.', code: true, tone: 'accent' },
        { id: 'torn-2', label: '下の 3 行', detail: '#######\n.##....\n..#....', code: true, tone: 'warning' },
      ],
      [{ id: 'torn-3', label: '見る係に見えたもの', detail: '右向きでも左向きでもない絵', tone: 'danger' }],
    ],
    edges: [['torn-0', 'torn-1'], ['torn-0', 'torn-2'], ['torn-1', 'torn-3'], ['torn-2', 'torn-3']],
  },
  twoScreens: {
    summary: 'two-buffers.cs の役割分担です。見る係は front だけを、描く係は back だけを触ります。',
    rows: [
      [
        { id: 'two-0', label: 'front(見せる画面)', detail: '見る係が読む\n描く係は触らない', tone: 'accent' },
        { id: 'two-1', label: 'back(書く画面)', detail: '描く係が書く\n見る係は読まない', tone: 'value' },
      ],
      [{ id: 'two-2', label: '描き終えたら', detail: '(front, back) = (back, front)', code: true, tone: 'success' }],
    ],
    edges: [['two-0', 'two-2'], ['two-1', 'two-2']],
  },
  swapRefs: {
    summary: '配列は参照型なので、入れ替えで動くのは「どの配列を指すか」だけです。中身は 1 文字も写しません。',
    rows: [
      [
        { id: 'sr-0', label: '入れ替える前', detail: 'front → 配列 A(左向き)\nback → 配列 B(右向き)', tone: 'neutral' },
        { id: 'sr-1', label: '入れ替えた後', detail: 'front → 配列 B(右向き)\nback → 配列 A(左向き)', tone: 'success' },
      ],
      [{ id: 'sr-2', label: 'かかる手間', detail: '変数 2 つを付け替えるだけ\n配列が大きくても同じ', tone: 'reference' }],
    ],
    edges: [['sr-0', 'sr-1'], ['sr-1', 'sr-2']],
  },
  selfRead: {
    summary: 'lamps-one-array.cs で 3 番の電球を決めた直後です。4 番は、もう書き換えた 3 番(点いた)を左隣として読んでしまいます。',
    rows: [
      [{ id: 'self-0', label: '3 番', detail: '左 消 ・ 右 点\n→ 点く(正しい)', tone: 'success' }],
      [{ id: 'self-1', label: '4 番', detail: '左は書き換えた後の 3 番(点)\n右 消 → 点く(本当は消える)', tone: 'danger' }],
      [{ id: 'self-2', label: '5 番から先', detail: '間違いが右へ伝わる\n...******', code: false, tone: 'warning' }],
    ],
    edges: [['self-0', 'self-1'], ['self-1', 'self-2']],
  },
  twoArrays: {
    summary: 'lamps-two-arrays.cs の 1 歩です。読むのは current だけ、書くのは next だけなので、左から決めても右から決めても同じ結果です。',
    rows: [
      [{ id: 'ta-0', label: 'current(今の様子)', detail: '....*....', code: true, tone: 'accent' }],
      [{ id: 'ta-1', label: '全員が current を読み、next に書く', detail: '3 番と 5 番だけ\n片側が点いている', tone: 'value' }],
      [{ id: 'ta-2', label: '入れ替えた後の current', detail: '...*.*...', code: true, tone: 'success' }],
    ],
    edges: [['ta-0', 'ta-1'], ['ta-1', 'ta-2']],
  },
  history: {
    summary: 'lamps-two-arrays.cs の 4 歩です。点いた電球が、1 歩ごとに両側へ広がっていきます。',
    rows: [
      [
        { id: 'his-0', label: '1 歩目', detail: '...*.*...', code: true, tone: 'value' },
        { id: 'his-1', label: '2 歩目', detail: '..*...*..', code: true, tone: 'value' },
      ],
      [
        { id: 'his-2', label: '3 歩目', detail: '.*.*.*.*.', code: true, tone: 'value' },
        { id: 'his-3', label: '4 歩目', detail: '*.......*', code: true, tone: 'value' },
      ],
    ],
    edges: [['his-0', 'his-1'], ['his-1', 'his-2'], ['his-2', 'his-3']],
  },
  cautions: {
    summary: '二重バッファーで気を付けることです。',
    rows: [
      [
        { id: 'cau-0', label: '入れ替えは一瞬で', detail: '入れ替えの途中を\n誰にも読ませない', tone: 'warning' },
        { id: 'cau-1', label: '置き場が 2 倍', detail: '大きな物ほど\nメモリを使う', tone: 'warning' },
      ],
      [
        { id: 'cau-2', label: '外で覚えた参照', detail: '入れ替えの後は\n書く側を指している', tone: 'warning' },
        { id: 'cau-3', label: 'back の中身', detail: '2 歩前の様子が残っている\n全部書き直すこと', tone: 'warning' },
      ],
    ],
  },
  staleRef: {
    summary: '入れ替える前に front を別の変数に覚えておくと、入れ替えの後、その変数は書く側(back)の配列を指しています。',
    rows: [
      [{ id: 'stale-0', label: 'string[] seen = front;', detail: 'seen → 配列 A', code: false, tone: 'neutral' }],
      [{ id: 'stale-1', label: '入れ替える', detail: 'front → 配列 B\nback → 配列 A', tone: 'value' }],
      [{ id: 'stale-2', label: '次に描くと', detail: '配列 A が書き換わり\nseen の中身も変わる', tone: 'danger' }],
    ],
    edges: [['stale-0', 'stale-1'], ['stale-1', 'stale-2']],
  },
  copyOrSwap: {
    summary: '入れ替える代わりに、書き終えた中身を front へ写す方法もあります。',
    rows: [
      [
        { id: 'cs-0', label: '指す先を入れ替える', detail: '一瞬で終わる', tone: 'success' },
        { id: 'cs-1', label: '中身を写す', detail: 'front はいつも同じ配列\n外で覚えた参照も正しい', tone: 'success' },
      ],
      [
        { id: 'cs-2', label: '困る所', detail: '外で覚えた参照が\n書く側を指す', tone: 'warning' },
        { id: 'cs-3', label: '困る所', detail: '大きいほど\n写すのに時間がかかる', tone: 'warning' },
      ],
    ],
    edges: [['cs-0', 'cs-2'], ['cs-1', 'cs-3']],
  },
  whenNot: {
    summary: '二重バッファーが要らない場面です。',
    rows: [
      [
        { id: 'dn-0', label: '書いている途中に\n誰も読まない', detail: '描きかけが見えない', tone: 'neutral' },
        { id: 'dn-1', label: '自分のことだけで決まる', detail: '隣を読まないなら\n書き換えても崩れない', tone: 'neutral' },
      ],
      [{ id: 'dn-2', label: 'メモリが足りない', detail: '2 倍の置き場が取れない', tone: 'neutral' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。左端の 1 つから始めると、3 歩でこう進みます。',
    rows: [
      [{ id: 'de1-0', label: 'はじめ', detail: '*......', code: true, tone: 'neutral' }],
      [
        { id: 'de1-1', label: '1 歩目', detail: '.*.....', code: true, tone: 'value' },
        { id: 'de1-2', label: '2 歩目', detail: '*.*....', code: true, tone: 'value' },
      ],
      [{ id: 'de1-3', label: '3 歩目', detail: '...*...', code: true, tone: 'success' }],
    ],
    edges: [['de1-0', 'de1-1'], ['de1-1', 'de1-2'], ['de1-2', 'de1-3']],
  },
  ex2: {
    summary: '演習 2 の答えです。「少なくとも一方」の決まりでは、点いた電球が消えずに広がっていきます。',
    rows: [
      [
        { id: 'de2-0', label: '1 歩目', detail: '...*.*...', code: true, tone: 'value' },
        { id: 'de2-1', label: '2 歩目', detail: '..*.*.*..', code: true, tone: 'value' },
      ],
      [
        { id: 'de2-2', label: '3 歩目', detail: '.*.*.*.*.', code: true, tone: 'value' },
        { id: 'de2-3', label: '4 歩目', detail: '*.*.*.*.*', code: true, tone: 'success' },
      ],
    ],
    edges: [['de2-0', 'de2-1'], ['de2-1', 'de2-2'], ['de2-2', 'de2-3']],
  },
  unityScreen: {
    summary: '画面の二重バッファーは、Unity と描画の仕組みがすでに行っています。自分で書くのは、ゲームの中身の二重バッファーです。',
    rows: [
      [
        { id: 'usc-0', label: '画面', detail: 'カメラは見えない側の画面に描き\n描き終えたら入れ替える', tone: 'reference' },
        { id: 'usc-1', label: 'ゲームの中身', detail: '電飾のように\n隣を読んで決める物', tone: 'value' },
      ],
      [
        { id: 'usc-2', label: '誰が書くか', detail: 'Unity が行う\n自分では書かない', tone: 'neutral' },
        { id: 'usc-3', label: '誰が書くか', detail: 'current と next を\n自分で持つ', tone: 'accent' },
      ],
    ],
    edges: [['usc-0', 'usc-2'], ['usc-1', 'usc-3']],
  },
  orderFree: {
    summary: '第2回の煙とロケットも、全員が 1 つ前のフレームの高さだけを読めば、並べる順番に関係なく同じ結果になります。',
    rows: [
      [
        { id: 'of-0', label: '今の高さを読む', detail: '先に動いた物の\n新しい値が見える', tone: 'warning' },
        { id: 'of-1', label: '1 つ前の高さを読む', detail: '誰が先に動いても\n読む値は同じ', tone: 'success' },
      ],
      [
        { id: 'of-2', label: '結果', detail: '並べる順番で変わる', tone: 'danger' },
        { id: 'of-3', label: '結果', detail: '並べる順番で変わらない', tone: 'success' },
      ],
    ],
    edges: [['of-0', 'of-2'], ['of-1', 'of-3']],
  },
  lampUpdate: {
    summary: 'LampStrip の Update の流れです。時間を貯め、0.25 秒たまるごとに 1 歩進め、最後に電球の色を塗り直します。',
    rows: [
      [{ id: 'lu-0', label: 'timer += Time.deltaTime', detail: 'たった時間を貯める', tone: 'neutral' }],
      [{ id: 'lu-1', label: 'timer が 0.25 秒以上', detail: 'Step() で 1 歩進め\ntimer から 0.25 を引く', tone: 'accent' }],
      [{ id: 'lu-2', label: 'Draw()', detail: 'current の様子で\n電球の色を塗る', tone: 'success' }],
    ],
    edges: [['lu-0', 'lu-1'], ['lu-1', 'lu-2']],
  },
  inPlaceSwitch: {
    summary: 'LampStrip の Step は、InPlace の値で 2 つの進め方を切り替えます。',
    rows: [
      [
        { id: 'ip-0', label: 'InPlace がオフ', detail: 'current を読み next に書く\n最後に入れ替える', tone: 'success' },
        { id: 'ip-1', label: 'InPlace がオン', detail: 'current を読みながら\ncurrent に書く', tone: 'warning' },
      ],
      [
        { id: 'ip-2', label: '上の列', detail: '1 つおきに広がる', tone: 'success' },
        { id: 'ip-3', label: '下の列', detail: '1 歩目から崩れる', tone: 'danger' },
      ],
    ],
    edges: [['ip-0', 'ip-2'], ['ip-1', 'ip-3']],
  },
  lampRule: {
    summary: '電飾の決まりです。両隣のうち、どちらか一方だけが点いていたら点き、それ以外は消えます。',
    rows: [
      [
        { id: 'lr-0', label: '左 点・右 点', detail: '→ 消える', tone: 'neutral' },
        { id: 'lr-1', label: '左 点・右 消', detail: '→ 点く', tone: 'accent' },
      ],
      [
        { id: 'lr-2', label: '左 消・右 点', detail: '→ 点く', tone: 'accent' },
        { id: 'lr-3', label: '左 消・右 消', detail: '→ 消える', tone: 'neutral' },
      ],
    ],
    edges: [],
  },
  bothDirections: {
    summary: 'はじめの並びを 1 つの配列のまま 1 歩進めた結果です。左からでも右からでも崩れ、正しい 1 歩目になりません。',
    rows: [
      [{ id: 'bd-0', label: 'はじめ', detail: '....*....', code: true, tone: 'value' }],
      [
        { id: 'bd-1', label: '左から書き換える', detail: '...******', code: true, tone: 'danger' },
        { id: 'bd-2', label: '右から書き換える', detail: '******...', code: true, tone: 'danger' },
      ],
      [{ id: 'bd-3', label: '正しい 1 歩目', detail: '...*.*...', code: true, tone: 'success' }],
    ],
    edges: [['bd-0', 'bd-1'], ['bd-0', 'bd-2']],
  },
} satisfies Diagrams;
