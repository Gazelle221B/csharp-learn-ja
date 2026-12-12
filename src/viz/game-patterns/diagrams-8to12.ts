// ゲームプログラミングのパターン 第8〜12回のページに置く、動かない図(ConceptDiagram)のデータです。
// 数はページの C# の例(code/game-patterns)の出力と同じものだけを使います。
import type { ConceptDiagram } from '../reference/concept-diagram';

type Diagrams = Record<string, ConceptDiagram>;

// ---- 第8回 コンポーネント -------------------------------------------------------------------------------

export const componentDiagrams = {
  ranchIntro: {
    summary: '牧場の文字の読み方です。8 マスを左から並べ、左から 1 番目と 8 番目(位置 0 と 7)が柵 # です。D は犬、S はヒツジで、歩けるのは位置 1〜6 です。',
    rows: [
      [{ id: 'cri-0', label: '#D...S.#', detail: '8 マスの牧場', code: true, tone: 'value' }],
      [
        { id: 'cri-1', label: '# の柵', detail: '位置 0 と 7\n越えられない', tone: 'warning' },
        { id: 'cri-2', label: 'D と S', detail: '犬とヒツジ\n位置 1〜6 を歩く', tone: 'accent' },
      ],
      [{ id: 'cri-3', label: 'キー a・d・.', detail: '犬を左へ・右へ・止める\n1 フレームに 1 文字', tone: 'reference' }],
    ],
    edges: [['cri-0', 'cri-1'], ['cri-0', 'cri-2']],
  },
  bigClass: {
    summary: 'big.cs の犬のクラス Dog は、キーを読む・歩く・柵で止まる・描く・鳴くの全部を、1 つの Update の中に持っています。',
    rows: [
      [{ id: 'cbc-0', label: 'class Dog', detail: 'Update(key, field)', code: true, tone: 'value' }],
      [
        { id: 'cbc-1', label: 'キーを読む', detail: 'a → 左、d → 右', tone: 'neutral' },
        { id: 'cbc-2', label: '歩く・柵で止まる', detail: '位置 1〜6 だけ', tone: 'neutral' },
      ],
      [
        { id: 'cbc-3', label: '描く', detail: "field[Position] = 'D'", code: true, tone: 'neutral' },
        { id: 'cbc-4', label: '鳴く', detail: '柵に当たったら ワン', tone: 'neutral' },
      ],
    ],
    edges: [['cbc-0', 'cbc-1'], ['cbc-0', 'cbc-2'], ['cbc-0', 'cbc-3'], ['cbc-0', 'cbc-4']],
  },
  copyDrift: {
    summary: 'ヒツジのクラスは、柵の判定を足す前の犬を写して作りました。犬にだけ柵の判定を足したので、3 フレーム目にヒツジだけが柵(位置 7)の上に乗ります。',
    rows: [
      [
        { id: 'ccd-0', label: 'Dog の歩き方', detail: '後から柵の判定を足した', tone: 'success' },
        { id: 'ccd-1', label: 'Sheep の歩き方', detail: '写したときのまま\n柵の判定がない', tone: 'danger' },
      ],
      [{ id: 'ccd-2', label: '3 フレーム目', detail: '#D.....S', code: true, tone: 'warning' }],
    ],
    edges: [['ccd-1', 'ccd-2']],
  },
  thingShape: {
    summary: 'parts.cs の物 Thing は、名前・位置などのみんなで使う値と、部品の一覧だけを持ちます。Update は、一覧の部品の Update を上から順に呼ぶだけです。',
    rows: [
      [{ id: 'cts-0', label: 'class Thing', detail: 'Name・Position\nStep・Blocked', code: true, tone: 'value' }],
      [{ id: 'cts-1', label: '部品の一覧', detail: 'List<IPart> parts', code: true, tone: 'reference' }],
      [{ id: 'cts-2', label: 'part.Update(this, ranch)', detail: '上から順に呼ぶ', code: true, tone: 'accent' }],
    ],
    edges: [['cts-0', 'cts-1'], ['cts-1', 'cts-2']],
  },
  partInterface: {
    summary: '部品は、インターフェース IPart を守るクラスです。Update(owner, ranch) で、持ち主と今のフレームの牧場を受け取ります。',
    rows: [
      [{ id: 'cpi-0', label: 'interface IPart', detail: 'void Update(Thing owner, Ranch ranch)', code: true, tone: 'reference' }],
      [
        { id: 'cpi-1', label: 'KeyInput', detail: 'キーで向きを決める', tone: 'neutral' },
        { id: 'cpi-2', label: 'Wander', detail: '自分で向きを決める', tone: 'neutral' },
        { id: 'cpi-3', label: 'Walk', detail: '向きの通りに歩く', tone: 'neutral' },
      ],
      [
        { id: 'cpi-4', label: 'Look', detail: '自分の文字を描く', tone: 'neutral' },
        { id: 'cpi-5', label: 'Chime', detail: '決まったフレームに鳴る', tone: 'neutral' },
      ],
    ],
    edges: [['cpi-0', 'cpi-1'], ['cpi-0', 'cpi-2'], ['cpi-0', 'cpi-3'], ['cpi-0', 'cpi-4'], ['cpi-0', 'cpi-5']],
  },
  partsTable: {
    summary: '同じ Thing に、違う部品を持たせて作った 4 種類の物です。犬とヒツジは、歩く部品 Walk を分け合っています。',
    rows: [
      [
        { id: 'cpt-0', label: '犬', detail: 'KeyInput・Walk・Look', tone: 'accent' },
        { id: 'cpt-1', label: 'ヒツジ', detail: 'Wander・Walk・Look', tone: 'accent' },
      ],
      [
        { id: 'cpt-2', label: '柵', detail: 'Look だけ', tone: 'neutral' },
        { id: 'cpt-3', label: '風鈴', detail: 'Chime だけ\n画面に出ない', tone: 'neutral' },
      ],
    ],
    edges: [],
  },
  oneFence: {
    summary: '柵の判定は Walk の中の 1 か所だけです。犬もヒツジも同じ Walk を使うので、犬にだけ判定を足し忘れる、ということが起きません。',
    rows: [
      [{ id: 'cof-0', label: 'Walk', detail: 'next < 1 || next > 6\nなら Blocked', code: true, tone: 'success' }],
      [
        { id: 'cof-1', label: '犬の Walk', detail: '柵の手前で止まる', tone: 'success' },
        { id: 'cof-2', label: 'ヒツジの Walk', detail: '柵の手前で止まる', tone: 'success' },
      ],
    ],
    edges: [['cof-0', 'cof-1'], ['cof-0', 'cof-2']],
  },
  partsResult: {
    summary: 'parts.cs の 5 フレームです。ヒツジは 2 フレーム目に位置 6 まで来て、3 フレーム目は柵の手前で止まり、4 フレーム目から左へ戻ります。3 フレーム目に風鈴が鳴ります。',
    rows: [
      [
        { id: 'cpr-0', label: '2 フレーム目', detail: '#D....S#', code: true, tone: 'neutral' },
        { id: 'cpr-1', label: '3 フレーム目', detail: '#D....S#\n風鈴「チリン」', code: true, tone: 'warning' },
      ],
      [
        { id: 'cpr-2', label: '4 フレーム目', detail: '#D...S.#', code: true, tone: 'success' },
        { id: 'cpr-3', label: '5 フレーム目', detail: '#D..S..#', code: true, tone: 'success' },
      ],
    ],
    edges: [['cpr-0', 'cpr-1'], ['cpr-1', 'cpr-2'], ['cpr-2', 'cpr-3']],
  },
  inheritTree: {
    summary: '継承で分けようとすると、「キーで歩く物」「自分で歩く物」「描く物」「鳴る物」を 1 本の木に並べることになります。犬は「キーで歩いて描く」、風鈴は「鳴るが描かない」で、どの親に入れても合いません。',
    rows: [
      [{ id: 'cit-0', label: '親のクラス', detail: 'どれを上に置く?', tone: 'neutral' }],
      [
        { id: 'cit-1', label: '歩く物', detail: '描く物でもある?', tone: 'warning' },
        { id: 'cit-2', label: '描く物', detail: '歩かない柵もある', tone: 'warning' },
      ],
      [{ id: 'cit-3', label: '風鈴', detail: '鳴るが描かない\nどこにも入らない', tone: 'danger' }],
    ],
    edges: [['cit-0', 'cit-1'], ['cit-0', 'cit-2'], ['cit-1', 'cit-3'], ['cit-2', 'cit-3']],
  },
  composeVsInherit: {
    summary: '継承は「○○は△△の一種」を 1 本の木で表します。部品の組み合わせは「○○は△△を持つ」を、物ごとに好きなだけ並べます。',
    rows: [
      [
        { id: 'cci-0', label: '継承', detail: 'ヒツジは 動物 の一種\n親は 1 つ', tone: 'reference' },
        { id: 'cci-1', label: '部品の組み合わせ', detail: 'ヒツジは 歩く部品 を持つ\nいくつでも', tone: 'accent' },
      ],
      [{ id: 'cci-2', label: 'この回の牧場', detail: '同じ部品を、違う物で使い回したい\n→ 組み合わせが合う', tone: 'success' }],
    ],
    edges: [['cci-0', 'cci-2'], ['cci-1', 'cci-2']],
  },
  sharedValue: {
    summary: '部品どうしのやり取り、1 つ目は持ち主の値です。Wander が Step を書き、Walk が Step を読んで歩き、Blocked を書きます。次のフレームで Wander が Blocked を読みます。',
    rows: [
      [{ id: 'csv-0', label: 'Wander', detail: 'owner.Step を書く', code: false, tone: 'value' }],
      [{ id: 'csv-1', label: '持ち主 Thing', detail: 'Step・Blocked', tone: 'reference' }],
      [{ id: 'csv-2', label: 'Walk', detail: 'Step を読む\nBlocked を書く', tone: 'accent' }],
    ],
    edges: [['csv-0', 'csv-1'], ['csv-1', 'csv-2']],
  },
  orderMatters: {
    summary: 'order.cs の比べです。部品は一覧の順に呼ばれるので、Look を先に置くと、歩く前の位置を描きます。どの位置を描くかは、並べた順で決まります。',
    rows: [
      [
        { id: 'com-0', label: 'Wander → Walk → Look', detail: '1 フレーム目 位置 4 を描く', tone: 'success' },
        { id: 'com-1', label: 'Look → Wander → Walk', detail: '1 フレーム目 位置 3 を描く\n位置は 4 なのに', tone: 'warning' },
      ],
      [{ id: 'com-2', label: '持ち主の値でやり取りするとき', detail: '書く部品を、読む部品より先に並べる', tone: 'reference' }],
    ],
    edges: [['com-0', 'com-2'], ['com-1', 'com-2']],
  },
  directReference: {
    summary: '2 つ目は、部品が別の部品を直接持つ形です。鳴く部品が歩く部品を持っていれば、「ぶつかったか」を直接聞けます。そのかわり、鳴く部品は歩く部品がないと動きません。',
    rows: [
      [
        { id: 'cdr-0', label: '鳴く部品', detail: '歩く部品を持つ', tone: 'value' },
        { id: 'cdr-1', label: '歩く部品', detail: 'Blocked を答える', tone: 'accent' },
      ],
      [{ id: 'cdr-2', label: '弱いところ', detail: '歩く部品がない物には\n付けられない', tone: 'warning' }],
    ],
    edges: [['cdr-0', 'cdr-1'], ['cdr-0', 'cdr-2']],
  },
  messageFlow: {
    summary: '3 つ目は知らせです。message.cs の 3 フレーム目、ヒツジの Walk が「ぶつかった」を送ると、Wander が向きを変えて「向きを変えた」を送り、それを聞いた Voice が メェ と鳴きます。',
    rows: [
      [{ id: 'cmf-0', label: 'Walk', detail: 'Send("ぶつかった")', code: true, tone: 'value' }],
      [{ id: 'cmf-1', label: 'Wander', detail: '向きを変える\nSend("向きを変えた")', tone: 'accent' }],
      [{ id: 'cmf-2', label: 'Voice', detail: 'ヒツジ「メェ」', tone: 'success' }],
    ],
    edges: [['cmf-0', 'cmf-1'], ['cmf-1', 'cmf-2']],
  },
  sendShape: {
    summary: '持ち主の Send は、自分の部品全員の Receive を順に呼びます。知らせる部品は、誰が聞いているかを知りません。第6回の観察者と同じ考え方です。',
    rows: [
      [{ id: 'css-0', label: 'owner.Send(message, ranch)', detail: '持ち主に頼む', code: true, tone: 'value' }],
      [{ id: 'css-1', label: 'foreach (IPart part in parts)', detail: 'part.Receive(this, message, ranch)', code: true, tone: 'reference' }],
      [{ id: 'css-2', label: '関係ない知らせ', detail: 'Receive の中で何もしない', tone: 'neutral' }],
    ],
    edges: [['css-0', 'css-1'], ['css-1', 'css-2']],
  },
  talkCompare: {
    summary: '3 つのやり取りの比べです。持ち主の値は簡単ですが、並べる順に気を付けます。直接持つと速く確かですが、相手がいないと動きません。知らせは相手を知らずに済みますが、何が起きるかを追いかけにくくなります。',
    rows: [
      [
        { id: 'ctc-0', label: '持ち主の値', detail: '簡単\n順番に気を付ける', tone: 'reference' },
        { id: 'ctc-1', label: '直接持つ', detail: '確か\n相手が要る', tone: 'accent' },
      ],
      [{ id: 'ctc-2', label: '知らせ', detail: '相手を知らない\n追いかけにくい', tone: 'value' }],
    ],
    edges: [],
  },
  whenNot: {
    summary: 'コンポーネントを使わないほうがよい場面です。物が 1 種類しかない、部品に分けても使い回す相手がいない、部品どうしのやり取りが多すぎて追いかけられない、などです。',
    rows: [
      [
        { id: 'cwn-0', label: '物が 1 種類', detail: '1 つのクラスで足りる', tone: 'neutral' },
        { id: 'cwn-1', label: '使い回さない', detail: '分けても得がない', tone: 'neutral' },
      ],
      [{ id: 'cwn-2', label: 'やり取りが多すぎる', detail: '部品をまたいで追いかけることになる', tone: 'warning' }],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習 1 の答えの形です。子ヒツジは、ヒツジと同じ Wander・Walk・Look を持ち、Look の文字だけを l にします。新しいクラスは要りません。',
    rows: [
      [{ id: 'ce1-0', label: '子ヒツジ', detail: 'new Thing("子ヒツジ", 1,\nWander, Walk, Look(\'l\'))', code: true, tone: 'accent' }],
      [{ id: 'ce1-1', label: '3 フレーム目', detail: '#...lS.#', code: true, tone: 'success' }],
    ],
    edges: [['ce1-0', 'ce1-1']],
  },
  ex2: {
    summary: '演習 2 の答えの形です。Blink は、1・3 フレーム目(奇数のフレーム)だけ自分の文字を描きます。ほかの部品は変えません。',
    rows: [
      [{ id: 'ce2-0', label: 'Blink', detail: 'ranch.Frame % 2 == 1 のときだけ描く', code: true, tone: 'accent' }],
      [
        { id: 'ce2-1', label: '1 フレーム目', detail: '#....*.#', code: true, tone: 'success' },
        { id: 'ce2-2', label: '2 フレーム目', detail: '#......#', code: true, tone: 'neutral' },
      ],
    ],
    edges: [['ce2-0', 'ce2-1'], ['ce2-0', 'ce2-2']],
  },
  unityMap: {
    summary: 'Unity のゲームオブジェクトは、この回の Thing と同じく、部品(コンポーネント)を持つ入れ物です。MonoBehaviour が部品、Transform が「みんなで使う値」の位置です。',
    rows: [
      [
        { id: 'cum-0', label: 'Thing', detail: 'この回の C#', tone: 'neutral' },
        { id: 'cum-1', label: 'GameObject', detail: 'Unity', tone: 'value' },
      ],
      [
        { id: 'cum-2', label: 'IPart の部品', detail: 'KeyInput・Walk', tone: 'neutral' },
        { id: 'cum-3', label: 'MonoBehaviour', detail: 'KeyWalker・Walker', tone: 'value' },
      ],
      [
        { id: 'cum-4', label: 'Position', detail: '持ち主の値', tone: 'neutral' },
        { id: 'cum-5', label: 'Transform', detail: 'どの部品も読める', tone: 'value' },
      ],
    ],
    edges: [['cum-0', 'cum-1'], ['cum-2', 'cum-3'], ['cum-4', 'cum-5']],
  },
  unityRequire: {
    summary: 'GetComponent<Walker>() は、同じゲームオブジェクトの Walker を探します。[RequireComponent(typeof(Walker))] を付けた部品を足すと、Walker がなければ Unity が一緒に付けます。',
    rows: [
      [{ id: 'cur-0', label: 'AddComponent<Pacer>()', detail: 'Pacer を足す', code: true, tone: 'value' }],
      [{ id: 'cur-1', label: '[RequireComponent]', detail: 'Walker も付く', tone: 'reference' }],
      [{ id: 'cur-2', label: 'GetComponent<Walker>()', detail: 'Awake で見つけて持つ', code: true, tone: 'accent' }],
    ],
    edges: [['cur-0', 'cur-1'], ['cur-1', 'cur-2']],
  },
  unityOrder: {
    summary: '向きを決める部品が先に Step を書けるよう、Walker に [DefaultExecutionOrder(100)] を付けて、Update を後に回しました。order.cs で並べる順を決めたのと同じ仕事です。',
    rows: [
      [
        { id: 'cuo-0', label: 'KeyWalker・Pacer', detail: 'Step を書く\n順番 0', tone: 'value' },
        { id: 'cuo-1', label: 'Walker', detail: 'Step を読んで歩く\n順番 100', tone: 'accent' },
      ],
    ],
    edges: [['cuo-0', 'cuo-1']],
  },
  unityScene: {
    summary: '場面の 3 匹です。犬・ヒツジ・子ヒツジは、どれも Walker を持ち、向きを決める部品と鳴く部品の組み合わせだけが違います。',
    rows: [
      [
        { id: 'cus-0', label: '犬', detail: 'KeyWalker + Walker', tone: 'accent' },
        { id: 'cus-1', label: 'ヒツジ', detail: 'Pacer + Walker + Bleat', tone: 'accent' },
      ],
      [{ id: 'cus-2', label: '子ヒツジ', detail: 'Pacer + Walker\n鳴かない', tone: 'neutral' }],
    ],
    edges: [],
  },
} satisfies Diagrams;

// ---- 第9回 型オブジェクト -------------------------------------------------------------------------------

export const typeObjectDiagrams = {
  blockIntro: {
    summary: 'ブロックの並びの読み方です。残っているブロックは「記号 + あと何回で壊れるか」、壊れたブロックは .. で描きます。ボールは毎フレーム、残っているいちばん左のブロックに当たります。',
    rows: [
      [{ id: 'tbi-0', label: '.. ~2 @3 #1', detail: '左から 4 つのブロック', code: true, tone: 'value' }],
      [
        { id: 'tbi-1', label: '..', detail: '壊れた', tone: 'neutral' },
        { id: 'tbi-2', label: '~2', detail: '氷・あと 2 回', tone: 'accent' },
        { id: 'tbi-3', label: '@3', detail: 'かたい・あと 3 回', tone: 'accent' },
      ],
      [{ id: 'tbi-4', label: 'ボール', detail: 'いちばん左の残りに当たる\n壊れたら種類の点を足す', tone: 'reference' }],
    ],
    edges: [['tbi-0', 'tbi-1'], ['tbi-0', 'tbi-2'], ['tbi-0', 'tbi-3']],
  },
  subclassTree: {
    summary: 'subclass.cs では、種類ごとにサブクラスを作りました。硬さと点は、それぞれのクラスのコンストラクターに書いてあります。',
    rows: [
      [{ id: 'tst-0', label: 'abstract class Block', detail: 'Name・Mark・Hits・Points', code: true, tone: 'reference' }],
      [
        { id: 'tst-1', label: 'NormalBlock', detail: '# 硬さ 1 点 10', tone: 'neutral' },
        { id: 'tst-2', label: 'HardBlock', detail: '@ 硬さ 3 点 30', tone: 'neutral' },
        { id: 'tst-3', label: 'IceBlock', detail: '~ 硬さ 2 点 15', tone: 'warning' },
      ],
    ],
    edges: [['tst-0', 'tst-1'], ['tst-0', 'tst-2'], ['tst-0', 'tst-3']],
  },
  twoPlaces: {
    summary: '種類を 1 つ足すには、サブクラスを書き、Make の switch にも足す、の 2 か所を書き換えます。switch に足し忘れたので、~ は作れませんでした。',
    rows: [
      [
        { id: 'ttp-0', label: 'class IceBlock', detail: '書いた', tone: 'success' },
        { id: 'ttp-1', label: 'Make の switch', detail: "'~' を足し忘れた", tone: 'danger' },
      ],
      [{ id: 'ttp-2', label: '並び #~@', detail: '作れない: ~ は知らない記号です', tone: 'warning' }],
    ],
    edges: [['ttp-1', 'ttp-2']],
  },
  kindObject: {
    summary: 'type-object.cs では、種類を 1 つのクラス BlockKind のオブジェクトにしました。ふつう・かたい・氷は、クラスではなく、値の違う 3 つのオブジェクトです。',
    rows: [
      [{ id: 'tko-0', label: 'class BlockKind', detail: 'Name・Mark\nHardness・Points', code: true, tone: 'value' }],
      [
        { id: 'tko-1', label: 'ふつう', detail: '# 1 10', code: true, tone: 'neutral' },
        { id: 'tko-2', label: 'かたい', detail: '@ 3 30', code: true, tone: 'neutral' },
        { id: 'tko-3', label: '氷', detail: '~ 2 15', code: true, tone: 'neutral' },
      ],
    ],
    edges: [['tko-0', 'tko-1'], ['tko-0', 'tko-2'], ['tko-0', 'tko-3']],
  },
  pointing: {
    summary: 'ブロック Block は、種類を指す Kind と、あと何回で壊れるか Hits だけを持ちます。並び #~@# の左から 1 番目と 4 番目は、同じ「ふつう」を指しています。',
    rows: [
      [
        { id: 'tpo-0', label: '左から 1 番目', detail: 'Kind → ふつう\nHits 1', tone: 'accent' },
        { id: 'tpo-1', label: '左から 4 番目', detail: 'Kind → ふつう\nHits 1', tone: 'accent' },
      ],
      [{ id: 'tpo-2', label: '種類「ふつう」', detail: '1 つだけ\nblocks[0].Kind == blocks[3].Kind は True', tone: 'value' }],
    ],
    edges: [['tpo-0', 'tpo-2'], ['tpo-1', 'tpo-2']],
  },
  ownVsShared: {
    summary: 'ブロックごとに違う値(あと何回)は Block が持ち、種類で決まる値(硬さ・点・記号)は BlockKind が持ちます。',
    rows: [
      [
        { id: 'tos-0', label: 'Block が持つ', detail: 'Hits\n当たるたびに減る', tone: 'accent' },
        { id: 'tos-1', label: 'BlockKind が持つ', detail: 'Hardness・Points・Mark\n種類で同じ', tone: 'value' },
      ],
      [{ id: 'tos-2', label: '作るとき', detail: 'Hits = kind.Hardness', code: true, tone: 'reference' }],
    ],
    edges: [['tos-1', 'tos-2'], ['tos-2', 'tos-0']],
  },
  addOneLine: {
    summary: '種類を足すのは、辞書 kinds に 1 行足すだけになりました。新しいクラスも、switch の書き換えも要りません。',
    rows: [
      [{ id: 'tal-0', label: "kinds['~'] = new BlockKind(...)", detail: '1 行足す', code: true, tone: 'success' }],
      [{ id: 'tal-1', label: '並び #~@#', detail: '記号で辞書を引いて作る', tone: 'success' }],
    ],
    edges: [['tal-0', 'tal-1']],
  },
  dataFlow: {
    summary: 'data.cs では、種類を文字のデータから読みます。1 行が 1 種類で、名前,記号,硬さ,点 を Split で分けて BlockKind を作ります。',
    rows: [
      [{ id: 'tdf-0', label: '文字のデータ', detail: 'かたい,@,3,30', code: true, tone: 'reference' }],
      [{ id: 'tdf-1', label: 'Split(\',\')', detail: '4 つに分ける\nint.Parse で数に', code: true, tone: 'neutral' }],
      [{ id: 'tdf-2', label: 'new BlockKind(...)', detail: 'かたい @ 硬さ 3 点 30', tone: 'value' }],
    ],
    edges: [['tdf-0', 'tdf-1'], ['tdf-1', 'tdf-2']],
  },
  tune: {
    summary: 'かたい の硬さを 3 から 2 に変えた文字を読むと、並び @~# を全部崩すのが 6 フレームから 5 フレームになりました。点は 55 のままです。コードは変えていません。',
    rows: [
      [
        { id: 'ttu-0', label: 'かたい,@,3,30', detail: '6 フレーム、点 55', code: true, tone: 'neutral' },
        { id: 'ttu-1', label: 'かたい,@,2,30', detail: '5 フレーム、点 55', code: true, tone: 'success' },
      ],
      [{ id: 'ttu-2', label: '変えたのは文字だけ', detail: 'ゲームを作る人が、数を試しながら決められる', tone: 'reference' }],
    ],
    edges: [['ttu-0', 'ttu-1'], ['ttu-1', 'ttu-2']],
  },
  parentLookup: {
    summary: 'parent.cs では、種類に親を持たせました。金 は硬さが空いているので、Hardness は親 かたい の Hardness を読みます。点 100 は自分で持っています。',
    rows: [
      [{ id: 'tpl-0', label: '金,$,,100,かたい', detail: '硬さが空いている', code: true, tone: 'reference' }],
      [{ id: 'tpl-1', label: 'Hardness', detail: 'hardness ?? Parent!.Hardness', code: true, tone: 'accent' }],
      [{ id: 'tpl-2', label: '親 かたい', detail: '硬さ 3', tone: 'value' }],
    ],
    edges: [['tpl-0', 'tpl-1'], ['tpl-1', 'tpl-2']],
  },
  changeParent: {
    summary: 'かたい の硬さだけを 4 に変えると、硬さを受け継いだ 金 と 銀 も 4 になります。1 か所を変えるだけで、似た種類をまとめて調整できます。',
    rows: [
      [{ id: 'tcp-0', label: 'かたい', detail: '硬さ 3 → 4', tone: 'value' }],
      [
        { id: 'tcp-1', label: '金', detail: '硬さ 4 点 100', tone: 'success' },
        { id: 'tcp-2', label: '銀', detail: '硬さ 4 点 50', tone: 'success' },
      ],
    ],
    edges: [['tcp-0', 'tcp-1'], ['tcp-0', 'tcp-2']],
  },
  dataCodeLine: {
    summary: 'behavior.cs では、数はデータに、動きはコードに置きます。データには動きの名前だけを書き、コードの辞書 effects から名前で選んで呼びます。',
    rows: [
      [
        { id: 'tdc-0', label: 'データ', detail: '爆弾,*,1,5,爆発', code: true, tone: 'reference' },
        { id: 'tdc-1', label: 'コード', detail: 'effects["爆発"]\n両隣も壊す', code: true, tone: 'value' },
      ],
      [{ id: 'tdc-2', label: '2 フレーム目', detail: '.. .. .. #1  点 45', code: true, tone: 'success' }],
    ],
    edges: [['tdc-0', 'tdc-1'], ['tdc-1', 'tdc-2']],
  },
  unknownName: {
    summary: 'データに書けるのは、コードに用意した動きの名前だけです。回転 の「回る」はコードにないので、読むときにはじきました。新しい動きを足すには、コードを書きます。',
    rows: [
      [{ id: 'tun-0', label: '回転,&,1,5,回る', detail: 'データ', code: true, tone: 'reference' }],
      [{ id: 'tun-1', label: 'effects.ContainsKey("回る")', detail: 'false', code: true, tone: 'danger' }],
      [{ id: 'tun-2', label: '読めない種類', detail: '並びには使わない', tone: 'warning' }],
    ],
    edges: [['tun-0', 'tun-1'], ['tun-1', 'tun-2']],
  },
  whenNot: {
    summary: '型オブジェクトを使わないほうがよい場面です。種類が少なく増えない、種類ごとに動きがまるで違う、などです。動きの違いが大きいなら、サブクラスのほうが素直です。',
    rows: [
      [
        { id: 'twn-0', label: '種類が少なく増えない', detail: 'サブクラスで足りる', tone: 'neutral' },
        { id: 'twn-1', label: '動きがまるで違う', detail: 'データに書けない', tone: 'warning' },
      ],
      [{ id: 'twn-2', label: '型の確かめが弱くなる', detail: '種類の値はコンパイラーが見ない\n読むときに確かめる', tone: 'reference' }],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習 1 の答えの形です。文字のデータに 木,=,2,20 の 1 行を足すだけで、並び =#= を全部崩すのに 5 フレーム、点 50 になります。',
    rows: [
      [{ id: 'te1-0', label: '木,=,2,20', detail: '1 行足す', code: true, tone: 'accent' }],
      [{ id: 'te1-1', label: '並び =#=', detail: '5 フレーム、点 50', tone: 'success' }],
    ],
    edges: [['te1-0', 'te1-1']],
  },
  ex2: {
    summary: '演習 2 の答えの形です。Points も Hardness と同じく、自分の値がなければ親の値を読みます。銅 は点 30 を かたい から受け継ぎます。',
    rows: [
      [{ id: 'te2-0', label: 'Points', detail: 'points ?? Parent!.Points', code: true, tone: 'accent' }],
      [{ id: 'te2-1', label: '銅 & 硬さ 2', detail: '点 30(親 かたい)', tone: 'success' }],
    ],
    edges: [['te2-0', 'te2-1']],
  },
  unityAsset: {
    summary: 'Unity では、種類のオブジェクトを ScriptableObject にすると、プロジェクトの中に .asset のファイルとして置けます。Inspector で値を変えれば、その種類を指すブロック全部に効きます。',
    rows: [
      [{ id: 'tua-0', label: 'BlockKind : ScriptableObject', detail: 'displayName・color\nhardness・points', code: true, tone: 'value' }],
      [
        { id: 'tua-1', label: 'かたい.asset', detail: 'Inspector で値を変える', tone: 'reference' },
        { id: 'tua-2', label: 'Block', detail: 'Kind で .asset を指す', tone: 'accent' },
      ],
    ],
    edges: [['tua-0', 'tua-1'], ['tua-1', 'tua-2']],
  },
  unityCreate: {
    summary: '[CreateAssetMenu] を付けると、Project ウィンドウの右クリック(Assets/Create)のメニューに出て、.asset を作れます。コードから作るときは ScriptableObject.CreateInstance を使います。',
    rows: [
      [
        { id: 'tuc-0', label: '[CreateAssetMenu]', detail: 'メニューから .asset を作る', tone: 'reference' },
        { id: 'tuc-1', label: 'CreateInstance<BlockKind>()', detail: 'コードから作る\nこの回の場面', code: true, tone: 'accent' },
      ],
      [{ id: 'tuc-2', label: 'new BlockKind() は使わない', detail: 'ScriptableObject は Unity に作らせる', tone: 'warning' }],
    ],
    edges: [],
  },
  unityScene: {
    summary: '場面のブロック 4 つ(並び #~@#)です。種類ごとに材質も 1 つだけ作り、同じ種類のブロックで分け合います。Space で、いちばん左の残りに当てます。',
    rows: [
      [
        { id: 'tus-0', label: 'ふつう', detail: '灰色・左から 1 と 4 番目', tone: 'neutral' },
        { id: 'tus-1', label: '氷', detail: '水色・2 番目', tone: 'reference' },
        { id: 'tus-2', label: 'かたい', detail: '青・3 番目', tone: 'value' },
      ],
      [{ id: 'tus-3', label: 'Space', detail: 'HitLeftmost()\n残りが多いほど高く描く', code: false, tone: 'accent' }],
    ],
    edges: [['tus-0', 'tus-3'], ['tus-1', 'tus-3'], ['tus-2', 'tus-3']],
  },
} satisfies Diagrams;

// ---- 第10回 プロトタイプ --------------------------------------------------------------------------------

export const prototypeDiagrams = {
  parkIntro: {
    summary: '公園の文字の読み方です。10 マスを左から並べ、雪だるまのいるマスに段の数を描きます。.1..1.3.2. は、位置 1・4 に 1 段、位置 6 に 3 段、位置 8 に 2 段です。',
    rows: [
      [{ id: 'ppi-0', label: '.1..1.3.2.', detail: '10 マスの公園', code: true, tone: 'value' }],
      [
        { id: 'ppi-1', label: '.', detail: '何もない', tone: 'neutral' },
        { id: 'ppi-2', label: '1・2・3', detail: '雪だるまの段の数', tone: 'accent' },
      ],
      [{ id: 'ppi-3', label: '位置', detail: '左から 1 番目が位置 0\n右端が位置 9', tone: 'reference' }],
    ],
    edges: [['ppi-0', 'ppi-1'], ['ppi-0', 'ppi-2']],
  },
  assignShares: {
    summary: 'assign.cs では、クラスの雪だるまを = で別の変数に入れました。写しを作ったのではなく、2 つの変数が同じオブジェクトを指しています。',
    rows: [
      [
        { id: 'pas-0', label: '見本 sample', detail: '1 号 3 段', tone: 'value' },
        { id: 'pas-1', label: '写し copy = sample', detail: '同じ物を指す', code: false, tone: 'warning' },
      ],
      [{ id: 'pas-2', label: '1 つのオブジェクト', detail: '同じオブジェクトを指している: True', tone: 'danger' }],
    ],
    edges: [['pas-0', 'pas-2'], ['pas-1', 'pas-2']],
  },
  assignFix: {
    summary: '写すには、新しいオブジェクトを作って、見本の値を 1 つずつ移します。持つ値が増えるたびに、移す所も書き足すことになります。',
    rows: [
      [{ id: 'paf-0', label: '見本', detail: '名前・段の数', tone: 'value' }],
      [{ id: 'paf-1', label: 'new で作る', detail: '値を 1 つずつ移す', tone: 'accent' }],
      [{ id: 'paf-2', label: '別の雪だるま', detail: '変えても見本は変わらない', tone: 'success' }],
    ],
    edges: [['paf-0', 'paf-1'], ['paf-1', 'paf-2']],
  },
  shelf: {
    summary: 'prototype.cs では、棚(辞書 shelf)に見本を並べます。見本はレコード Snowman で、ちび は 1 段、のっぽ は 3 段です。',
    rows: [
      [{ id: 'psh-0', label: '棚 shelf', detail: 'Dictionary<string, Snowman>', code: true, tone: 'reference' }],
      [
        { id: 'psh-1', label: 'ちび', detail: '1 段', tone: 'value' },
        { id: 'psh-2', label: 'のっぽ', detail: '3 段', tone: 'value' },
      ],
    ],
    edges: [['psh-0', 'psh-1'], ['psh-0', 'psh-2']],
  },
  withStamp: {
    summary: '置くときは、見本を with で写し、違う所だけを書きます。shelf["ちび"] with { X = 8, Size = 2 } は、ちび を写して、位置と段の数だけを変えた新しい雪だるまです。',
    rows: [
      [{ id: 'pws-0', label: 'shelf["ちび"]', detail: '見本(1 段・位置 0)', code: true, tone: 'value' }],
      [{ id: 'pws-1', label: 'with { X = 8, Size = 2 }', detail: '違う所だけ書く', code: true, tone: 'accent' }],
      [{ id: 'pws-2', label: '新しい雪だるま', detail: 'ちび 位置 8 2 段\n見本はそのまま', tone: 'success' }],
    ],
    edges: [['pws-0', 'pws-1'], ['pws-1', 'pws-2']],
  },
  sampleSafe: {
    summary: '4 つ置いた後も、棚の ちび は位置 0・1 段のままです。with は見本を変えず、新しいレコードを作ります。',
    rows: [
      [
        { id: 'pss-0', label: '公園', detail: '.1..1.3.2.', code: true, tone: 'success' },
        { id: 'pss-1', label: '棚の ちび', detail: '位置 0 1 段', tone: 'value' },
      ],
    ],
    edges: [],
  },
  prototypeIdea: {
    summary: 'プロトタイプは、よくできた見本を用意しておき、写してから違う所だけ変えて、新しい物を作る形です。見本を選べば、何を作るかを変えられます。',
    rows: [
      [{ id: 'ppd-0', label: '見本を選ぶ', detail: 'ちび か のっぽ か', tone: 'reference' }],
      [{ id: 'ppd-1', label: '写す', detail: '値を全部受け継ぐ', tone: 'value' }],
      [{ id: 'ppd-2', label: '違う所を変える', detail: '位置・段の数', tone: 'accent' }],
    ],
    edges: [['ppd-0', 'ppd-1'], ['ppd-1', 'ppd-2']],
  },
  shallowList: {
    summary: 'shallow.cs では、見本に飾りのリスト Items を持たせました。with はリストの中身を写さず、リストを指す矢印だけを写すので、見本と写し 2 つが 1 本のリストを指します。',
    rows: [
      [
        { id: 'psl-0', label: '見本', detail: 'Items →', tone: 'neutral' },
        { id: 'psl-1', label: '左の写し', detail: 'Items →', tone: 'neutral' },
        { id: 'psl-2', label: '右の写し', detail: 'Items →', tone: 'neutral' },
      ],
      [{ id: 'psl-3', label: '1 本のリスト', detail: 'バケツの帽子・マフラー', tone: 'danger' }],
    ],
    edges: [['psl-0', 'psl-3'], ['psl-1', 'psl-3'], ['psl-2', 'psl-3']],
  },
  shallowWhy: {
    summary: 'リストは参照型なので、with が写すのは「どのリストか」だけです。右の写しにマフラーを足すと、同じリストを指す 3 つ全部にマフラーが付きます。',
    rows: [
      [{ id: 'psw-0', label: 'second.Items.Add("マフラー")', detail: '右の写しに足したつもり', code: true, tone: 'value' }],
      [{ id: 'psw-1', label: '3 つとも', detail: 'バケツの帽子・マフラー', tone: 'danger' }],
    ],
    edges: [['psw-0', 'psw-1']],
  },
  withCopies: {
    summary: 'with が写す物の内訳です。名前・段の数・位置のような値はそのまま写り、写しで変えても見本は変わりません。リスト Items は「どのリストか」だけが写るので、中身は見本と分け合います。',
    rows: [
      [
        { id: 'pwc-0', label: 'Name・Size・X', detail: '値ごと写る\n写しだけ変えられる', tone: 'success' },
        { id: 'pwc-1', label: 'Items', detail: 'どのリストかだけ写る\n中身は分け合う', tone: 'warning' },
      ],
      [{ id: 'pwc-2', label: 'with で写した雪だるま', detail: '浅い写し', tone: 'reference' }],
    ],
    edges: [['pwc-0', 'pwc-2'], ['pwc-1', 'pwc-2']],
  },
  deepCopy: {
    summary: 'deep.cs の Copy は、with に加えて Items = new List<string>(Items) を書き、リストも新しく作って中身を写します。写しごとに別のリストを持つので、右に足したマフラーは右にだけ付きます。',
    rows: [
      [{ id: 'pdc-0', label: 'Copy(int x)', detail: 'this with { X = x,\nItems = new List<string>(Items) }', code: true, tone: 'accent' }],
      [
        { id: 'pdc-1', label: '見本のリスト', detail: 'バケツの帽子', tone: 'neutral' },
        { id: 'pdc-2', label: '右の写しのリスト', detail: 'バケツの帽子・マフラー', tone: 'success' },
      ],
    ],
    edges: [['pdc-0', 'pdc-1'], ['pdc-0', 'pdc-2']],
  },
  shallowVsDeep: {
    summary: '写すとき、中の参照型まで新しく作るかどうかの比べです。作らないと速くて簡単ですが、中身を分け合います。作ると安全ですが、写すたびに手間がかかります。',
    rows: [
      [
        { id: 'psd-0', label: 'with だけ', detail: 'リストを分け合う\n同じリストを指す: True', tone: 'warning' },
        { id: 'psd-1', label: '自分の Copy', detail: 'リストも新しく作る\n同じリストを指す: False', tone: 'success' },
      ],
      [{ id: 'psd-2', label: '決めておくこと', detail: '何を分け合い、何を写すか', tone: 'reference' }],
    ],
    edges: [['psd-0', 'psd-2'], ['psd-1', 'psd-2']],
  },
  ownCopy: {
    summary: '写し方は、自分でメソッド Copy として書きます。.NET の ICloneable は、深く写すのか浅く写すのかを決めていないので、使う人が中身を読まないと分かりません。',
    rows: [
      [
        { id: 'poc-0', label: '自分の Copy', detail: '何を写すかを\n名前とコードで示す', tone: 'success' },
        { id: 'poc-1', label: 'ICloneable', detail: '浅いか深いかが\n決まっていない', tone: 'neutral' },
      ],
    ],
    edges: [],
  },
  compareTwo: {
    summary: 'compare.cs の比べです。置いた後で見本と種類を 2 段に変えると、写した雪だるまは 1 段のまま、種類を指す雪だるまは 2 段になりました。',
    rows: [
      [
        { id: 'pct-0', label: '写す(この回)', detail: '1 段と 1 段\n写したときの値のまま', tone: 'value' },
        { id: 'pct-1', label: '種類を指す(第9回)', detail: '2 段と 2 段\n種類の今の値を読む', tone: 'accent' },
      ],
      [{ id: 'pct-2', label: '後から変えたもの', detail: '棚の見本・種類を 2 段に', tone: 'reference' }],
    ],
    edges: [['pct-2', 'pct-0'], ['pct-2', 'pct-1']],
  },
  whichOne: {
    summary: 'どちらを選ぶかの目安です。置いた後もまとめて調整したいなら種類を指し、置いた物を 1 つずつ好きに変えたいなら写します。',
    rows: [
      [
        { id: 'pwo-0', label: 'まとめて直したい', detail: '型オブジェクト', tone: 'accent' },
        { id: 'pwo-1', label: '1 つずつ変えたい', detail: 'プロトタイプ', tone: 'value' },
      ],
    ],
    edges: [],
  },
  whenNot: {
    summary: 'プロトタイプを使わないほうがよい場面です。見本の中に、分け合うと困る物(リストなど)が多く、写し方を決めにくいときや、見本が 1 種類しかないときです。',
    rows: [
      [
        { id: 'pwn-0', label: '中身が入り組んでいる', detail: '写し方を決めにくい', tone: 'warning' },
        { id: 'pwn-1', label: '見本が 1 種類', detail: 'new で作れば足りる', tone: 'neutral' },
      ],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習 1 の答えの形です。ちび を位置 0 に、のっぽ を位置 3 に、ちび を写して位置 7 で 2 段にします。',
    rows: [
      [{ id: 'pe1-0', label: 'with { X = 7, Size = 2 }', detail: 'ちび から', code: true, tone: 'accent' }],
      [{ id: 'pe1-1', label: '公園', detail: '1..3...2..', code: true, tone: 'success' }],
    ],
    edges: [['pe1-0', 'pe1-1']],
  },
  ex2: {
    summary: '演習 2 の答えの形です。Copy の中で new List<string>(Items) を書けば、右の写しにだけ手袋が付きます。',
    rows: [
      [{ id: 'pe2-0', label: 'Items = new List<string>(Items)', detail: 'リストも写す', code: true, tone: 'accent' }],
      [{ id: 'pe2-1', label: '右の写し(位置 6)', detail: 'バケツの帽子・にんじんの鼻・手袋', tone: 'success' }],
    ],
    edges: [['pe2-0', 'pe2-1']],
  },
  unityInstantiate: {
    summary: 'Unity の Instantiate は、ゲームオブジェクトを、付いている部品と子のゲームオブジェクトごと写します。見本を SetActive(false) で隠しておき、写しだけを SetActive(true) で出します。',
    rows: [
      [{ id: 'pui-0', label: '見本(隠す)', detail: '体・頭・マフラー\nSetActive(false)', tone: 'value' }],
      [{ id: 'pui-1', label: 'Instantiate(Template, transform)', detail: '子ごと写す', code: true, tone: 'accent' }],
      [{ id: 'pui-2', label: '写し', detail: '位置と大きさを変える\nSetActive(true)', tone: 'success' }],
    ],
    edges: [['pui-0', 'pui-1'], ['pui-1', 'pui-2']],
  },
  unityMaterial: {
    summary: '材質は、写しても同じ物を分け合います(sharedMaterial)。4 つ目の写しは Renderer.material を使ったので、その写し専用の材質ができ、マフラーの色だけを変えられました。',
    rows: [
      [
        { id: 'pum-0', label: 'sharedMaterial', detail: '見本と 1〜3 つ目\n赤いマフラーを分け合う', tone: 'reference' },
        { id: 'pum-1', label: 'material', detail: '4 つ目専用の写し\n青いマフラー', tone: 'accent' },
      ],
      [{ id: 'pum-2', label: '浅い写しと深い写し', detail: 'この回の Items と同じ話', tone: 'neutral' }],
    ],
    edges: [['pum-0', 'pum-2'], ['pum-1', 'pum-2']],
  },
  unityStamp: {
    summary: 'Space を押したときの流れです。見本を写し、写しの位置と大きさだけを変えてから、SetActive(true) で画面に出します。4 つ置いたら、それ以上は写しません。',
    rows: [
      [{ id: 'pst-0', label: 'Space', detail: 'Stamp() を呼ぶ', tone: 'reference' }],
      [{ id: 'pst-1', label: 'Instantiate', detail: '見本を子ごと写す', code: true, tone: 'value' }],
      [{ id: 'pst-2', label: '位置と大きさ', detail: 'Positions・Sizes の順', tone: 'accent' }],
      [{ id: 'pst-3', label: 'SetActive(true)', detail: '画面に出す', code: true, tone: 'success' }],
    ],
    edges: [['pst-0', 'pst-1'], ['pst-1', 'pst-2'], ['pst-2', 'pst-3']],
  },
  unityScene: {
    summary: '場面で Space を 4 回押した後です。位置 1・4・6・8 に、大きさ 1・1・3・2 の雪だるまが並び、4 つ目だけマフラーが青くなります。',
    rows: [
      [
        { id: 'pus-0', label: '1〜3 つ目', detail: '位置 1・4・6\n大きさ 1・1・3', tone: 'value' },
        { id: 'pus-1', label: '4 つ目', detail: '位置 8 大きさ 2\n青いマフラー', tone: 'accent' },
      ],
    ],
    edges: [],
  },
} satisfies Diagrams;

// ---- 第11回 サブクラス・サンドボックス ----------------------------------------------------------------

export const subclassSandboxDiagrams = {
  stageIntro: {
    summary: 'この回の舞台の文字の読み方です。7 マス(位置 0〜6)を左から並べ、人形のいるマスに向きを描きます。> は右向き、< は左向きです。後ろに照明の色と拍手の数を書きます。',
    rows: [
      [{ id: 'sbi-0', label: '.>.....', detail: '位置 1 に右向きの人形', code: true, tone: 'value' }],
      [
        { id: 'sbi-1', label: '照明 白', detail: '今の照明の色', tone: 'neutral' },
        { id: 'sbi-2', label: '拍手 0', detail: '芸を 1 つ終えるたびに 1 増える', tone: 'accent' },
      ],
    ],
    edges: [['sbi-0', 'sbi-1'], ['sbi-0', 'sbi-2']],
  },
  directShape: {
    summary: 'direct.cs では、芸のクラスが舞台 Stage を受け取り、位置・向き・照明・拍手を直接書き換えます。3 人が別々に書いたので、決まりの守り方がばらばらです。',
    rows: [
      [
        { id: 'sbd-0', label: '3 歩進む', detail: '端を調べない', tone: 'danger' },
        { id: 'sbd-1', label: '回る', detail: '拍手を忘れた', tone: 'danger' },
        { id: 'sbd-2', label: '赤い光', detail: '拍手を足す', tone: 'neutral' },
      ],
      [{ id: 'sbd-3', label: 'Stage', detail: '位置・向き・照明・拍手\nだれでも書き換えられる', tone: 'reference' }],
    ],
    edges: [['sbd-0', 'sbd-3'], ['sbd-1', 'sbd-3'], ['sbd-2', 'sbd-3']],
  },
  scattered: {
    summary: '舞台の決まり(端から出ない・拍手を 1 増やす)が、芸のクラスの数だけ散らばっています。芸が 50 あれば 50 か所で守る必要があり、決まりを変えるときも 50 か所を直します。',
    rows: [
      [
        { id: 'sbs-0', label: '決まり', detail: '端から出ない\n拍手を 1 増やす', tone: 'warning' },
      ],
      [
        { id: 'sbs-1', label: '芸 1', detail: '自分で守る', tone: 'neutral' },
        { id: 'sbs-2', label: '芸 2', detail: '自分で守る', tone: 'neutral' },
        { id: 'sbs-3', label: '芸 50', detail: '自分で守る', tone: 'neutral' },
      ],
    ],
    edges: [['sbs-0', 'sbs-1'], ['sbs-0', 'sbs-2'], ['sbs-0', 'sbs-3']],
  },
  baseTools: {
    summary: 'sandbox.cs の基底クラス Trick です。舞台は基底クラスだけが持ち、芸のクラスには protected の道具 Step・Turn・Light だけを見せます。芸のクラスは Perform だけを書きます。',
    rows: [
      [{ id: 'sbt-0', label: 'Trick(基底クラス)', detail: '舞台を持つ(private)', tone: 'reference' }],
      [
        { id: 'sbt-1', label: 'Step(count)', detail: '端で止まる', code: true, tone: 'value' },
        { id: 'sbt-2', label: 'Turn()', detail: '向きを変える', code: true, tone: 'value' },
        { id: 'sbt-3', label: 'Light(color)', detail: '照明を変える', code: true, tone: 'value' },
      ],
      [{ id: 'sbt-4', label: 'Perform()', detail: '芸のクラスが書く', code: true, tone: 'accent' }],
    ],
    edges: [['sbt-0', 'sbt-1'], ['sbt-0', 'sbt-2'], ['sbt-0', 'sbt-3'], ['sbt-1', 'sbt-4'], ['sbt-2', 'sbt-4'], ['sbt-3', 'sbt-4']],
  },
  runRule: {
    summary: '芸を演じるときは Run を呼びます。Run が舞台を受け取り、Perform を呼んでから、拍手を 1 増やします。拍手の決まりは Run の 1 か所だけにあるので、芸のクラスは忘れようがありません。',
    rows: [
      [{ id: 'sbr-0', label: 'Run(stage)', detail: '外から呼ぶ', code: true, tone: 'reference' }],
      [{ id: 'sbr-1', label: 'Perform()', detail: '芸のクラスの中身', code: true, tone: 'accent' }],
      [{ id: 'sbr-2', label: 'Applause++', detail: 'ここ 1 か所だけ', code: true, tone: 'success' }],
    ],
    edges: [['sbr-0', 'sbr-1'], ['sbr-1', 'sbr-2']],
  },
  directVsSandbox: {
    summary: 'direct.cs と sandbox.cs の比べです。同じ 3 歩進む・回る でも、決まりを芸が守る形では人形がはみ出し拍手が抜け、基底クラスが守る形では端で止まり拍手もそろいます。',
    rows: [
      [
        { id: 'sbv-0', label: 'direct.cs', detail: '位置 7(舞台の外)\n回る の拍手なし', tone: 'danger' },
        { id: 'sbv-1', label: 'sandbox.cs', detail: '位置 6 で止まる\n芸ごとに拍手 +1', tone: 'success' },
      ],
      [{ id: 'sbv-2', label: '違いは決まりを守る所', detail: '芸のクラスか、基底クラスか', tone: 'reference' }],
    ],
    edges: [['sbv-0', 'sbv-2'], ['sbv-1', 'sbv-2']],
  },
  sandboxIdea: {
    summary: 'サブクラス・サンドボックスは、基底クラスが道具をそろえ、サブクラスはその道具だけを使って中身を 1 つのメソッドに書く形です。砂場(サンドボックス)の中の道具で遊ぶように、サブクラスのできることを基底クラスが決めます。',
    rows: [
      [{ id: 'sbx-0', label: '基底クラス', detail: '道具と決まりを用意する', tone: 'reference' }],
      [
        { id: 'sbx-1', label: '回る', detail: 'Turn()', tone: 'value' },
        { id: 'sbx-2', label: '赤い光', detail: 'Light("赤")', tone: 'value' },
        { id: 'sbx-3', label: '踊る', detail: 'Step・Turn・Light', tone: 'accent' },
      ],
    ],
    edges: [['sbx-0', 'sbx-1'], ['sbx-0', 'sbx-2'], ['sbx-0', 'sbx-3']],
  },
  ruleChange: {
    summary: 'rule.cs では、舞台の決まりを「端では向きを変えて戻る」に変えました。書き換えたのは基底クラスの Step だけで、芸のクラスは 1 行も変えていません。',
    rows: [
      [{ id: 'sbc-0', label: 'Step を書き換える', detail: '端で Turn して戻る', tone: 'accent' }],
      [
        { id: 'sbc-1', label: '3 歩進む', detail: '変えない', tone: 'success' },
        { id: 'sbc-2', label: '踊る', detail: '変えない', tone: 'success' },
      ],
    ],
    edges: [['sbc-0', 'sbc-1'], ['sbc-0', 'sbc-2']],
  },
  toolsGrow: {
    summary: '道具が増えると、基底クラスがどんどん大きくなります。照明だけで、色を変える・消す・点滅させる、と道具が増えていきます。',
    rows: [
      [{ id: 'sbg-0', label: 'Trick', detail: 'Step・Turn・Light\nOff・Blink・…', tone: 'warning' }],
      [{ id: 'sbg-1', label: '大きくなる', detail: 'どれが何の道具か探しにくい', tone: 'neutral' }],
    ],
    edges: [['sbg-0', 'sbg-1']],
  },
  helperClass: {
    summary: 'helpers.cs では、照明の道具を照明係のクラス Lighting に分け、基底クラスは係を protected の Lights で渡すだけにしました。芸は Lights.Blink("黄", 2) のように書きます。',
    rows: [
      [{ id: 'sbh-0', label: 'Trick', detail: 'Step・Turn\nLights を渡す', tone: 'reference' }],
      [{ id: 'sbh-1', label: 'Lighting(照明係)', detail: 'Color・Off・Blink', tone: 'value' }],
      [{ id: 'sbh-2', label: 'ホタル', detail: 'Lights.Blink("黄", 2)\nStep(1)', tone: 'accent' }],
    ],
    edges: [['sbh-0', 'sbh-1'], ['sbh-1', 'sbh-2']],
  },
  whenNot: {
    summary: 'サブクラス・サンドボックスを使わないほうがよい場面です。サブクラスが 2〜3 個しかないときや、サブクラスごとに必要な道具がまるで違うときは、基底クラスに道具を集める手間のほうが大きくなります。',
    rows: [
      [
        { id: 'sbw-0', label: 'サブクラスが少ない', detail: '道具を集めても得が小さい', tone: 'neutral' },
        { id: 'sbw-1', label: '道具がばらばら', detail: '基底クラスが大きくなるだけ', tone: 'warning' },
      ],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習 1 の答えの形です。往復は Step(2)・Turn()・Step(2)・Turn() の 4 行で、舞台を直接さわらずに書けます。',
    rows: [
      [{ id: 'sb1-0', label: 'Step(2); Turn(); Step(2); Turn();', detail: '道具だけ', code: true, tone: 'accent' }],
      [{ id: 'sb1-1', label: '往復 → ....>..', detail: '元の位置と向きに戻る', code: true, tone: 'success' }],
    ],
    edges: [['sb1-0', 'sb1-1']],
  },
  ex2: {
    summary: '演習 2 の答えの形です。道具 Light の中で色を確かめれば、芸のクラスを 1 つも変えずに、使えない色をはじけます。',
    rows: [
      [{ id: 'sb2-0', label: 'colors.Contains(color)', detail: '白・赤・青・黄だけ', code: true, tone: 'accent' }],
      [{ id: 'sb2-1', label: '紫の光', detail: '使えない色: 紫\n照明は赤のまま', tone: 'warning' }],
    ],
    edges: [['sb2-0', 'sb2-1']],
  },
  unityTrick: {
    summary: 'Unity の場面では、基底クラス Trick を MonoBehaviour のサブクラスにし、芸を人形のゲームオブジェクトに部品として付けます。道具 Step・Turn・Light と Run の決まりは、C# の例と同じです。',
    rows: [
      [{ id: 'sbu-0', label: 'MonoBehaviour', detail: 'Unity の部品', tone: 'reference' }],
      [{ id: 'sbu-1', label: 'Trick(abstract)', detail: 'Run・Step・Turn・Light', tone: 'value' }],
      [
        { id: 'sbu-2', label: 'WalkThree', detail: 'Step(3)', tone: 'accent' },
        { id: 'sbu-3', label: 'Spin', detail: 'Turn()', tone: 'accent' },
        { id: 'sbu-4', label: 'Spotlight', detail: 'Light(赤)', tone: 'accent' },
      ],
    ],
    edges: [['sbu-0', 'sbu-1'], ['sbu-1', 'sbu-2'], ['sbu-1', 'sbu-3'], ['sbu-1', 'sbu-4']],
  },
  unityKeys: {
    summary: '場面では、数字キーで芸を選びます。1 で 3 歩進む、2 で回る、3 で赤い光です。どの芸も Run を通るので、拍手は芸 1 つにつき 1 だけ増えます。',
    rows: [
      [
        { id: 'sbk-0', label: '1 キー', detail: '3 歩進む', tone: 'value' },
        { id: 'sbk-1', label: '2 キー', detail: '回る', tone: 'value' },
        { id: 'sbk-2', label: '3 キー', detail: '赤い光', tone: 'value' },
      ],
      [{ id: 'sbk-3', label: 'Run(Stage)', detail: '拍手 +1', code: true, tone: 'success' }],
    ],
    edges: [['sbk-0', 'sbk-3'], ['sbk-1', 'sbk-3'], ['sbk-2', 'sbk-3']],
  },
  unityScene: {
    summary: '撮影では、1・2・3 の順に芸を演じました。人形は位置 1 から 3 マス進んで位置 4 に立ち、回って左を向き、照明が赤になりました。拍手は 3 です。',
    rows: [
      [
        { id: 'sbn-0', label: '位置 4', detail: '左を向く', tone: 'value' },
        { id: 'sbn-1', label: '照明 赤', detail: '拍手 3', tone: 'accent' },
      ],
    ],
    edges: [],
  },
} satisfies Diagrams;

// ---- 第12回 バイトコード ------------------------------------------------------------------------------

export const bytecodeDiagrams = {
  boardIntro: {
    summary: 'この回のすごろくの盤です。位置 0〜9 の 10 マスで、位置 9 がゴールです。いくつかのマスには効果があり、止まるとコインや位置が変わります。',
    rows: [
      [
        { id: 'bci-0', label: '位置 0', detail: 'スタート', tone: 'neutral' },
        { id: 'bci-1', label: '効果のマス', detail: 'コインや位置が変わる', tone: 'warning' },
        { id: 'bci-2', label: '位置 9', detail: 'ゴール', tone: 'success' },
      ],
    ],
    edges: [['bci-0', 'bci-1'], ['bci-1', 'bci-2']],
  },
  hardcodedSwitch: {
    summary: 'hardcoded.cs では、マスの効果を static クラス Squares の switch に直接書きました。コイン2倍 は switch にないので、何も起きません。',
    rows: [
      [{ id: 'bch-0', label: 'Squares.Apply', detail: 'switch で効果を選ぶ', code: true, tone: 'reference' }],
      [
        { id: 'bch-1', label: 'コイン+2', detail: 'ある', tone: 'value' },
        { id: 'bch-2', label: '2 マス進む', detail: 'ある', tone: 'value' },
        { id: 'bch-3', label: 'コイン2倍', detail: 'ない → 何も起きない', tone: 'danger' },
      ],
    ],
    edges: [['bch-0', 'bch-1'], ['bch-0', 'bch-2'], ['bch-0', 'bch-3']],
  },
  rebuild: {
    summary: '効果がコードの中にあると、効果を 1 つ足したり数を変えたりするたびに、コードを書き換えて作り直します。盤を考える人が、プログラムを書けるとは限りません。',
    rows: [
      [{ id: 'bcr-0', label: '効果を足したい', detail: 'コイン2倍', tone: 'accent' }],
      [{ id: 'bcr-1', label: 'switch を書き換える', detail: 'C# を書ける人だけ', tone: 'warning' }],
      [{ id: 'bcr-2', label: '作り直す', detail: '試すたびに待つ', tone: 'neutral' }],
    ],
    edges: [['bcr-0', 'bcr-1'], ['bcr-1', 'bcr-2']],
  },
  numbersMean: {
    summary: 'vm.cs では、効果を数の並びで書きます。数 1 つが命令 1 つで、0 は積む、1 はコイン、2 は足す、3 は引く、4 はかける、5 はコインにする、6 は進む です。積む だけは、すぐ後ろに数を 1 つ置きます。',
    rows: [
      [
        { id: 'bcn-0', label: '1', detail: 'コイン', code: true, tone: 'value' },
        { id: 'bcn-1', label: '0 2', detail: '積む 2', code: true, tone: 'value' },
        { id: 'bcn-2', label: '4', detail: 'かける', code: true, tone: 'value' },
        { id: 'bcn-3', label: '5', detail: 'コインにする', code: true, tone: 'value' },
      ],
    ],
    edges: [['bcn-0', 'bcn-1'], ['bcn-1', 'bcn-2'], ['bcn-2', 'bcn-3']],
  },
  stackIdea: {
    summary: '機械は、数をスタック(最後に積んだものから取り出す数の山)に積んで計算します。かける は上の 2 つを取り出して、かけた答えを積みます。',
    rows: [
      [{ id: 'bcs-0', label: '[3, 2]', detail: 'コインの 3 と 2 を積んだ', code: true, tone: 'value' }],
      [{ id: 'bcs-1', label: 'かける', detail: '2 と 3 を取り出す', tone: 'accent' }],
      [{ id: 'bcs-2', label: '[6]', detail: '答えを積む', code: true, tone: 'success' }],
    ],
    edges: [['bcs-0', 'bcs-1'], ['bcs-1', 'bcs-2']],
  },
  runLoop: {
    summary: '機械 Machine の Run は、数の並びを先頭から 1 つずつ読み、switch で命令を選んで動かします。命令の数だけ case があり、効果が増えても Run は変わりません。',
    rows: [
      [{ id: 'bcl-0', label: 'code[at] を読む', detail: '次の命令', code: true, tone: 'reference' }],
      [{ id: 'bcl-1', label: 'switch (op)', detail: '7 つの case', code: true, tone: 'value' }],
      [{ id: 'bcl-2', label: 'at を進める', detail: '最後まで繰り返す', tone: 'neutral' }],
    ],
    edges: [['bcl-0', 'bcl-1'], ['bcl-1', 'bcl-2'], ['bcl-2', 'bcl-0']],
  },
  bytecodeIdea: {
    summary: 'バイトコードは、動きを小さな命令の並び(数のデータ)で書き、それを読んで動かす機械を用意する形です。効果を増やすときは、データを書くだけで、機械は作り直しません。',
    rows: [
      [
        { id: 'bcb-0', label: '命令の並び(データ)', detail: '1 0 2 4 5', code: true, tone: 'value' },
        { id: 'bcb-1', label: '機械(コード)', detail: '読んで動かす', tone: 'reference' },
      ],
      [{ id: 'bcb-2', label: 'コイン 3 → 6', detail: '効果が起きる', tone: 'success' }],
    ],
    edges: [['bcb-0', 'bcb-2'], ['bcb-1', 'bcb-2']],
  },
  assembleFlow: {
    summary: 'assemble.cs では、命令を文字で 1 行ずつ書き、Assembler が名前の表(辞書)を引いて数の並びに直します。数より文字のほうが、書く人にとって読みやすいからです。',
    rows: [
      [{ id: 'bca-0', label: '文字の命令', detail: 'コイン\n積む 2\nかける\nコインにする', tone: 'value' }],
      [{ id: 'bca-1', label: 'Assembler', detail: '名前 → 番号の辞書', tone: 'reference' }],
      [{ id: 'bca-2', label: '数の並び', detail: '1 0 2 4 5', code: true, tone: 'success' }],
    ],
    edges: [['bca-0', 'bca-1'], ['bca-1', 'bca-2']],
  },
  errorsEarly: {
    summary: '文字を数に直すときに、知らない命令や、積む の後ろに数がないことを見つけます。動かす前に見つかるので、ゲームの途中で止まりません。',
    rows: [
      [{ id: 'bce-0', label: '2 行目: 積む', detail: '後ろに数がない', code: true, tone: 'danger' }],
      [{ id: 'bce-1', label: 'Error に入れる', detail: '動かさない', tone: 'warning' }],
    ],
    edges: [['bce-0', 'bce-1']],
  },
  boardData: {
    summary: 'board.cs では、マスの効果を辞書に文字で書いておき、止まったマスの文字を数に直して動かします。位置 2 はコイン+3、位置 4 は 2 マス進む、位置 7 はコイン2倍 です。',
    rows: [
      [
        { id: 'bcd-0', label: '位置 2', detail: 'コイン+3', tone: 'value' },
        { id: 'bcd-1', label: '位置 4', detail: '2 マス進む', tone: 'value' },
        { id: 'bcd-2', label: '位置 7', detail: 'コイン2倍', tone: 'value' },
      ],
      [{ id: 'bcd-3', label: '同じ機械', detail: 'Assemble して Run', tone: 'reference' }],
    ],
    edges: [['bcd-0', 'bcd-3'], ['bcd-1', 'bcd-3'], ['bcd-2', 'bcd-3']],
  },
  swapSquare: {
    summary: 'マスの文字を書き換えるだけで、効果が変わります。位置 7 の 積む 2 を 積む 3 にすれば、コイン2倍 がコイン3倍 になります。コードは作り直しません。',
    rows: [
      [{ id: 'bcw-0', label: '積む 2 → 積む 3', detail: '位置 7 の文字だけ', code: true, tone: 'accent' }],
      [{ id: 'bcw-1', label: 'コイン 4 → 12', detail: '機械は同じ', tone: 'success' }],
    ],
    edges: [['bcw-0', 'bcw-1']],
  },
  guards: {
    summary: 'guard.cs の見張りです。スタックは 8 個まで、命令は 100 手まで、取り出す数が足りなければ止めます。命令がおかしくても、ゲームは止まらずに続きます。',
    rows: [
      [
        { id: 'bcg-0', label: 'ずっと積む', detail: 'スタックがいっぱい', tone: 'warning' },
        { id: 'bcg-1', label: 'ずっと跳ぶ', detail: '100 手で打ち切り', tone: 'warning' },
        { id: 'bcg-2', label: '空で足す', detail: '数が足りない', tone: 'warning' },
      ],
      [{ id: 'bcg-3', label: '機械が止める', detail: 'ゲームは続く', tone: 'success' }],
    ],
    edges: [['bcg-0', 'bcg-3'], ['bcg-1', 'bcg-3'], ['bcg-2', 'bcg-3']],
  },
  guardWhy: {
    summary: '命令の並びは、ゲームの外から来るデータです。まちがいがあるかもしれないので、機械の側で、できることと回数を決めておきます。命令が使えるのは、機械が用意した 8 つの命令だけです。',
    rows: [
      [{ id: 'bcy-0', label: '外から来る命令', detail: 'まちがいがあるかも', tone: 'warning' }],
      [{ id: 'bcy-1', label: '機械の見張り', detail: '数と回数に上限', tone: 'reference' }],
      [{ id: 'bcy-2', label: 'できるのは 8 つの命令だけ', detail: 'ほかは書けない', tone: 'success' }],
    ],
    edges: [['bcy-0', 'bcy-1'], ['bcy-1', 'bcy-2']],
  },
  whenNot: {
    summary: 'バイトコードを使わないほうがよい場面です。効果が少なく、プログラマーが書けば足りるときや、命令をたくさん足していくうちに、機械が小さなプログラミング言語のように大きくなっていくときです。',
    rows: [
      [
        { id: 'bcx-0', label: '効果が少ない', detail: 'switch で足りる', tone: 'neutral' },
        { id: 'bcx-1', label: '命令が増え続ける', detail: '機械が言語のように育つ', tone: 'warning' },
        { id: 'bcx-2', label: 'まちがいを探しにくい', detail: '道具を作る手間', tone: 'warning' },
      ],
    ],
    edges: [],
  },
  ex1: {
    summary: '演習 1 の答えの形です。進む に -3 を渡せば戻ります。-3 は、積む 0・積む 3・引く で作ります。',
    rows: [
      [{ id: 'bc1-0', label: '積む 0 / 積む 3 / 引く', detail: '[-3]', code: true, tone: 'accent' }],
      [{ id: 'bc1-1', label: '進む', detail: '位置 6 → 3', tone: 'success' }],
    ],
    edges: [['bc1-0', 'bc1-1']],
  },
  ex2: {
    summary: '演習 2 の答えの形です。かける の case で、上の 2 つを取り出し、かけた答えを積みます。足す・引く と同じ形です。',
    rows: [
      [{ id: 'bc2-0', label: 'b = Pop(); a = Pop(); Push(a * b);', detail: 'case 4', code: true, tone: 'accent' }],
      [{ id: 'bc2-1', label: 'コイン 4 → 12', detail: '積む 3 でかける', tone: 'success' }],
    ],
    edges: [['bc2-0', 'bc2-1']],
  },
  unityAsset: {
    summary: 'Unity では、マスの命令の文字を ScriptableObject の SquareProgram に持たせます。[TextArea] を付けた文字の欄は、Inspector で何行も書ける入力欄になります。',
    rows: [
      [{ id: 'bcu-0', label: 'SquareProgram(.asset)', detail: 'label と source', tone: 'value' }],
      [{ id: 'bcu-1', label: '[TextArea(3, 8)]', detail: '3〜8 行の入力欄', code: true, tone: 'reference' }],
      [{ id: 'bcu-2', label: 'Machine', detail: 'Assemble して Run', tone: 'accent' }],
    ],
    edges: [['bcu-0', 'bcu-1'], ['bcu-1', 'bcu-2']],
  },
  unityEdit: {
    summary: '.asset にした SquareProgram の命令は、Play を止めずに Inspector で書き換えられます。次にそのマスに止まったとき、機械が新しい文字を数の並びに直して動かします。',
    rows: [
      [{ id: 'bcv-0', label: 'Inspector の文字の欄', detail: '積む 2 → 積む 3', tone: 'accent' }],
      [{ id: 'bcv-1', label: 'マスに止まる', detail: 'Assemble して Run', tone: 'reference' }],
      [{ id: 'bcv-2', label: 'コイン3倍', detail: 'C# は作り直さない', tone: 'success' }],
    ],
    edges: [['bcv-0', 'bcv-1'], ['bcv-1', 'bcv-2']],
  },
  unityScene: {
    summary: '撮影では Space を 3 回押しました。さいころ 2・2・1 で、駒は位置 7 に止まり、コインは 8 です。上の黄色い棒の長さがコインの数です。',
    rows: [
      [
        { id: 'bcz-0', label: '位置 7', detail: 'コイン2倍のマス', tone: 'value' },
        { id: 'bcz-1', label: 'コイン 8', detail: '黄色い棒', tone: 'accent' },
      ],
    ],
    edges: [],
  },
} satisfies Diagrams;
