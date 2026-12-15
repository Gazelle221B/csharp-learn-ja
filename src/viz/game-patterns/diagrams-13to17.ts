// ゲームプログラミングのパターン 第13〜17回のページに置く、動かない図(ConceptDiagram)のデータです。
// 数はページの C# の例(code/game-patterns)の出力と同じものだけを使います。
import type { ConceptDiagram } from '../reference/concept-diagram';

type Diagrams = Record<string, ConceptDiagram>;

// ---- 第13回 フライウェイト ------------------------------------------------------------------------------

export const flyweightDiagrams = {
  tankIntro: {
    summary: 'この回の水槽の読み方です。魚の絵は 5 文字 × 3 行(15 文字)で、メダカと金魚の 2 種類があります。泳ぐ様子は、幅 12 マスの 1 行に、魚のいる所だけ記号(メダカ m、金魚 G)を置いて描きます。',
    rows: [
      [
        { id: 'fti-0', label: 'メダカの絵', detail: '.....\n.<o>.\n.....', code: true, tone: 'value' },
        { id: 'fti-1', label: '金魚の絵', detail: '..__.\n<(o)>\n..~~.', code: true, tone: 'value' },
      ],
      [{ id: 'fti-2', label: '..m...m..G..', detail: '幅 12 マスの水槽\n左から数えて位置 0〜11', code: true, tone: 'accent' }],
      [{ id: 'fti-3', label: '右端を越えたら', detail: '左端へ戻る\n(12 で割った余り)', tone: 'neutral' }],
    ],
    edges: [['fti-0', 'fti-2'], ['fti-1', 'fti-2'], ['fti-2', 'fti-3']],
  },
  copiesOne: {
    summary: 'copies.cs の魚 Fish は、コンストラクターで new Picture(rows) を呼び、自分の絵を 1 枚作ります。Picture は作られるたびに、static の Made を 1 増やします。',
    rows: [
      [{ id: 'fco-0', label: 'new Fish("メダカ", medaka, 2, x)', detail: '魚を 1 匹作る', code: true, tone: 'accent' }],
      [{ id: 'fco-1', label: 'Picture = new Picture(rows)', detail: '魚ごとに新しい絵', code: true, tone: 'warning' }],
      [
        { id: 'fco-2', label: 'Made++', detail: '作った絵の枚数', code: true, tone: 'neutral' },
        { id: 'fco-3', label: 'Dots(15 文字)', detail: 'rows.ToCharArray()', code: true, tone: 'neutral' },
      ],
    ],
    edges: [['fco-0', 'fco-1'], ['fco-1', 'fco-2'], ['fco-1', 'fco-3']],
  },
  copiesCount: {
    summary: 'copies.cs の結果です。魚 100 匹で絵を 100 枚作り、絵の文字は合わせて 1500 文字です。メダカ 80 枚は中身が同じなのに、別々の絵なので、1 匹目と 2 匹目は同じ絵を指しません(False)。',
    rows: [
      [
        { id: 'fcc-0', label: 'メダカ 80 匹', detail: '絵 80 枚\n中身は全部同じ', tone: 'warning' },
        { id: 'fcc-1', label: '金魚 20 匹', detail: '絵 20 枚\n中身は全部同じ', tone: 'warning' },
      ],
      [{ id: 'fcc-2', label: '絵 100 枚・1500 文字', detail: '15 文字 × 100 枚', tone: 'danger' }],
      [{ id: 'fcc-3', label: '同じ絵を指す: False', detail: '同じ中身の、別の物', code: true, tone: 'neutral' }],
    ],
    edges: [['fcc-0', 'fcc-2'], ['fcc-1', 'fcc-2'], ['fcc-2', 'fcc-3']],
  },
  splitValues: {
    summary: '魚の値を 2 つに分けます。名前・記号・絵・速さは、同じ種類ならどの魚でも同じです。位置 X だけは、魚ごとに違います。',
    rows: [
      [{ id: 'fsv-0', label: '魚の値', detail: '名前・記号・絵・速さ・位置', tone: 'neutral' }],
      [
        { id: 'fsv-1', label: '種類ごとに同じ', detail: '名前・記号・絵・速さ\n→ FishKind に分ける', tone: 'value' },
        { id: 'fsv-2', label: '魚ごとに違う', detail: '位置 X\n→ Fish に残す', tone: 'accent' },
      ],
    ],
    edges: [['fsv-0', 'fsv-1'], ['fsv-0', 'fsv-2']],
  },
  sharedShape: {
    summary: 'shared.cs では、種類 FishKind をメダカと金魚で 1 つずつだけ作ります。魚 Fish は、どの種類かを指す Kind と、自分の位置 X だけを持ちます。メダカ 80 匹は、みんな同じメダカの種類を指します。',
    rows: [
      [
        { id: 'fsh-0', label: 'FishKind メダカ', detail: '絵 1 枚・速さ 2', tone: 'value' },
        { id: 'fsh-1', label: 'FishKind 金魚', detail: '絵 1 枚・速さ 1', tone: 'value' },
      ],
      [
        { id: 'fsh-2', label: 'メダカ 80 匹', detail: 'Kind → メダカ\nX は 1 匹ずつ', tone: 'accent' },
        { id: 'fsh-3', label: '金魚 20 匹', detail: 'Kind → 金魚\nX は 1 匹ずつ', tone: 'accent' },
      ],
    ],
    edges: [['fsh-2', 'fsh-0'], ['fsh-3', 'fsh-1']],
  },
  sharedCount: {
    summary: 'copies.cs と shared.cs の比べです。魚は 100 匹のままですが、作った絵は 100 枚から 2 枚に、絵の文字は 1500 から 30 に減りました。1 匹目と 2 匹目のメダカは、同じ絵を指します(True)。',
    rows: [
      [
        { id: 'fsc-0', label: 'copies.cs', detail: '絵 100 枚\n文字 1500', tone: 'warning' },
        { id: 'fsc-1', label: 'shared.cs', detail: '絵 2 枚\n文字 30', tone: 'success' },
      ],
      [{ id: 'fsc-2', label: '魚はどちらも 100 匹', detail: '1 匹ずつの値(位置)は\n魚の数だけ要る', tone: 'neutral' }],
    ],
    edges: [['fsc-0', 'fsc-2'], ['fsc-1', 'fsc-2']],
  },
  flyweightIdea: {
    summary: 'フライウェイトは、たくさんある物の、変わらず同じ部分を 1 つにして分け合う形です。物そのものには、1 つずつ違う値だけを持たせます。英語の flyweight は、ボクシングの軽い階級(フライ級)の名前です。',
    rows: [
      [{ id: 'ffi-0', label: '同じ部分(重い)', detail: '1 つだけ作って分け合う', tone: 'value' }],
      [{ id: 'ffi-1', label: 'たくさんの物(軽い)', detail: '同じ部分を指す矢印と\n1 つずつ違う値だけ', tone: 'accent' }],
    ],
    edges: [['ffi-1', 'ffi-0']],
  },
  swimShared: {
    summary: 'shared.cs の Swim は、自分の位置 X に、種類の速さ Kind.Speed を足し、12 で割った余りにします。速さは種類から読み、書き換えるのは自分の X だけです。',
    rows: [
      [{ id: 'fsw-0', label: 'X = (X + Kind.Speed) % width', detail: '泳ぐ', code: true, tone: 'accent' }],
      [
        { id: 'fsw-1', label: 'Kind.Speed', detail: '種類から読むだけ\nメダカ 2・金魚 1', code: true, tone: 'value' },
        { id: 'fsw-2', label: 'X', detail: '魚ごとに書き換える', code: true, tone: 'accent' },
      ],
      [{ id: 'fsw-3', label: '1: ..m...m..G..', detail: '3 匹の 1 フレーム目', code: true, tone: 'neutral' }],
    ],
    edges: [['fsw-0', 'fsw-1'], ['fsw-0', 'fsw-2'], ['fsw-2', 'fsw-3']],
  },
  typeObjectCompare: {
    summary: '第9回の型オブジェクトも、物が種類を指す形でした。形は同じでも、ねらいが違います。型オブジェクトは種類をコードの外から増やしやすくするため、フライウェイトは同じ値を何個も作らないためです。',
    rows: [
      [
        { id: 'ftc-0', label: '第9回 型オブジェクト', detail: 'ねらい: 種類を\nクラスなしで増やす', tone: 'reference' },
        { id: 'ftc-1', label: '第13回 フライウェイト', detail: 'ねらい: 同じ値を\n1 つだけにする', tone: 'value' },
      ],
      [{ id: 'ftc-2', label: '物は種類を指す', detail: '同じ形を、どちらにも使える', tone: 'neutral' }],
    ],
    edges: [['ftc-0', 'ftc-2'], ['ftc-1', 'ftc-2']],
  },
  shelfFlow: {
    summary: 'shelf.cs の棚 KindShelf の Get です。頼まれた名前の種類が辞書 kinds にあれば、それを返します。なければ、作り方の辞書 recipes から作り、kinds にしまってから返します。',
    rows: [
      [{ id: 'fsf-0', label: 'shelf.Get("メダカ")', detail: '頼む', code: true, tone: 'accent' }],
      [{ id: 'fsf-1', label: 'kinds.TryGetValue(name, out kind)', detail: '作ってある?', code: true, tone: 'reference' }],
      [
        { id: 'fsf-2', label: 'ある', detail: 'そのまま返す', tone: 'success' },
        { id: 'fsf-3', label: 'ない', detail: 'recipes から作る\nkinds にしまう', tone: 'warning' },
      ],
    ],
    edges: [['fsf-0', 'fsf-1'], ['fsf-1', 'fsf-2'], ['fsf-1', 'fsf-3']],
  },
  shelfLazy: {
    summary: 'shelf.cs の結果です。棚には 100 回頼みましたが、作った種類はメダカと金魚の 2 つです。エビは作り方だけがあり、頼まれなかったので作っていません(False)。',
    rows: [
      [
        { id: 'fsl-0', label: 'メダカ', detail: '1 回目に作る\n残り 79 回は返すだけ', tone: 'success' },
        { id: 'fsl-1', label: '金魚', detail: '81 回目に作る\n残り 19 回は返すだけ', tone: 'success' },
        { id: 'fsl-2', label: 'エビ', detail: '作り方だけ\n作らない', tone: 'neutral' },
      ],
      [{ id: 'fsl-3', label: '頼んだ 100 回・作った 2 つ', detail: '要るときに、1 回だけ作る', tone: 'value' }],
    ],
    edges: [['fsl-0', 'fsl-3'], ['fsl-1', 'fsl-3']],
  },
  paleOpen: {
    summary: 'readonly.cs の前半です。種類 OpenKind の色 Color には set があります。2 匹目のつもりで first[1].Kind.Color = "白" と書くと、分け合っている種類を書き換えるので、1 匹目のメダカまで白くなります。',
    rows: [
      [{ id: 'fpo-0', label: 'first[1].Kind.Color = "白"', detail: '2 匹目のつもり', code: true, tone: 'warning' }],
      [{ id: 'fpo-1', label: 'OpenKind メダカ', detail: '色 茶 → 白', tone: 'danger' }],
      [
        { id: 'fpo-2', label: '1 匹目 メダカ 白', detail: '白くするつもりはなかった', tone: 'danger' },
        { id: 'fpo-3', label: '2 匹目 メダカ 白', detail: 'ねらいどおり', tone: 'neutral' },
      ],
    ],
    edges: [['fpo-0', 'fpo-1'], ['fpo-1', 'fpo-2'], ['fpo-1', 'fpo-3']],
  },
  paleOwn: {
    summary: 'readonly.cs の後半です。種類 FishKind の Color は get だけなので、書き換えられません。1 匹ずつ違う値「病気で白いか」(Pale)は魚に持たせ、描く色 Color は Pale を見てから種類の色を読みます。',
    rows: [
      [{ id: 'fpw-0', label: 'second[1].Pale = true', detail: '2 匹目だけの値', code: true, tone: 'accent' }],
      [{ id: 'fpw-1', label: 'Color => Pale ? "白" : Kind.Color', detail: '魚の色', code: true, tone: 'reference' }],
      [
        { id: 'fpw-2', label: '1 匹目 メダカ 茶', detail: '種類の色のまま', tone: 'success' },
        { id: 'fpw-3', label: '2 匹目 メダカ 白', detail: '自分の Pale', tone: 'success' },
      ],
    ],
    edges: [['fpw-0', 'fpw-1'], ['fpw-1', 'fpw-2'], ['fpw-1', 'fpw-3']],
  },
  readOnlyRule: {
    summary: '分け合う種類は、作った後は読むだけにします。プロパティを get だけにしておけば、うっかり書き換えるコードは、実行する前にコンパイルで止まります。',
    rows: [
      [{ id: 'frr-0', label: 'public string Color { get; }', detail: '種類: 読むだけ', code: true, tone: 'value' }],
      [{ id: 'frr-1', label: 'Kind.Color = "白";', detail: 'コンパイルで止まる', code: true, tone: 'danger' }],
      [{ id: 'frr-2', label: '1 匹ずつ違う値', detail: '魚の側に持たせる', tone: 'accent' }],
    ],
    edges: [['frr-0', 'frr-1'], ['frr-0', 'frr-2']],
  },
  whenNot: {
    summary: 'フライウェイトを使わないほうがよい場面です。同じ値の物が少ないとき、1 つずつ値が違うとき、種類をたどる手間を減らしたいときです。',
    rows: [
      [
        { id: 'fwn-0', label: '同じ物が少ない', detail: '分けても減らない', tone: 'neutral' },
        { id: 'fwn-1', label: '1 つずつ値が違う', detail: '分け合う部分がない', tone: 'neutral' },
      ],
      [{ id: 'fwn-2', label: '種類をたどる手間', detail: '読むたびに矢印を 1 つたどる', tone: 'warning' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。Get は、kinds.TryGetValue で作ってある種類を探し、あれば返します。なければ作り方から作り、kinds と Made に入れてから返します。10 回頼んで、作った種類は メダカ・金魚・エビ の 3 つです。',
    rows: [
      [{ id: 'fe1-0', label: 'mmmGmmeGmm', detail: '頼む順(10 匹)', code: true, tone: 'neutral' }],
      [
        { id: 'fe1-1', label: '1 回目 m・4 回目 G・7 回目 e', detail: '初めてなので作る', tone: 'warning' },
        { id: 'fe1-2', label: 'ほかの 7 回', detail: '作ってある種類を返す', tone: 'success' },
      ],
      [{ id: 'fe1-3', label: '作った種類: メダカ・金魚・エビ', detail: '作った順', tone: 'value' }],
    ],
    edges: [['fe1-0', 'fe1-1'], ['fe1-0', 'fe1-2'], ['fe1-1', 'fe1-3']],
  },
  ex2: {
    summary: '演習 2 の答えです。Swim は X = (X + Kind.Speed) % width です。幅 10 の水槽で、メダカ(速さ 2)とエビ(速さ 3)が、それぞれ自分の種類の速さで進みます。',
    rows: [
      [{ id: 'fe2-0', label: 'X = (X + Kind.Speed) % width', detail: 'Swim', code: true, tone: 'accent' }],
      [
        { id: 'fe2-1', label: '1: ...m.e..m.', detail: 'メダカ 2 マス・エビ 3 マス', code: true, tone: 'neutral' },
        { id: 'fe2-2', label: '3: .em....m..', detail: '右端を越えて左へ戻った', code: true, tone: 'neutral' },
      ],
    ],
    edges: [['fe2-0', 'fe2-1'], ['fe2-1', 'fe2-2']],
  },
  unityShared: {
    summary: 'この回の Unity の場面です。メダカと金魚の材質を 1 つずつ作り、同じ種類の魚には同じ材質を Renderer.sharedMaterial で付けます。魚は 12 匹でも、材質は 2 つです。',
    rows: [
      [
        { id: 'fus-0', label: 'メダカの材質', detail: '1 つ', tone: 'value' },
        { id: 'fus-1', label: '金魚の材質', detail: '1 つ', tone: 'value' },
      ],
      [
        { id: 'fus-2', label: 'メダカ 8 匹', detail: 'sharedMaterial = メダカの材質', code: false, tone: 'accent' },
        { id: 'fus-3', label: '金魚 4 匹', detail: 'sharedMaterial = 金魚の材質', code: false, tone: 'accent' },
      ],
    ],
    edges: [['fus-2', 'fus-0'], ['fus-3', 'fus-1']],
  },
  unityMaterial: {
    summary: 'Renderer.material を読むと、その魚専用の材質が新しく作られます。この場面で Space を押すと、2 匹目のメダカだけが material で白くなり、材質は 3 つに増えます。ほかのメダカは、メダカの材質を分け合ったままです。',
    rows: [
      [{ id: 'fum-0', label: 'Space', detail: '2 匹目のメダカを白く', tone: 'accent' }],
      [{ id: 'fum-1', label: 'renderer.material.color = 白', detail: '専用の材質が作られる', code: true, tone: 'warning' }],
      [
        { id: 'fum-2', label: '材質 2 つ → 3 つ', detail: '数えて確かめる', tone: 'value' },
        { id: 'fum-3', label: 'ほかの 11 匹', detail: '分け合ったまま', tone: 'success' },
      ],
    ],
    edges: [['fum-0', 'fum-1'], ['fum-1', 'fum-2'], ['fum-1', 'fum-3']],
  },
  unityScene: {
    summary: 'GamePatterns13Scene が作る物です。カメラ、水槽、魚 12 匹を作ります。魚は Update で、自分の位置を種類の速さだけ右へ動かし、右端を越えたら左端へ戻ります。',
    rows: [
      [{ id: 'fun-0', label: 'GamePatterns13Scene', detail: 'Awake で場面を作る', code: true, tone: 'reference' }],
      [
        { id: 'fun-1', label: '種類 2 つ', detail: '色・速さ・材質', tone: 'value' },
        { id: 'fun-2', label: '魚 12 匹', detail: '種類と位置だけ', tone: 'accent' },
      ],
      [{ id: 'fun-3', label: 'Update', detail: '種類の速さで泳ぐ\nSpace で 1 匹だけ白く', tone: 'neutral' }],
    ],
    edges: [['fun-0', 'fun-1'], ['fun-0', 'fun-2'], ['fun-2', 'fun-3']],
  },
} satisfies Diagrams;



// ---- 第14回 オブジェクトプール ---------------------------------------------------------------------------

export const objectPoolDiagrams = {
  machineIntro: {
    summary: 'この回のシャボン玉の機械の読み方です。機械は左端から玉を吹き、玉は 1 フレームに 1 マス右へ進みます。4 フレーム飛ぶと割れます。吹き方は 1 フレームに 1 文字で、x のときだけ吹きます。',
    rows: [
      [{ id: 'pmi-0', label: 'xx.xxx.xx.xx', detail: '12 フレームの吹き方\nx で吹く・. で休む', code: true, tone: 'value' }],
      [{ id: 'pmi-1', label: 'oo...', detail: '幅 5 マス\no が飛んでいる玉', code: true, tone: 'accent' }],
      [{ id: 'pmi-2', label: '4 フレームで割れる', detail: '位置 4 まで進むと割れる', tone: 'neutral' }],
    ],
    edges: [['pmi-0', 'pmi-1'], ['pmi-1', 'pmi-2']],
  },
  newEach: {
    summary: 'new-each.cs の機械は、吹くたびに new Bubble() で玉を作り、割れたら一覧から取り除いて捨てます。捨てた玉は、だれも指さなくなった後で、.NET が片付けます。',
    rows: [
      [{ id: 'pne-0', label: '吹く', detail: 'new Bubble()', code: true, tone: 'warning' }],
      [{ id: 'pne-1', label: '飛ぶ', detail: 'Fly() で X と Age を 1 増やす', code: true, tone: 'accent' }],
      [{ id: 'pne-2', label: '割れる', detail: '一覧から取り除く\n(捨てる)', tone: 'danger' }],
    ],
    edges: [['pne-0', 'pne-1'], ['pne-1', 'pne-2']],
  },
  newEachCount: {
    summary: 'new-each.cs の結果です。12 フレームで玉を 9 個作りましたが、同時に飛んでいたのは最大 3 個でした。作った玉の 6 個は、もう捨てています。',
    rows: [
      [
        { id: 'pnc-0', label: '作った玉 9 個', detail: '吹いた回数だけ', tone: 'warning' },
        { id: 'pnc-1', label: '同時に最大 3 個', detail: '一度に要るのはこれだけ', tone: 'value' },
      ],
      [{ id: 'pnc-2', label: '作っては捨てる', detail: '片付ける手間が後で来る', tone: 'danger' }],
    ],
    edges: [['pnc-0', 'pnc-2']],
  },
  costOfNew: {
    summary: 'new で作って捨てることを何度もくり返すと、片付ける .NET の仕事が増えます。ゲームでは、その片付けが重なったフレームだけ、一瞬止まって見えることがあります。どのくらいかかるかは、かかった時間を測る道具(プロファイラー)で確かめます。',
    rows: [
      [{ id: 'pcn-0', label: '毎フレーム new', detail: '玉・弾・火花…', tone: 'warning' }],
      [{ id: 'pcn-1', label: '捨てた物が増える', detail: '片付けの仕事がたまる', tone: 'neutral' }],
      [{ id: 'pcn-2', label: 'まとめて片付ける', detail: 'そのフレームが重くなることがある', tone: 'danger' }],
    ],
    edges: [['pcn-0', 'pcn-1'], ['pcn-1', 'pcn-2']],
  },
  poolShape: {
    summary: 'pool.cs の棚 BubblePool です。作るときに、玉を 3 つ全部作って配列 slots に入れます。Take は、貸していない玉(InUse が false)を左から探し、InUse を true にして貸します。空きがなければ null を返します。',
    rows: [
      [{ id: 'pps-0', label: 'new BubblePool(3)', detail: '玉を 3 つ作っておく', code: true, tone: 'value' }],
      [
        { id: 'pps-1', label: 'Take()', detail: '空きを貸す\nInUse = true', code: true, tone: 'accent' },
        { id: 'pps-2', label: 'Return(bubble)', detail: '返してもらう\nInUse = false', code: true, tone: 'success' },
      ],
      [{ id: 'pps-3', label: '空きがない', detail: 'Take は null を返す', tone: 'warning' }],
    ],
    edges: [['pps-0', 'pps-1'], ['pps-0', 'pps-2'], ['pps-1', 'pps-3']],
  },
  poolCycle: {
    summary: '借りて、飛ばして、返す、をくり返します。借りた玉は前に使った物なので、Start() で位置と年をはじめに戻してから吹きます。',
    rows: [
      [{ id: 'ppc-0', label: 'pool.Take()', detail: '借りる', code: true, tone: 'accent' }],
      [{ id: 'ppc-1', label: 'bubble.Start()', detail: 'X = 0・Age = 0', code: true, tone: 'value' }],
      [{ id: 'ppc-2', label: 'Fly() × 4', detail: '飛ぶ', code: true, tone: 'neutral' }],
      [{ id: 'ppc-3', label: 'pool.Return(bubble)', detail: '割れたら返す', code: true, tone: 'success' }],
    ],
    edges: [['ppc-0', 'ppc-1'], ['ppc-1', 'ppc-2'], ['ppc-2', 'ppc-3']],
  },
  poolCount: {
    summary: 'pool.cs の結果です。玉の並びは new-each.cs と同じなのに、作った玉は 3 個(棚を作ったときの数)だけです。12 フレームの間、新しい玉は作っていません。',
    rows: [
      [
        { id: 'ppn-0', label: 'new-each.cs', detail: '作った 9 個', tone: 'warning' },
        { id: 'ppn-1', label: 'pool.cs', detail: '作った 3 個', tone: 'success' },
      ],
      [{ id: 'ppn-2', label: '並びは同じ', detail: '12: oo.o.', code: true, tone: 'neutral' }],
    ],
    edges: [['ppn-0', 'ppn-2'], ['ppn-1', 'ppn-2']],
  },
  poolIdea: {
    summary: 'オブジェクトプールは、使う物を前もって作って棚に並べておき、要るときに借りて、使い終わったら捨てずに返す形です。プールは「ため池」という意味です。',
    rows: [
      [{ id: 'ppi-0', label: '棚(プール)', detail: '前もって作った物', tone: 'value' }],
      [
        { id: 'ppi-1', label: '借りる', detail: '空いている物を使う', tone: 'accent' },
        { id: 'ppi-2', label: '返す', detail: '捨てずに棚へ', tone: 'success' },
      ],
    ],
    edges: [['ppi-0', 'ppi-1'], ['ppi-1', 'ppi-2'], ['ppi-2', 'ppi-0']],
  },
  fullRules: {
    summary: '棚に空きがないときの決め方は、ゲームによって違います。full.cs では、作らない・一番古い玉を使う・棚を増やす、の 3 つを比べます。',
    rows: [
      [{ id: 'pfr-0', label: '空きがない', detail: 'Take が null', tone: 'warning' }],
      [
        { id: 'pfr-1', label: '作らない', detail: 'その玉はあきらめる', tone: 'neutral' },
        { id: 'pfr-2', label: '一番古い玉を使う', detail: '早めに割って吹き直す', tone: 'neutral' },
        { id: 'pfr-3', label: '棚を増やす', detail: '玉を 1 つ足す', tone: 'neutral' },
      ],
    ],
    edges: [['pfr-0', 'pfr-1'], ['pfr-0', 'pfr-2'], ['pfr-0', 'pfr-3']],
  },
  fullResult: {
    summary: 'full.cs の結果です。棚 3 つで毎フレーム吹くと、6 フレームのうち空きがない回が出ます。作らないなら作った玉は 3 個のまま、一番古い玉を使うなら 3 個のまま、棚を増やすなら 4 個になります。',
    rows: [
      [
        { id: 'pfs-0', label: '作らない', detail: '空きなし 1 回\n作った 3 個', tone: 'neutral' },
        { id: 'pfs-1', label: '一番古い玉', detail: '空きなし 3 回\n作った 3 個', tone: 'neutral' },
        { id: 'pfs-2', label: '棚を増やす', detail: '空きなし 1 回\n作った 4 個', tone: 'neutral' },
      ],
    ],
  },
  fullChoose: {
    summary: '決め方の選び方の目安です。消えても気付きにくい物(飾りの火花など)は作らない、新しい物を必ず見せたい物(足音など)は一番古い物を使う、数を見積もれない物は増やす。増やすときは、上限を決めておきます。',
    rows: [
      [
        { id: 'pfc-0', label: '消えても気付きにくい', detail: '→ 作らない', tone: 'success' },
        { id: 'pfc-1', label: '新しい物を見せたい', detail: '→ 一番古い物を使う', tone: 'success' },
      ],
      [{ id: 'pfc-2', label: '数を見積もれない', detail: '→ 増やす(上限を決めて)', tone: 'warning' }],
    ],
  },
  forgotReturn: {
    summary: 'forget.cs では、3 フレーム目と 6 フレーム目に風で割れた玉を、棚へ返し忘れます。返し忘れた玉は貸したままの印が残り、二度と貸せません。棚の空きが 0 のまま、吹けない回が 4 回ありました。',
    rows: [
      [{ id: 'pfg-0', label: '風で割れた', detail: '一覧から取り除いただけ', tone: 'warning' }],
      [{ id: 'pfg-1', label: 'Return を呼ばない', detail: 'InUse は true のまま', code: false, tone: 'danger' }],
      [{ id: 'pfg-2', label: '棚の空き 0', detail: '吹けなかった 4 回', tone: 'danger' }],
    ],
    edges: [['pfg-0', 'pfg-1'], ['pfg-1', 'pfg-2']],
  },
  oneWayOut: {
    summary: '返し忘れを防ぐには、玉が一覧から出ていく道を 1 つにまとめ、その道で必ず Return を呼びます。割れ方(年・風など)が増えても、出ていく道は 1 つです。',
    rows: [
      [
        { id: 'pow-0', label: '年で割れる', detail: 'Age == Life', code: true, tone: 'neutral' },
        { id: 'pow-1', label: '風で割れる', detail: '一番前の玉', tone: 'neutral' },
      ],
      [{ id: 'pow-2', label: 'Pop(bubble)', detail: '一覧から除く + Return', code: true, tone: 'success' }],
    ],
    edges: [['pow-0', 'pow-2'], ['pow-1', 'pow-2']],
  },
  stalePaint: {
    summary: 'stale.cs の前半です。借りた玉の Start() は、位置と年だけを戻し、色は戻しません。1 フレーム目に にじ にした玉が棚へ戻り、5 フレーム目にまた貸されると、にじ のまま飛びます。',
    rows: [
      [{ id: 'psp-0', label: '1 フレーム目', detail: '棚の 1 番を にじ にする', tone: 'accent' }],
      [{ id: 'psp-1', label: '5 フレーム目', detail: 'また 1 番を借りる\nStart() は色を戻さない', tone: 'warning' }],
      [{ id: 'psp-2', label: '5: にじ  ← ふつう のはず', detail: '前の色が残った', code: true, tone: 'danger' }],
    ],
    edges: [['psp-0', 'psp-1'], ['psp-1', 'psp-2']],
  },
  staleFix: {
    summary: 'stale.cs の後半です。Start("ふつう") で、位置と年に加えて色も、毎回はじめに戻します。借りるたびに全部の値を決め直すので、前に使ったときの値は残りません。',
    rows: [
      [{ id: 'psf-0', label: 'taken.Start("ふつう")', detail: '色も戻す', code: true, tone: 'success' }],
      [
        { id: 'psf-1', label: '5: ふつう', detail: 'ねらいどおり', code: true, tone: 'success' },
        { id: 'psf-2', label: '7: にじ', detail: 'にじ にした玉だけ', code: true, tone: 'success' },
      ],
    ],
    edges: [['psf-0', 'psf-1'], ['psf-0', 'psf-2']],
  },
  whenNot: {
    summary: 'オブジェクトプールを使わないほうがよい場面です。作る数が少ないとき、大きさのばらばらな物を入れたいとき、同時に要る数がまったく見積もれないときです。',
    rows: [
      [
        { id: 'pwn-0', label: '作る数が少ない', detail: 'new のままで十分', tone: 'neutral' },
        { id: 'pwn-1', label: '物の形がばらばら', detail: '1 つの棚に並べにくい', tone: 'neutral' },
      ],
      [{ id: 'pwn-2', label: '要る数が見積もれない', detail: '棚が大きすぎるか、足りない', tone: 'warning' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。Take は、配列 slots を左から見て、InUse が false の玉を見つけたら true にして返します。最後まで見つからなければ null です。棚 2 つで 3 フレーム目は空きがなく、吹けません。',
    rows: [
      [{ id: 'pe1-0', label: 'foreach (Bubble bubble in slots)', detail: '左から探す', code: true, tone: 'accent' }],
      [
        { id: 'pe1-1', label: '!bubble.InUse', detail: 'InUse = true にして返す', code: true, tone: 'success' },
        { id: 'pe1-2', label: '見つからない', detail: 'return null', code: true, tone: 'warning' },
      ],
      [{ id: 'pe1-3', label: '3: .oo.  空きなし', detail: '棚 2 つとも飛んでいる', code: true, tone: 'neutral' }],
    ],
    edges: [['pe1-0', 'pe1-1'], ['pe1-0', 'pe1-2'], ['pe1-2', 'pe1-3']],
  },
  ex2: {
    summary: '演習 2 の答えです。Take が null のとき、一覧の先頭 flying[0](一番前に吹いた玉)を取り除き、その玉を Start() で戻して吹き直します。棚 2 つ・5 フレームで、使い直しは 3 回です。',
    rows: [
      [{ id: 'pe2-0', label: 'taken = flying[0]', detail: '一番古い玉', code: true, tone: 'accent' }],
      [{ id: 'pe2-1', label: 'flying.RemoveAt(0)', detail: '一覧から除く', code: true, tone: 'neutral' }],
      [{ id: 'pe2-2', label: '使い直した: 3 回', detail: '3・4・5 フレーム目', tone: 'value' }],
    ],
    edges: [['pe2-0', 'pe2-1'], ['pe2-1', 'pe2-2']],
  },
  unityPool: {
    summary: 'Unity には、棚の形がはじめから用意されています。UnityEngine.Pool の ObjectPool<T> に、作り方・貸すとき・返すとき・捨てるときの 4 つの動きを渡して作ります。',
    rows: [
      [{ id: 'pup-0', label: 'new ObjectPool<GameObject>(…)', detail: 'UnityEngine.Pool', code: true, tone: 'reference' }],
      [
        { id: 'pup-1', label: 'createFunc', detail: '空きがないとき作る', code: true, tone: 'value' },
        { id: 'pup-2', label: 'actionOnGet', detail: 'SetActive(true)', code: true, tone: 'accent' },
      ],
      [
        { id: 'pup-3', label: 'actionOnRelease', detail: 'SetActive(false)', code: true, tone: 'success' },
        { id: 'pup-4', label: 'actionOnDestroy', detail: '入りきらないとき Destroy', code: true, tone: 'neutral' },
      ],
    ],
    edges: [['pup-0', 'pup-1'], ['pup-0', 'pup-2'], ['pup-0', 'pup-3'], ['pup-0', 'pup-4']],
  },
  unityGetRelease: {
    summary: 'Get で借り、Release で返します。返した玉は SetActive(false) で画面から消えるだけで、捨てていません。次に Get すると、その玉がまた使われます。CountAll で、今までに作った数を数えられます。',
    rows: [
      [{ id: 'pug-0', label: 'pool.Get()', detail: '借りる\n(なければ作る)', code: true, tone: 'accent' }],
      [{ id: 'pug-1', label: '玉を上へ飛ばす', detail: 'Update で動かす', tone: 'neutral' }],
      [{ id: 'pug-2', label: 'pool.Release(bubble)', detail: '割れたら返す', code: true, tone: 'success' }],
    ],
    edges: [['pug-0', 'pug-1'], ['pug-1', 'pug-2']],
  },
  unityScene: {
    summary: 'GamePatterns14Scene が作る物です。カメラとシャボン玉の機械を作り、Space を押すたびに玉を 1 つ借りて吹きます。玉は少しずつ上がり、決めた高さで割れて棚へ返ります。',
    rows: [
      [{ id: 'pun-0', label: 'GamePatterns14Scene', detail: 'Awake で場面と棚を作る', code: true, tone: 'reference' }],
      [
        { id: 'pun-1', label: 'Space', detail: '玉を 1 つ借りて吹く', tone: 'accent' },
        { id: 'pun-2', label: 'Update', detail: '玉を上へ動かす\n割れたら返す', tone: 'neutral' },
      ],
    ],
    edges: [['pun-0', 'pun-1'], ['pun-0', 'pun-2']],
  },
} satisfies Diagrams;

// ---- 第15回 データの局所性 ------------------------------------------------------------------------------

export const dataLocalityDiagrams = {
  deskModel: {
    summary: 'この回の模型です。値の置き場は、0, 1, 2… と番号の付いた枠で、8 枠で 1 枚のプリントです。プリントは遠くの棚にあり、読むときは 1 枚まるごと机に取ってきます。机には 4 枚まで置けます。',
    rows: [
      [{ id: 'ldm-0', label: '遠くの棚', detail: 'プリントが全部ある\n取りに行くと時間がかかる', tone: 'neutral' }],
      [{ id: 'ldm-1', label: '机', detail: 'プリント 4 枚まで\nすぐ読める', tone: 'value' }],
      [{ id: 'ldm-2', label: 'プリント 1 枚', detail: '枠 8 つ\n(枠 0〜7、8〜15、…)', tone: 'accent' }],
    ],
    edges: [['ldm-0', 'ldm-1'], ['ldm-1', 'ldm-2']],
  },
  readRule: {
    summary: '模型 Memory の Read の決まりです。読みたい枠のプリントが机にあれば、すぐ読めます。なければ取りに行き(Trips を 1 増やす)、机があふれたら、一番前に使った 1 枚を棚へ戻します。',
    rows: [
      [{ id: 'lrr-0', label: 'Read(place)', detail: 'プリントは place / 8', code: true, tone: 'accent' }],
      [
        { id: 'lrr-1', label: '机にある', detail: 'すぐ読める', tone: 'success' },
        { id: 'lrr-2', label: '机にない', detail: '取りに行く\nTrips++', code: false, tone: 'warning' },
      ],
      [{ id: 'lrr-3', label: '机が 4 枚', detail: '一番前に使った 1 枚を戻す', tone: 'neutral' }],
    ],
    edges: [['lrr-0', 'lrr-1'], ['lrr-0', 'lrr-2'], ['lrr-2', 'lrr-3']],
  },
  pagesResult: {
    summary: 'pages.cs の結果です。並んだ 32 枠を順に読むと、取りに行ったのは 4 回です。8 枠おきに 32 枠を読むと、読むたびに別のプリントなので 32 回です。読んだ枠の数は同じです。',
    rows: [
      [
        { id: 'lpr-0', label: '0, 1, 2, … 31', detail: '取りに行った 4 回\n1 枚で 8 枠読める', tone: 'success' },
        { id: 'lpr-1', label: '0, 8, 16, … 248', detail: '取りに行った 32 回\n1 枚で 1 枠しか読まない', tone: 'danger' },
      ],
      [{ id: 'lpr-2', label: 'どちらも 32 枠', detail: '違うのは、読む順だけ', tone: 'neutral' }],
    ],
    edges: [['lpr-0', 'lpr-2'], ['lpr-1', 'lpr-2']],
  },
  realComputer: {
    summary: '本物のコンピューターも、似た読み方をします。計算する部分(CPU)は、メモリから値を 1 つ読むとき、隣に並んだ値もまとめて、手元の小さくて速い置き場に持ってきます。並んだ値を順に読むと、取りに行く回数が減ります。',
    rows: [
      [
        { id: 'lrc-0', label: 'メモリ', detail: '大きいが遠い\n= 模型の棚', tone: 'neutral' },
        { id: 'lrc-1', label: '手元の置き場', detail: '小さいが速い\n= 模型の机', tone: 'value' },
      ],
      [{ id: 'lrc-2', label: 'CPU', detail: '計算する部分', tone: 'accent' }],
    ],
    edges: [['lrc-0', 'lrc-1'], ['lrc-1', 'lrc-2']],
  },
  classLayout: {
    summary: 'class の配列には、物そのものではなく、物を指す矢印(参照)が並びます。物は作った順に、配列の外の置き場に置かれます。雨粒と一緒にしぶきの物も作ると、雨粒としぶきが交互に並びます。',
    rows: [
      [{ id: 'lcl-0', label: 'ClassDrop[] の配列', detail: '矢印 A が 20 個', tone: 'reference' }],
      [
        { id: 'lcl-1', label: '雨粒 d', detail: 'Y・Speed(2 枠)', tone: 'value' },
        { id: 'lcl-2', label: 'しぶき s', detail: '6 枠', tone: 'neutral' },
        { id: 'lcl-3', label: '雨粒 d', detail: '次の雨粒', tone: 'value' },
      ],
    ],
    edges: [['lcl-0', 'lcl-1'], ['lcl-0', 'lcl-3']],
  },
  structLayout: {
    summary: 'struct の配列には、雨粒の値そのものが並びます。Y と Speed の 2 枠が、20 個ぶんすき間なく続きます。',
    rows: [
      [{ id: 'lsl-0', label: 'StructDrop[] の配列', detail: '値そのもの', tone: 'value' }],
      [
        { id: 'lsl-1', label: '0 個目', detail: 'Y・Speed', tone: 'value' },
        { id: 'lsl-2', label: '1 個目', detail: 'Y・Speed', tone: 'value' },
        { id: 'lsl-3', label: '… 19 個目', detail: 'Y・Speed', tone: 'value' },
      ],
    ],
    edges: [['lsl-0', 'lsl-1'], ['lsl-1', 'lsl-2'], ['lsl-2', 'lsl-3']],
  },
  arrowsCopy: {
    summary: 'arrows.cs の結果です。class の配列から取り出すと、同じ雨粒を指す矢印の写しなので、書き換えは配列の中にも見えます。struct の配列から取り出すと、値の写しなので、書き換えても配列の中は 0 のままです。配列の中を変えるには、structDrops[0].Y = 5 と直接書きます。',
    rows: [
      [
        { id: 'lac-0', label: 'class: picked.Y = 5', detail: '配列の中も 5', code: true, tone: 'reference' },
        { id: 'lac-1', label: 'struct: copy.Y = 5', detail: '配列の中は 0', code: true, tone: 'warning' },
      ],
      [{ id: 'lac-2', label: 'structDrops[0].Y = 5', detail: '配列の中に直接書く → 5', code: true, tone: 'success' }],
    ],
    edges: [['lac-1', 'lac-2']],
  },
  rainLayout: {
    summary: 'rain.cs の置き場のはじめの 40 枠です。| はプリントの区切りです。class では、矢印 A のあとに雨粒 d としぶき s が交互に並びます。struct では、雨粒 d だけが並びます。',
    rows: [
      [{ id: 'lrl-0', label: 'AAAAAAAA|AAAAAAAA|AAAAddss|ssssddss|ssssddss', detail: 'class', code: true, tone: 'warning' }],
      [{ id: 'lrl-1', label: 'dddddddd|dddddddd|dddddddd|dddddddd|dddddddd', detail: 'struct', code: true, tone: 'success' }],
    ],
  },
  rainResult: {
    summary: 'rain.cs の結果です。雨粒の Y は、class でも struct でも同じ 3 6 9 … です。3 フレームで取りに行った回数は、class 67 回、struct 15 回でした。',
    rows: [
      [
        { id: 'lrs-0', label: 'class', detail: '取りに行った 67 回\n1 枚に雨粒 1 個', tone: 'warning' },
        { id: 'lrs-1', label: 'struct', detail: '取りに行った 15 回\n1 枚に雨粒 4 個', tone: 'success' },
      ],
      [{ id: 'lrs-2', label: 'Y はどちらも 3 6 9 3 6 9 …', detail: '答えは同じ', code: false, tone: 'neutral' }],
    ],
    edges: [['lrs-0', 'lrs-2'], ['lrs-1', 'lrs-2']],
  },
  wideLayout: {
    summary: 'columns.cs の前半です。雨粒の struct に 8 つの値を持たせると、1 個で 8 枠、つまりプリント 1 枚を使い切ります。毎フレーム使うのは Y と Speed の 2 枠だけでも、雨粒 1 個ごとに 1 枚取ってくることになり、3 フレームで 60 回です。',
    rows: [
      [{ id: 'lwl-0', label: 'WideDrop', detail: 'Y・Speed + 使わない 6 つ', tone: 'warning' }],
      [{ id: 'lwl-1', label: 'プリント 1 枚 = 雨粒 1 個', detail: '読むのは 8 枠のうち 2 枠', tone: 'warning' }],
      [{ id: 'lwl-2', label: '取りに行った 60 回', detail: '3 フレーム', tone: 'danger' }],
    ],
    edges: [['lwl-0', 'lwl-1'], ['lwl-1', 'lwl-2']],
  },
  narrowLayout: {
    summary: 'columns.cs の後半です。Y だけの配列 ys と、Speed だけの配列 speeds に分けました。同じ番号 i が同じ雨粒です。毎フレーム読む値だけがすき間なく並ぶので、3 フレームで 16 回です。',
    rows: [
      [
        { id: 'lnl-0', label: 'int[] ys', detail: 'Y が 20 個', code: true, tone: 'value' },
        { id: 'lnl-1', label: 'int[] speeds', detail: 'Speed が 20 個', code: true, tone: 'value' },
      ],
      [{ id: 'lnl-2', label: 'ys[i] += speeds[i]', detail: '同じ番号が同じ雨粒', code: true, tone: 'accent' }],
      [{ id: 'lnl-3', label: '取りに行った 16 回', detail: '3 フレーム', tone: 'success' }],
    ],
    edges: [['lnl-0', 'lnl-2'], ['lnl-1', 'lnl-2'], ['lnl-2', 'lnl-3']],
  },
  localityIdea: {
    summary: 'データの局所性は、一緒に使う値を、使う順に、すき間なく並べておく形です。局所性は「近くにまとまっていること」という意味です。並んだ値を順に読むので、取りに行く回数が減ります。',
    rows: [
      [{ id: 'lli-0', label: '一緒に使う値', detail: '毎フレーム読む Y・Speed', tone: 'value' }],
      [{ id: 'lli-1', label: '使う順に並べる', detail: 'struct の配列 / 値ごとの配列', tone: 'accent' }],
      [{ id: 'lli-2', label: '順に読む', detail: 'for で 0 番から', tone: 'success' }],
    ],
    edges: [['lli-0', 'lli-1'], ['lli-1', 'lli-2']],
  },
  componentLink: {
    summary: '第8回の部品(コンポーネント)と組み合わせる例です。部品を物ごとに持つ代わりに、同じ種類の部品を種類ごとの配列に並べておくと、その種類の部品を順に動かすとき、並んだ値を順に読めます。',
    rows: [
      [
        { id: 'lck-0', label: '物ごと', detail: '物 → 部品 → 部品 …\n矢印をたどる', tone: 'warning' },
        { id: 'lck-1', label: '種類ごとの配列', detail: '歩く部品[0], [1], [2] …\n並んで読める', tone: 'success' },
      ],
    ],
  },
  weakness: {
    summary: 'この形の弱いところです。値ごとの配列では、同じ番号が同じ雨粒という約束を、自分で守らないといけません。struct は取り出すと写しになるので、書き換えるときは配列の中に直接書きます。',
    rows: [
      [
        { id: 'lwk-0', label: '番号の約束', detail: '取り除くときは\n全部の配列から', tone: 'warning' },
        { id: 'lwk-1', label: 'struct の写し', detail: '取り出して書き換えても\n配列は変わらない', tone: 'warning' },
      ],
      [{ id: 'lwk-2', label: 'コードが読みにくくなる', detail: '1 つの物の値が、ばらばらの所にある', tone: 'neutral' }],
    ],
  },
  whenNot: {
    summary: 'データの局所性を考えなくてよい場面です。数が少ないとき、毎フレーム読むわけではないとき、測ってみて遅くないときです。',
    rows: [
      [
        { id: 'lwn-0', label: '数が少ない', detail: '雨粒 10 個なら差はない', tone: 'neutral' },
        { id: 'lwn-1', label: 'たまにしか読まない', detail: 'メニューの設定など', tone: 'neutral' },
      ],
      [{ id: 'lwn-2', label: '測って遅くない', detail: '読みやすさを先にする', tone: 'success' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。struct の配列の要素を書き換えるときは、drops[i].Y += drops[i].Speed; と配列の中に直接書きます。foreach の変数は書き換えられず、書こうとするとコンパイルで止まります。',
    rows: [
      [{ id: 'le1-0', label: 'for (int i = 0; i < drops.Length; i++)', detail: '番号で回す', code: true, tone: 'accent' }],
      [{ id: 'le1-1', label: 'drops[i].Y += drops[i].Speed;', detail: '配列の中に書く', code: true, tone: 'success' }],
      [{ id: 'le1-2', label: '3: 3 6 9 12 15', detail: '3 フレーム目', code: true, tone: 'neutral' }],
    ],
    edges: [['le1-0', 'le1-1'], ['le1-1', 'le1-2']],
  },
  ex2: {
    summary: '演習 2 の答えです。地面(Y が 6 以上)に着いた雨粒は、ys と speeds の両方から、同じ番号 i を取り除きます。後ろの番号から見ていくので、取り除いても、まだ見ていない番号はずれません。',
    rows: [
      [{ id: 'le2-0', label: 'for (int i = ys.Count - 1; i >= 0; i--)', detail: '後ろから見る', code: true, tone: 'accent' }],
      [
        { id: 'le2-1', label: 'ys.RemoveAt(i)', detail: 'Y を取り除く', code: true, tone: 'success' },
        { id: 'le2-2', label: 'speeds.RemoveAt(i)', detail: 'Speed も取り除く', code: true, tone: 'success' },
      ],
      [{ id: 'le2-3', label: '1: Y 1 4 2 / Speed 1 2 1', detail: '番号がそろったまま', code: true, tone: 'neutral' }],
    ],
    edges: [['le2-0', 'le2-1'], ['le2-0', 'le2-2'], ['le2-1', 'le2-3'], ['le2-2', 'le2-3']],
  },
  unityArrays: {
    summary: 'この回の Unity の場面です。雨粒の値(高さ Y と速さ Speed)を struct の配列 drops に並べ、Update の 1 つのループで、全部の Y を順に更新します。その後で、ゲームオブジェクトの位置に書き写します。',
    rows: [
      [{ id: 'lua-0', label: 'Drop[] drops', detail: 'Y・Speed が 48 個ぶん', code: true, tone: 'value' }],
      [{ id: 'lua-1', label: 'drops[i].Y -= drops[i].Speed * seconds', detail: '順に更新', code: true, tone: 'accent' }],
      [{ id: 'lua-2', label: 'transform.localPosition', detail: '最後に書き写す', code: true, tone: 'neutral' }],
    ],
    edges: [['lua-0', 'lua-1'], ['lua-1', 'lua-2']],
  },
  rainQuery: {
    summary: '高さと速さが両方ある粒を選びます。A は高さが変わり、C は選ばれても高さが変わりません。B は速さの欄がないので対象外です。',
    rows: [
      [{ id: 'drop-a', label: 'A は対象', detail: '高さ 8 − 速さ 2 = 6', tone: 'accent' }],
      [{ id: 'drop-b', label: 'B は対象外', detail: '速さがなく、8 のまま', tone: 'neutral' }],
      [{ id: 'drop-c', label: 'C は対象', detail: '高さ 8 − 速さ 0 = 8', tone: 'accent' }],
    ],
  },
  unityDots: {
    summary: 'Unity には、値を種類ごとの配列に並べて、たくさんの物を速く動かすための仕組みがまとめて用意されています。DOTS と呼ばれ、Entities・Jobs・Burst などからできています。このあと Entities の選び方を試します。',
    rows: [
      [{ id: 'lud-0', label: 'DOTS', detail: 'Unity の仕組みのまとまり', tone: 'reference' }],
      [
        { id: 'lud-1', label: 'Entities', detail: '値を種類ごとに並べる', tone: 'neutral' },
        { id: 'lud-2', label: 'Jobs', detail: '仕事を分けて同時に', tone: 'neutral' },
        { id: 'lud-3', label: 'Burst', detail: '速いコードに直す', tone: 'neutral' },
      ],
    ],
    edges: [['lud-0', 'lud-1'], ['lud-0', 'lud-2'], ['lud-0', 'lud-3']],
  },
  unityScene: {
    summary: 'GamePatterns15Scene が作る物です。カメラと雨粒 48 個を作ります。雨粒は Update で、配列の値に従って落ち、地面より下に行ったら上へ戻ります。',
    rows: [
      [{ id: 'lun-0', label: 'GamePatterns15Scene', detail: 'Awake で場面と配列を作る', code: true, tone: 'reference' }],
      [
        { id: 'lun-1', label: 'Drop[] drops', detail: '値だけの配列', code: true, tone: 'value' },
        { id: 'lun-2', label: '雨粒 48 個', detail: '見た目のゲームオブジェクト', tone: 'accent' },
      ],
    ],
    edges: [['lun-0', 'lun-1'], ['lun-0', 'lun-2']],
  },
} satisfies Diagrams;

// ---- 第16回 ダーティフラグ ------------------------------------------------------------------------------

export const dirtyFlagDiagrams = {
  rankingIntro: {
    summary: 'この回の順位表です。5 人(あお・あか・きいろ・みどり・しろ)の点数から、点数の大きい順に上から 3 人を、毎フレーム描きます。点数が変わるのは、8 フレームのうち 1・4・7 フレーム目だけです。',
    rows: [
      [{ id: 'dri-0', label: '点数', detail: '5 人ぶん\nたまに変わる', tone: 'value' }],
      [{ id: 'dri-1', label: '並べる', detail: '点数の大きい順', tone: 'accent' }],
      [{ id: 'dri-2', label: '1: あか 5・あお 3・きいろ 0', detail: '上から 3 人を描く', code: true, tone: 'neutral' }],
    ],
    edges: [['dri-0', 'dri-1'], ['dri-1', 'dri-2']],
  },
  derived: {
    summary: '点数のように、自分で書き換える値を「もとの値」と呼ぶことにします。並びのように、もとの値から計算して作る値を「作った値」と呼びます。もとの値が変わると、作った値は古くなります。',
    rows: [
      [{ id: 'dde-0', label: 'もとの値', detail: '点数\n(AddScore で書き換える)', tone: 'value' }],
      [{ id: 'dde-1', label: '作った値', detail: '並び\n(点数から計算する)', tone: 'accent' }],
      [{ id: 'dde-2', label: 'もとの値が変わると', detail: '作った値は古くなる', tone: 'warning' }],
    ],
    edges: [['dde-0', 'dde-1'], ['dde-1', 'dde-2']],
  },
  naiveTwo: {
    summary: 'naive.cs で比べる 2 つの時です。描くたびに並べ直すと、点数が変わらないフレームでも並べます。点数が変わるたびに並べ直すと、同じフレームに 3 人の点数が変わったとき、3 回並べます。',
    rows: [
      [
        { id: 'dnt-0', label: '描くたびに並べ直す', detail: '8 フレームで 8 回\n変わったのは 3 フレームだけ', tone: 'warning' },
        { id: 'dnt-1', label: '変わるたびに並べ直す', detail: '8 フレームで 6 回\n描くのは 1 フレームに 1 回', tone: 'warning' },
      ],
    ],
  },
  flagShape: {
    summary: 'dirty.cs の順位表 Ranking は、前に並べた結果 sorted と、並びが古くなった印 dirty を持ちます。AddScore は点数を変えて印を付けるだけです。Top は、印があれば並べ直して印を消し、なければ前の結果を返します。',
    rows: [
      [
        { id: 'dfs-0', label: 'AddScore(name, points)', detail: '点数を変える\ndirty = true', code: true, tone: 'accent' },
        { id: 'dfs-1', label: 'Top(count)', detail: '表が要るとき', code: true, tone: 'reference' },
      ],
      [
        { id: 'dfs-2', label: 'dirty が true', detail: '並べ直す・Sorts++\ndirty = false', tone: 'warning' },
        { id: 'dfs-3', label: 'dirty が false', detail: '前の sorted を使う', tone: 'success' },
      ],
    ],
    edges: [['dfs-0', 'dfs-1'], ['dfs-1', 'dfs-2'], ['dfs-1', 'dfs-3']],
  },
  dirtyResult: {
    summary: 'dirty.cs の結果です。描いた表は naive.cs と同じで、並べ直したのは 3 回です。点数が変わったフレーム(1・4・7)の、描く前に 1 回ずつです。',
    rows: [
      [
        { id: 'ddr-0', label: '描くたび', detail: '8 回', tone: 'warning' },
        { id: 'ddr-1', label: '変わるたび', detail: '6 回', tone: 'warning' },
        { id: 'ddr-2', label: '印を付けて要るとき', detail: '3 回', tone: 'success' },
      ],
      [{ id: 'ddr-3', label: '表は 3 つとも同じ', detail: '7: あか 7・あお 6・きいろ 4', code: true, tone: 'neutral' }],
    ],
    edges: [['ddr-0', 'ddr-3'], ['ddr-1', 'ddr-3'], ['ddr-2', 'ddr-3']],
  },
  flagIdea: {
    summary: 'ダーティフラグは、もとの値が変わったら「作った値が古い」という印を付けておき、作った値が要るときに印があれば計算し直す形です。ダーティ(dirty)は「汚れた」、フラグ(flag)は「旗・印」という意味です。',
    rows: [
      [{ id: 'dfi-0', label: 'もとの値を変える', detail: '印を付けるだけ', tone: 'accent' }],
      [{ id: 'dfi-1', label: '作った値が要る', detail: '印があれば計算し直す\n印を消す', tone: 'value' }],
      [{ id: 'dfi-2', label: '印がない', detail: '前の結果をそのまま使う', tone: 'success' }],
    ],
    edges: [['dfi-0', 'dfi-1'], ['dfi-1', 'dfi-2']],
  },
  forgotPath: {
    summary: 'forgot.cs の順位表には、点数を変える道が 2 つあります。AddScore は印を付けますが、後から足した GiveBonus は印を付け忘れました。2 回目に描いた表は古い並びのままで、きいろ 10 が先頭になっていません。',
    rows: [
      [
        { id: 'dfp-0', label: 'AddScore', detail: '点数 + 印', code: true, tone: 'success' },
        { id: 'dfp-1', label: 'GiveBonus', detail: '点数だけ\n印を付け忘れた', code: true, tone: 'danger' },
      ],
      [{ id: 'dfp-2', label: '2: あか 5・あお 3・きいろ 10', detail: '← きいろ 10 が先頭のはず', code: true, tone: 'danger' }],
      [{ id: 'dfp-3', label: '3 回目', detail: 'AddScore で印が付いて、やっと直る', tone: 'neutral' }],
    ],
    edges: [['dfp-1', 'dfp-2'], ['dfp-2', 'dfp-3']],
  },
  forgotFix: {
    summary: '付け忘れを防ぐには、点数を書き換えるコードを、印も付ける 1 つのメソッド ChangeScore にまとめます。AddScore も GiveBonus も ChangeScore を呼び、ほかの所では点数を直接書き換えません。',
    rows: [
      [
        { id: 'dff-0', label: 'AddScore', detail: 'ChangeScore を呼ぶ', code: true, tone: 'neutral' },
        { id: 'dff-1', label: 'GiveBonus', detail: 'ChangeScore を呼ぶ', code: true, tone: 'neutral' },
      ],
      [{ id: 'dff-2', label: 'ChangeScore(player, points)', detail: '点数を変える + dirty = true', code: true, tone: 'success' }],
    ],
    edges: [['dff-0', 'dff-2'], ['dff-1', 'dff-2']],
  },
  trainIntro: {
    summary: 'この回の列車です。機関車・客車・旗が親子につながります。客車の位置は機関車からのずれ、旗の位置は客車からのずれ(LocalX)で持ちます。画面の位置 WorldX は、親の WorldX に自分の LocalX を足した値です。',
    rows: [
      [{ id: 'dti-0', label: '機関車', detail: 'LocalX 2\nWorldX 2', tone: 'value' }],
      [{ id: 'dti-1', label: '客車', detail: 'LocalX -3\nWorldX 2 + -3 = -1', tone: 'accent' }],
      [{ id: 'dti-2', label: '旗', detail: 'LocalX 1\nWorldX -1 + 1 = 0', tone: 'accent' }],
    ],
    edges: [['dti-0', 'dti-1'], ['dti-1', 'dti-2']],
  },
  eagerCount: {
    summary: 'parent.cs は、LocalX を変えるたびに、その物と子・孫の WorldX をすぐ計算し直します。1 フレーム目には機関車を 2 回動かし、旗も 1 回動かしたので、同じフレームの中で何度も計算しました。4 フレームで 15 回です。',
    rows: [
      [{ id: 'dec-0', label: '機関車 +2', detail: '機関車・客車・旗を計算', tone: 'warning' }],
      [{ id: 'dec-1', label: '旗 +1', detail: '旗を計算', tone: 'warning' }],
      [{ id: 'dec-2', label: '機関車 +1', detail: '機関車・客車・旗をまた計算', tone: 'warning' }],
      [{ id: 'dec-3', label: '計算した回数: 15 回', detail: '4 フレームの合計', tone: 'danger' }],
    ],
    edges: [['dec-0', 'dec-1'], ['dec-1', 'dec-2'], ['dec-2', 'dec-3']],
  },
  selfOnly: {
    summary: 'spread.cs の前半です。LocalX を変えたら、その物にだけ印を付けます。3 フレーム目に機関車だけを動かすと、客車と旗には印がないので、前の WorldX のまま描かれます。計算は 6 回で少ないのですが、位置がまちがっています。',
    rows: [
      [{ id: 'dso-0', label: '機関車 +2', detail: '機関車にだけ印', tone: 'accent' }],
      [
        { id: 'dso-1', label: '客車 2', detail: '印がない → 古いまま\n本当は 4', tone: 'danger' },
        { id: 'dso-2', label: '旗 4', detail: '印がない → 古いまま\n本当は 6', tone: 'danger' },
      ],
    ],
    edges: [['dso-0', 'dso-1'], ['dso-0', 'dso-2']],
  },
  spreadMark: {
    summary: 'spread.cs の後半です。LocalX を変えたら、その物と、子・孫にも印を付けます(MarkDirty)。読むとき、印のある物だけを計算し直します。位置は parent.cs と同じで、計算は 9 回です。',
    rows: [
      [{ id: 'dsm-0', label: 'MarkDirty()', detail: 'dirty = true\n子にも MarkDirty', code: true, tone: 'accent' }],
      [{ id: 'dsm-1', label: 'WorldX を読む', detail: '印があれば\n親の WorldX + LocalX', code: true, tone: 'value' }],
      [
        { id: 'dsm-2', label: 'parent.cs', detail: '15 回', tone: 'warning' },
        { id: 'dsm-3', label: 'spread.cs の後半', detail: '9 回・位置は同じ', tone: 'success' },
      ],
    ],
    edges: [['dsm-0', 'dsm-1'], ['dsm-1', 'dsm-2'], ['dsm-1', 'dsm-3']],
  },
  whenCompute: {
    summary: '作った値をいつ計算するかは、3 つから選べます。もとの値が変わったらすぐ、作った値が要るとき、決めた区切り(フレームの終わりなど)です。この回の順位表と列車は「要るとき」です。',
    rows: [
      [
        { id: 'dwc-0', label: 'すぐ', detail: 'いつも新しい\n同じ計算をくり返しがち', tone: 'neutral' },
        { id: 'dwc-1', label: '要るとき', detail: '印を見て計算\n読むときに待たせることがある', tone: 'value' },
        { id: 'dwc-2', label: '区切りで', detail: 'まとめて計算\n区切りまでは古い', tone: 'neutral' },
      ],
    ],
  },
  whenNot: {
    summary: 'ダーティフラグを使わないほうがよい場面です。計算が軽いとき、もとの値が毎フレーム変わるとき、作った値をいつも新しくしておかないと困るときです。',
    rows: [
      [
        { id: 'dwn-0', label: '計算が軽い', detail: '印を見る手間と変わらない', tone: 'neutral' },
        { id: 'dwn-1', label: '毎フレーム変わる', detail: '毎フレーム印が付く', tone: 'neutral' },
      ],
      [{ id: 'dwn-2', label: 'いつも新しい値が要る', detail: 'すぐ計算する', tone: 'warning' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。Top は、dirty が true のときだけ、点数の大きい順に並べて sorted に入れ、Sorts を 1 増やし、dirty を false にします。点数が変わったのは 1・3 フレーム目なので、並べ直したのは 2 回です。',
    rows: [
      [{ id: 'de1-0', label: 'if (dirty)', detail: '印があるときだけ', code: true, tone: 'accent' }],
      [{ id: 'de1-1', label: 'OrderByDescending(player => player.Score)', detail: '並べ直す', code: true, tone: 'value' }],
      [{ id: 'de1-2', label: '並べ直した回数: 2 回', detail: '4 フレームで', tone: 'success' }],
    ],
    edges: [['de1-0', 'de1-1'], ['de1-1', 'de1-2']],
  },
  ex2: {
    summary: '演習 2 の答えです。MarkDirty は、自分の dirty を true にし、children の 1 つずつにも MarkDirty を呼びます。気球が上がると、かごと人にも印が付き、3 つとも新しい位置で描かれます。',
    rows: [
      [{ id: 'de2-0', label: 'dirty = true;', detail: '自分', code: true, tone: 'accent' }],
      [{ id: 'de2-1', label: 'foreach (Node child in children) child.MarkDirty();', detail: '子・孫へ', code: true, tone: 'accent' }],
      [{ id: 'de2-2', label: '2: 気球 14・かご 11・人 12', detail: '気球 +4 のあと', code: true, tone: 'success' }],
    ],
    edges: [['de2-0', 'de2-1'], ['de2-1', 'de2-2']],
  },
  unityTransform: {
    summary: 'Unity の Transform も、親子につながった位置を持ちます。Transform.hasChanged は、位置・回転・大きさが変わると true になる印で、Unity は自分では false に戻しません。読んだ側が false に戻します。',
    rows: [
      [{ id: 'dut-0', label: 'transform.position = …', detail: '動かす', code: true, tone: 'accent' }],
      [{ id: 'dut-1', label: 'transform.hasChanged', detail: 'true になる', code: true, tone: 'value' }],
      [{ id: 'dut-2', label: 'hasChanged = false', detail: '読んだ側が戻す', code: true, tone: 'neutral' }],
    ],
    edges: [['dut-0', 'dut-1'], ['dut-1', 'dut-2']],
  },
  unityBars: {
    summary: 'この回の Unity の場面です。3 人の点数を棒の長さで描き、点数の大きい順に上から並べます。1・2・3 のキーで点数を足すと印が付き、LateUpdate で印があるときだけ並べ直します。',
    rows: [
      [{ id: 'dub-0', label: '1・2・3 のキー', detail: '点数を足す + 印', tone: 'accent' }],
      [{ id: 'dub-1', label: 'LateUpdate', detail: '印があれば並べ直す', code: true, tone: 'value' }],
      [{ id: 'dub-2', label: '棒の位置と長さ', detail: '並びの順に置く', tone: 'neutral' }],
    ],
    edges: [['dub-0', 'dub-1'], ['dub-1', 'dub-2']],
  },
  unityScene: {
    summary: 'GamePatterns16Scene が作る物です。カメラと、3 人ぶんの棒を作ります。並べ直した回数 Sorts を数えるので、キーを押さなかったフレームでは増えないことを確かめられます。',
    rows: [
      [{ id: 'dun-0', label: 'GamePatterns16Scene', detail: 'Awake で場面を作る', code: true, tone: 'reference' }],
      [
        { id: 'dun-1', label: '棒 3 本', detail: 'あお・あか・きいろ', tone: 'accent' },
        { id: 'dun-2', label: 'Sorts', detail: '並べ直した回数', code: true, tone: 'value' },
      ],
    ],
    edges: [['dun-0', 'dun-1'], ['dun-0', 'dun-2']],
  },
} satisfies Diagrams;

// ---- 第17回 空間分割 ----------------------------------------------------------------------------------

export const spatialPartitionDiagrams = {
  parkIntro: {
    summary: 'この回の公園の読み方です。公園は 16 × 16 マスで、h がハトです。ハトは 40 羽います。子どもから 2 マス以内(横と縦のずれをそれぞれ 2 乗して足した値が 4 以下)のハトを「近いハト」とします。',
    rows: [
      [{ id: 'sri-0', label: '16 × 16 マス', detail: '左上が (0, 0)\n右へ x、下へ y', tone: 'neutral' }],
      [
        { id: 'sri-1', label: 'h', detail: 'ハト 40 羽', code: true, tone: 'value' },
        { id: 'sri-2', label: '子ども', detail: '1 フレームに 1 か所\n(2, 3) → (6, 5) → …', tone: 'accent' },
      ],
      [{ id: 'sri-3', label: '近いハト', detail: 'dx * dx + dy * dy <= 4', code: true, tone: 'reference' }],
    ],
    edges: [['sri-0', 'sri-1'], ['sri-0', 'sri-2'], ['sri-2', 'sri-3']],
  },
  allCompare: {
    summary: 'all.cs は、子どもが動くたびに、40 羽すべてと距離を比べます。4 フレームで 160 回です。近いハトは 1 フレームに 3〜4 羽しかいないのに、残りの 36 羽ほどとも毎回比べています。',
    rows: [
      [{ id: 'sac-0', label: '子ども 1 人', detail: '1 フレーム', tone: 'accent' }],
      [{ id: 'sac-1', label: '40 羽すべてと比べる', detail: '比べた 40 羽', tone: 'warning' }],
      [{ id: 'sac-2', label: '4 フレームで 160 回', detail: '近いハトは 13 羽', tone: 'danger' }],
    ],
    edges: [['sac-0', 'sac-1'], ['sac-1', 'sac-2']],
  },
  growth: {
    summary: '全部と比べる回数は、ハトの数に比例して増えます。もし子どもも同じ数だけいて、みんなが近いハトを探すなら、回数は「ハトの数 × 子どもの数」です。数が 2 倍になると、4 倍になります。',
    rows: [
      [
        { id: 'sgr-0', label: '40 羽 × 1 人', detail: '40 回', tone: 'neutral' },
        { id: 'sgr-1', label: '40 羽 × 40 人', detail: '1600 回', tone: 'warning' },
        { id: 'sgr-2', label: '80 羽 × 80 人', detail: '6400 回', tone: 'danger' },
      ],
    ],
  },
  gridCells: {
    summary: '公園を 4 × 4 マスの区画に分けます。区画の番号は、マスの位置を 4 で割った値です。x が 0〜3 なら区画 0、4〜7 なら区画 1 です。ハトは、いる区画の一覧に入れておきます。',
    rows: [
      [{ id: 'sgc-0', label: 'CellOf(position) => position / size', detail: '区画の番号', code: true, tone: 'accent' }],
      [{ id: 'sgc-1', label: 'ハト (6, 3)', detail: '区画 (1, 0)', tone: 'value' }],
      [{ id: 'sgc-2', label: 'Dictionary<(int, int), List<Pigeon>>', detail: '区画ごとの一覧', code: true, tone: 'reference' }],
    ],
    edges: [['sgc-0', 'sgc-1'], ['sgc-1', 'sgc-2']],
  },
  gridQuery: {
    summary: 'grid.cs の FindNear は、子どもを真ん中にした 5 × 5 マスの四角(左上 x - 2, y - 2、右下 x + 2, y + 2)に重なる区画だけを調べます。四角が公園からはみ出す所は、0〜15 に収めます。',
    rows: [
      [{ id: 'sgq-0', label: '子ども (2, 3)', detail: '四角は (0, 1)〜(4, 5)', tone: 'accent' }],
      [{ id: 'sgq-1', label: '重なる区画', detail: '(0, 0)・(1, 0)・(0, 1)・(1, 1)', tone: 'value' }],
      [{ id: 'sgq-2', label: '比べた 9 羽', detail: '4 つの区画にいるハトだけ', tone: 'success' }],
    ],
    edges: [['sgq-0', 'sgq-1'], ['sgq-1', 'sgq-2']],
  },
  gridResult: {
    summary: 'grid.cs の結果です。近いハトは all.cs と同じで、比べた回数は 4 フレームで 41 回でした。all.cs の 160 回の 4 分の 1 ほどです。',
    rows: [
      [
        { id: 'sgs-0', label: 'all.cs', detail: '比べた 160 回', tone: 'warning' },
        { id: 'sgs-1', label: 'grid.cs', detail: '比べた 41 回', tone: 'success' },
      ],
      [{ id: 'sgs-2', label: '近いハトは同じ', detail: '1: (2, 2) (0, 3) (3, 4)', code: true, tone: 'neutral' }],
    ],
    edges: [['sgs-0', 'sgs-2'], ['sgs-1', 'sgs-2']],
  },
  partitionIdea: {
    summary: '空間分割は、物を、いる場所ごとの入れ物(区画)に分けておき、近くの物を探すときは、近くの区画だけを調べる形です。遠い区画の物とは、はじめから比べません。',
    rows: [
      [{ id: 'spi-0', label: '場所で分ける', detail: 'いる区画の一覧に入れる', tone: 'value' }],
      [{ id: 'spi-1', label: '近くの区画だけ', detail: '調べる区画を先に決める', tone: 'accent' }],
      [{ id: 'spi-2', label: 'その中で比べる', detail: '距離を比べるのは少しだけ', tone: 'success' }],
    ],
    edges: [['spi-0', 'spi-1'], ['spi-1', 'spi-2']],
  },
  edgeMiss: {
    summary: 'edge.cs は、子どものいる区画 1 つだけを調べます。子ども (2, 3) は区画 (0, 0) の下の端にいて、2 マス以内の (3, 4) は隣の区画 (0, 1) にいます。そのため (3, 4) を見落としました。',
    rows: [
      [{ id: 'sem-0', label: '子ども (2, 3)', detail: '区画 (0, 0)\n下の端', tone: 'accent' }],
      [
        { id: 'sem-1', label: '(2, 2) (0, 3)', detail: '同じ区画\n見つけた', tone: 'success' },
        { id: 'sem-2', label: '(3, 4)', detail: '隣の区画 (0, 1)\n見落とした', tone: 'danger' },
      ],
    ],
    edges: [['sem-0', 'sem-1'], ['sem-0', 'sem-2']],
  },
  edgeRule: {
    summary: '近いかどうかは区画の境目と関係なく決まるので、自分の区画だけでは足りません。探す範囲(子どもの周りの四角)に少しでも重なる区画を、全部調べます。',
    rows: [
      [{ id: 'ser-0', label: '探す範囲', detail: '子どもの周り 2 マス', tone: 'accent' }],
      [{ id: 'ser-1', label: '重なる区画を全部', detail: '隣の区画も調べる', tone: 'success' }],
    ],
    edges: [['ser-0', 'ser-1']],
  },
  sizeTable: {
    summary: 'size.cs の結果です。区画を小さくすると、調べる区画は増え、比べるハトは減ります。区画を大きくすると、調べる区画は減り、比べるハトは増えます。大きさ 16 は公園全体が 1 区画で、all.cs と同じ 160 羽です。どの大きさでも、見つけたハトは 13 羽です。',
    rows: [
      [
        { id: 'sst-0', label: '大きさ 2', detail: '区画 36・比べた 25', tone: 'neutral' },
        { id: 'sst-1', label: '大きさ 4', detail: '区画 16・比べた 41', tone: 'value' },
      ],
      [
        { id: 'sst-2', label: '大きさ 8', detail: '区画 8・比べた 81', tone: 'neutral' },
        { id: 'sst-3', label: '大きさ 16', detail: '区画 4・比べた 160', tone: 'warning' },
      ],
    ],
  },
  sizeChoose: {
    summary: '区画の大きさを選ぶ目安です。探す範囲と同じくらいか、少し大きいくらいにすると、調べる区画も比べる物も多くなりすぎません。区画を調べるのにも手間がかかるので、小さすぎるのもよくありません。',
    rows: [
      [
        { id: 'ssc-0', label: '小さすぎる', detail: '調べる区画が多い\n空の区画も見る', tone: 'warning' },
        { id: 'ssc-1', label: '大きすぎる', detail: '比べる物が多い\n全部と比べるのに近づく', tone: 'warning' },
      ],
      [{ id: 'ssc-2', label: '探す範囲くらい', detail: '調べた数を数えて決める', tone: 'success' }],
    ],
  },
  moveStale: {
    summary: 'move.cs の前半です。ハトは (15, 1) から 3 マスずつ左へ歩きますが、入っている一覧は区画 (3, 0) のままです。4 フレーム目に (3, 1) で子ども (4, 2) のすぐ近くにいるのに、子どもの周りの区画にはいないことになっていて、見つかりません。',
    rows: [
      [{ id: 'sms-0', label: 'ハト (3, 1)', detail: 'いる区画 (0, 0)', tone: 'accent' }],
      [{ id: 'sms-1', label: '入っている一覧', detail: '区画 (3, 0) のまま', tone: 'danger' }],
      [{ id: 'sms-2', label: '近いハト なし', detail: '本当は (3, 1) が近い', tone: 'danger' }],
    ],
    edges: [['sms-0', 'sms-1'], ['sms-1', 'sms-2']],
  },
  moveFix: {
    summary: 'move.cs の後半です。歩いたら、前の区画と今の区画を比べ、違えば前の一覧から取り除いて今の一覧に入れます(Move)。区画が変わらない歩き方なら、一覧はそのままです。',
    rows: [
      [{ id: 'smf-0', label: 'grid.Move(pigeon, newX, newY)', detail: '歩く', code: true, tone: 'accent' }],
      [
        { id: 'smf-1', label: '区画が同じ', detail: '位置だけ変える', tone: 'neutral' },
        { id: 'smf-2', label: '区画が変わる', detail: '前の一覧から除く\n今の一覧に入れる', tone: 'success' },
      ],
      [{ id: 'smf-3', label: '4: 近いハト (3, 1)', detail: '見つかった', code: true, tone: 'success' }],
    ],
    edges: [['smf-0', 'smf-1'], ['smf-0', 'smf-2'], ['smf-2', 'smf-3']],
  },
  otherWays: {
    summary: '区画の分け方は、同じ大きさの格子のほかにもあります。物が多い所だけを細かく分ける四分木(しぶんぎ)や、物の並びに合わせて線を引いていく k-d 木などです。この回では名前だけを紹介します。',
    rows: [
      [
        { id: 'sow-0', label: '格子', detail: '同じ大きさの区画\nこの回の形', tone: 'value' },
        { id: 'sow-1', label: '四分木', detail: '多い所だけ 4 つに\n分け続ける', tone: 'neutral' },
        { id: 'sow-2', label: 'k-d 木', detail: '物の並びに合わせて\n2 つに分け続ける', tone: 'neutral' },
      ],
    ],
  },
  whenNot: {
    summary: '空間分割を使わないほうがよい場面です。物が少ないとき、物がほとんど 1 か所に集まっているとき、物がとても速く動いて毎フレーム区画が変わるときです。',
    rows: [
      [
        { id: 'swn-0', label: '物が少ない', detail: '全部と比べても少ない', tone: 'neutral' },
        { id: 'swn-1', label: '1 か所に集まる', detail: '1 つの区画に全部入る', tone: 'neutral' },
      ],
      [{ id: 'swn-2', label: '毎フレーム区画が変わる', detail: '一覧を移す手間が増える', tone: 'warning' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。Add は、ハトの区画の番号 (x / 4, y / 4) を求め、その区画の一覧がまだなければ作ってから、ハトを入れます。8 × 8 マスの広場が、4 つの区画に分かれます。',
    rows: [
      [{ id: 'se1-0', label: '(int, int) key = (CellOf(pigeon.X), CellOf(pigeon.Y))', detail: '区画の番号', code: true, tone: 'accent' }],
      [{ id: 'se1-1', label: 'if (!cells.ContainsKey(key)) cells[key] = new List<Pigeon>();', detail: 'なければ作る', code: true, tone: 'neutral' }],
      [{ id: 'se1-2', label: '区画 (1, 1): (4, 5) (6, 5) (7, 7)', detail: '右下の区画', code: true, tone: 'success' }],
    ],
    edges: [['se1-0', 'se1-1'], ['se1-1', 'se1-2']],
  },
  ex2: {
    summary: '演習 2 の答えです。調べる区画の範囲を、子どもの周りの四角から求めます。四角が広場からはみ出す所は Math.Max(0, …) と Math.Min(7, …) で収めます。子ども (4, 3) は四角が 4 つの区画に重なり、(1, 1) と (6, 6) は 1 つです。',
    rows: [
      [{ id: 'se2-0', label: 'CellOf(Math.Max(0, x - radius))', detail: '左の区画', code: true, tone: 'accent' }],
      [{ id: 'se2-1', label: 'CellOf(Math.Min(7, x + radius))', detail: '右の区画', code: true, tone: 'accent' }],
      [{ id: 'se2-2', label: '子ども (4, 3): 調べた区画 4', detail: '近いハト (5, 2) (4, 5)', code: true, tone: 'success' }],
    ],
    edges: [['se2-0', 'se2-1'], ['se2-1', 'se2-2']],
  },
  unityPhysics: {
    summary: 'Unity の物理も、ぶつかるかどうかを全部の組で細かく調べる前に、ぶつかりそうな組を大まかに絞り込んでいます。3D の物理では、その絞り込み方を Project Settings の Physics にある Broadphase Type で選べます。',
    rows: [
      [{ id: 'sup-0', label: 'たくさんの Collider', detail: '全部の組は多い', tone: 'neutral' }],
      [{ id: 'sup-1', label: '大まかに絞り込む', detail: 'Broadphase Type', tone: 'value' }],
      [{ id: 'sup-2', label: '細かく調べる', detail: '絞り込んだ組だけ', tone: 'success' }],
    ],
    edges: [['sup-0', 'sup-1'], ['sup-1', 'sup-2']],
  },
  unityGrid: {
    summary: 'この回の Unity の場面です。公園のハト 40 羽を、4 × 4 マスの区画の辞書に入れておきます。子どもは矢印キーで 1 マスずつ動き、動くたびに周りの区画だけを調べて、2 マス以内のハトの色を変えます。',
    rows: [
      [{ id: 'sug-0', label: '矢印キー', detail: '子どもが 1 マス動く', tone: 'accent' }],
      [{ id: 'sug-1', label: 'FindNear', detail: '周りの区画だけ調べる', code: true, tone: 'value' }],
      [{ id: 'sug-2', label: '近いハトの色', detail: 'sharedMaterial を付け替える', code: false, tone: 'neutral' }],
    ],
    edges: [['sug-0', 'sug-1'], ['sug-1', 'sug-2']],
  },
  unityScene: {
    summary: 'GamePatterns17Scene が作る物です。カメラ、地面、ハト 40 羽、子どもを作ります。ハトの並びは all.cs と同じ公園です。比べた数 Compared を数えるので、全部と比べたときの 40 より少ないことを確かめられます。',
    rows: [
      [{ id: 'sun-0', label: 'GamePatterns17Scene', detail: 'Awake で場面と区画を作る', code: true, tone: 'reference' }],
      [
        { id: 'sun-1', label: 'ハト 40 羽', detail: '区画の一覧に入れる', tone: 'value' },
        { id: 'sun-2', label: '子ども', detail: '(2, 3) から始まる', tone: 'accent' },
      ],
    ],
    edges: [['sun-0', 'sun-1'], ['sun-0', 'sun-2']],
  },
} satisfies Diagrams;
