// ゲームプログラミングのパターン 第18〜19回のページに置く、動かない図(ConceptDiagram)のデータです。
// 数はページの C# の例(code/game-patterns)の出力と同じものだけを使います。
import type { ConceptDiagram } from '../reference/concept-diagram';

type Diagrams = Record<string, ConceptDiagram>;

// ---- 第18回 シングルトン --------------------------------------------------------------------------------

export const singletonDiagrams = {
  campIntro: {
    summary: 'この回の題材のキャンプ場です。区画(テントを張る場所)の予約を書く予約帳が 1 冊あり、受付と売店の両方で予約を受けます。予約帳が 1 冊なら、同じ区画を 2 組に貸すことはありません。',
    rows: [
      [
        { id: 'gci-0', label: '受付', detail: '予約を受ける', tone: 'accent' },
        { id: 'gci-1', label: '売店', detail: '予約も受ける', tone: 'accent' },
      ],
      [{ id: 'gci-2', label: '予約帳 SiteBook', detail: '区画 → お客さん\nキャンプ場に 1 冊', tone: 'value' }],
    ],
    edges: [['gci-0', 'gci-2'], ['gci-1', 'gci-2']],
  },
  twoBooks: {
    summary: 'two-books.cs の結果です。受付と売店が、それぞれ new SiteBook() で自分の予約帳を作ったので、予約帳が 2 冊になりました。区画 3 を、受付は山田さんに、売店は川村さんに貸してしまいました。',
    rows: [
      [
        { id: 'gtb-0', label: '受付の予約帳', detail: '区画 3: 山田さん\n区画 5: 森さん', tone: 'warning' },
        { id: 'gtb-1', label: '売店の予約帳', detail: '区画 3: 川村さん', tone: 'warning' },
      ],
      [{ id: 'gtb-2', label: '区画 3 に 2 組', detail: '予約帳を作った数: 2\n同じ予約帳: False', tone: 'danger' }],
    ],
    edges: [['gtb-0', 'gtb-2'], ['gtb-1', 'gtb-2']],
  },
  twoPromises: {
    summary: '予約帳に、2 つの約束を付けます。1 つ目は「1 冊しかない」で、コンストラクターを private にして、クラスの外で new できないようにします。2 つ目は「どこからでも使える」で、static のプロパティ Instance に 1 冊を入れておきます。',
    rows: [
      [
        { id: 'gtp-0', label: '約束 1: 1 冊しかない', detail: 'SiteBook() は private\n外では new できない', tone: 'value' },
        { id: 'gtp-1', label: '約束 2: どこからでも', detail: 'static の Instance\nSiteBook.Instance で届く', tone: 'accent' },
      ],
    ],
  },
  singletonShape: {
    summary: 'singleton.cs の SiteBook です。static のプロパティ Instance は、はじめて SiteBook を使う前に 1 回だけ new SiteBook() で作られます。受付と売店は、どちらも SiteBook.Instance を使います。',
    rows: [
      [{ id: 'gss-0', label: 'SiteBook() => Made++;', detail: 'private(外から呼べない)', code: true, tone: 'value' }],
      [{ id: 'gss-1', label: 'public static SiteBook Instance { get; } = new SiteBook();', detail: '1 回だけ作る', code: true, tone: 'accent' }],
      [
        { id: 'gss-2', label: '受付', detail: 'SiteBook.Instance', code: false, tone: 'neutral' },
        { id: 'gss-3', label: '売店', detail: 'SiteBook.Instance', code: false, tone: 'neutral' },
      ],
    ],
    edges: [['gss-0', 'gss-1'], ['gss-1', 'gss-2'], ['gss-1', 'gss-3']],
  },
  privateNew: {
    summary: 'コンストラクターを private にしたあと、受付のコードに new SiteBook() と書くと、動かす前のコンパイルでエラー CS0122(保護レベルのため使えない)になります。2 冊目は、書いた時点で止められます。',
    rows: [
      [{ id: 'gpn-0', label: 'SiteBook book = new SiteBook();', detail: 'クラスの外で書く', code: true, tone: 'warning' }],
      [{ id: 'gpn-1', label: 'error CS0122', detail: "'SiteBook.SiteBook()' is inaccessible\ndue to its protection level", code: true, tone: 'danger' }],
      [{ id: 'gpn-2', label: '2 冊目は作れない', detail: '動かす前に分かる', tone: 'success' }],
    ],
    edges: [['gpn-0', 'gpn-1'], ['gpn-1', 'gpn-2']],
  },
  singletonResult: {
    summary: 'two-books.cs と singleton.cs の比べです。予約帳が 1 冊になり、売店で受けた区画 3 の予約は「もう埋まっている」と断れました。',
    rows: [
      [
        { id: 'gsr-0', label: 'two-books.cs', detail: '予約帳 2 冊\n区画 3 に 2 組', tone: 'warning' },
        { id: 'gsr-1', label: 'singleton.cs', detail: '予約帳 1 冊\n区画 3 に 1 組', tone: 'success' },
      ],
      [{ id: 'gsr-2', label: '売店: 区画 3 に 川村さん', detail: '→ もう埋まっている', code: true, tone: 'neutral' }],
    ],
    edges: [['gsr-0', 'gsr-2'], ['gsr-1', 'gsr-2']],
  },
  singletonIdea: {
    summary: 'シングルトンは、クラスに「1 つしかない」と「どこからでも使える」の 2 つの約束を付ける形です。2 つは別の約束で、片方だけが欲しいこともあります。',
    rows: [
      [{ id: 'gsi-0', label: 'シングルトン', detail: '2 つの約束を\n1 つのクラスに付ける', tone: 'reference' }],
      [
        { id: 'gsi-1', label: '1 つしかない', detail: 'private のコンストラクター', tone: 'value' },
        { id: 'gsi-2', label: 'どこからでも使える', detail: 'static の Instance', tone: 'accent' },
      ],
    ],
    edges: [['gsi-0', 'gsi-1'], ['gsi-0', 'gsi-2']],
  },
  anywhereWho: {
    summary: 'anywhere.cs のまき置き場 Woodpile は、Woodpile.Instance でどこからでも届きます。見回り・焚き火・料理・子ども会の 4 つのクラスが、どれも Logs を書き換えられます。',
    rows: [
      [
        { id: 'gaw-0', label: 'Patrol', detail: 'Logs += 3', code: true, tone: 'neutral' },
        { id: 'gaw-1', label: 'Campfire', detail: 'Logs -= 2', code: true, tone: 'neutral' },
      ],
      [
        { id: 'gaw-2', label: 'Kitchen', detail: 'Logs -= 1', code: true, tone: 'neutral' },
        { id: 'gaw-3', label: 'KidsClub', detail: 'Logs = 4', code: true, tone: 'warning' },
      ],
      [{ id: 'gaw-4', label: 'Woodpile.Instance.Logs', detail: 'どこからでも書ける', code: true, tone: 'value' }],
    ],
    edges: [['gaw-0', 'gaw-4'], ['gaw-1', 'gaw-4'], ['gaw-2', 'gaw-4'], ['gaw-3', 'gaw-4']],
  },
  anywhereResult: {
    summary: 'anywhere.cs の結果です。2 晩目から、まきが思っていたより 2 本少ない 4 本になりました。記録 History には数だけが残り、誰が書いたかは残りません。原因は子ども会の Logs = 4(-= 4 のつもり)でした。',
    rows: [
      [
        { id: 'gar-0', label: '1 晩目: 10 本', detail: '思っていた数 10', tone: 'success' },
        { id: 'gar-1', label: '2 晩目: 4 本', detail: '思っていた数 6', tone: 'danger' },
      ],
      [{ id: 'gar-2', label: '13 → 11 → 10 → 4', detail: '数だけが残る', code: true, tone: 'neutral' }],
    ],
    edges: [['gar-0', 'gar-2'], ['gar-1', 'gar-2']],
  },
  anywhereSearch: {
    summary: 'どこからでも書き換えられる値が違っていたら、原因を探すには、その値を書く所を全部読みます。この例では 4 つのクラスですが、大きなゲームでは何十か所にもなり、これからも増えていきます。',
    rows: [
      [{ id: 'gas-0', label: '値が思っていたのと違う', detail: 'まき 4 本(6 本のはず)', tone: 'warning' }],
      [{ id: 'gas-1', label: 'Instance を書く所を全部読む', detail: 'この例では 4 クラス', tone: 'danger' }],
      [{ id: 'gas-2', label: '書ける所を減らしたい', detail: '後で「引数で渡す」へ', tone: 'success' }],
    ],
    edges: [['gas-0', 'gas-1'], ['gas-1', 'gas-2']],
  },
  diceShared: {
    summary: 'dice.cs では、くじと見回りが、同じさいころ Dice.Instance を振ります。目は 2・5・1・6・3・6・4 の順に出ます。見回りが 1 回振ったので、くじの 3 回目に 6 が来て当たりました。',
    rows: [
      [
        { id: 'gds-0', label: 'くじ Lottery', detail: '6 なら当たり', tone: 'accent' },
        { id: 'gds-1', label: '見回り Patrol', detail: '道を決める', tone: 'neutral' },
      ],
      [{ id: 'gds-2', label: 'Dice.Instance', detail: '2・5・1・6・3・6・4', code: true, tone: 'value' }],
      [{ id: 'gds-3', label: 'くじ 3 回目: 目 6 → 当たり', detail: '見回りが振らなければ\n目 1 → はずれ', code: true, tone: 'warning' }],
    ],
    edges: [['gds-0', 'gds-2'], ['gds-1', 'gds-2'], ['gds-2', 'gds-3']],
  },
  diceTest: {
    summary: 'くじの決まり「6 なら当たり」を確かめたいとき、さいころがシングルトンだと、テストから目を選べません。ほかの係が振った回数でも結果が変わるので、くじだけを確かめることができません。',
    rows: [
      [{ id: 'gdt-0', label: 'テストしたい', detail: '6 なら当たり\n2 ならはずれ', tone: 'accent' }],
      [
        { id: 'gdt-1', label: '目を選べない', detail: '決まった順に出る', tone: 'danger' },
        { id: 'gdt-2', label: 'ほかの係に左右される', detail: '見回りが振った回数', tone: 'danger' },
      ],
    ],
    edges: [['gdt-0', 'gdt-1'], ['gdt-0', 'gdt-2']],
  },
  lazyShape: {
    summary: 'order.cs の Instance は、はじめて使われたときに作ります。instance ??= new SiteBook() は、instance が null のときだけ作って入れ、null でなければ前に作った物をそのまま返します。',
    rows: [
      [{ id: 'gls-0', label: 'static SiteBook? instance;', detail: 'はじめは null', code: true, tone: 'neutral' }],
      [{ id: 'gls-1', label: 'Instance => instance ??= new SiteBook();', detail: '使うときに作る', code: true, tone: 'accent' }],
      [
        { id: 'gls-2', label: '1 回目', detail: 'null なので作る', tone: 'value' },
        { id: 'gls-3', label: '2 回目から', detail: '同じ物を返す', tone: 'value' },
      ],
    ],
    edges: [['gls-0', 'gls-1'], ['gls-1', 'gls-2'], ['gls-1', 'gls-3']],
  },
  orderProblem: {
    summary: 'order.cs の結果です。予約帳は作るときに設定の区画の数を写します。天気の係が先に予約帳を使ったので、区画の数を 8 にする前の 4 で作られてしまいました。2 行の順番を入れ替えるだけで、結果が変わります。',
    rows: [
      [{ id: 'gop-0', label: '1. 天気の係が予約帳を使う', detail: '(予約帳を作りました。区画 4 つ)', tone: 'warning' }],
      [{ id: 'gop-1', label: '2. 区画の数を 8 にする', detail: 'もう作った後', tone: 'neutral' }],
      [{ id: 'gop-2', label: '3. 予約帳の区画の数: 4', detail: '設定は 8', tone: 'danger' }],
    ],
    edges: [['gop-0', 'gop-1'], ['gop-1', 'gop-2']],
  },
  orderWhy: {
    summary: 'どこからでも使える物が、作るときにほかの物を読むと、誰が最初に使うかで中身が変わります。最初に使う所はプログラムのどこにでもあり得るので、順番を守るのが難しくなります。',
    rows: [
      [
        { id: 'gow-0', label: '使うときに作る', detail: '作る時が\n最初に使った所で決まる', tone: 'neutral' },
        { id: 'gow-1', label: '作るときに読む', detail: 'そのときの設定を写す', tone: 'neutral' },
      ],
      [{ id: 'gow-2', label: '誰が先かで中身が変わる', detail: '順番に頼っている', tone: 'warning' }],
    ],
    edges: [['gow-0', 'gow-2'], ['gow-1', 'gow-2']],
  },
  troubles: {
    summary: 'シングルトンの困りごと 3 つをまとめます。どこからでも書き換えられて原因を追えない、テストで差し替えられない、作られる順番に頼る、です。どれも「どこからでも使える」の約束から来ています。',
    rows: [
      [
        { id: 'gtr-0', label: '追えない', detail: '誰が書いたか\n残らない', tone: 'warning' },
        { id: 'gtr-1', label: '差し替えられない', detail: 'テストで目を\n選べない', tone: 'warning' },
        { id: 'gtr-2', label: '順番に頼る', detail: '誰が先に使うかで\n中身が変わる', tone: 'warning' },
      ],
      [{ id: 'gtr-3', label: '「どこからでも使える」から来る', detail: 'static の Instance', tone: 'danger' }],
    ],
    edges: [['gtr-0', 'gtr-3'], ['gtr-1', 'gtr-3'], ['gtr-2', 'gtr-3']],
  },
  altMatrix: {
    summary: '代わりの形が、2 つの約束のどちらを残すかです。引数で渡す形と持ち主が配る形は、どちらも「どこからでも使える」を外します。1 つだけを守る形は「1 つしかない」だけを残します。static クラスは、そもそも物を作りません。',
    rows: [
      [
        { id: 'gam-0', label: '引数で渡す', detail: '1 つ: 作る人が決める\nどこからでも: なし', tone: 'success' },
        { id: 'gam-1', label: '持ち主が配る', detail: '1 つ: 持ち主が守る\nどこからでも: なし', tone: 'value' },
      ],
      [
        { id: 'gam-2', label: '1 つだけを守る', detail: '1 つ: 例外で守る\nどこからでも: なし', tone: 'value' },
        { id: 'gam-3', label: 'static クラス', detail: '物を作らない\n値を覚えない', tone: 'neutral' },
      ],
    ],
  },
  passIn: {
    summary: 'pass-in.cs では、くじ Lottery が、さいころを作るときに引数で受け取ります。さいころの約束はインターフェース IDice にして、ゲームでは決まった順に出る SequenceDice、テストでは同じ目だけ出る FixedDice を渡します。',
    rows: [
      [{ id: 'gpi-0', label: 'new Lottery(IDice dice)', detail: '使うさいころを受け取る', code: true, tone: 'accent' }],
      [
        { id: 'gpi-1', label: 'SequenceDice', detail: 'ゲーム用\n2・5・1・6…', code: false, tone: 'value' },
        { id: 'gpi-2', label: 'FixedDice(6)', detail: 'テスト用\nいつも 6', code: true, tone: 'value' },
      ],
    ],
    edges: [['gpi-0', 'gpi-1'], ['gpi-0', 'gpi-2']],
  },
  passInResult: {
    summary: 'pass-in.cs の結果です。テストでは、目を 6 と 2 に決めて、くじの決まりを確かめられました。ほかの係がさいころを振っても、テストのさいころには関係ありません。',
    rows: [
      [
        { id: 'gpr-0', label: 'テスト: 目 6', detail: '→ 当たり → 合格', tone: 'success' },
        { id: 'gpr-1', label: 'テスト: 目 2', detail: '→ はずれ → 合格', tone: 'success' },
      ],
      [{ id: 'gpr-2', label: '誰が使うかが見える', detail: 'new Lottery(…) の引数', tone: 'neutral' }],
    ],
    edges: [['gpr-0', 'gpr-2'], ['gpr-1', 'gpr-2']],
  },
  owner: {
    summary: 'owner.cs では、持ち主のキャンプ場 Camp が予約帳を 1 冊だけ作り、受付と売店を作るときに渡します。予約帳は Camp の中だけにあり、ほかの所からは見えません。係の基底クラス Staff は、予約帳の代わりに道具 Reserve だけを見せます。',
    rows: [
      [{ id: 'gow2-0', label: 'Camp', detail: 'new SiteBook() は 1 回', code: false, tone: 'reference' }],
      [{ id: 'gow2-1', label: 'Staff(SiteBook book)', detail: '基底クラス\nprotected Reserve', code: true, tone: 'value' }],
      [
        { id: 'gow2-2', label: 'Reception', detail: 'Reserve を使う', tone: 'accent' },
        { id: 'gow2-3', label: 'Shop', detail: 'Reserve を使う', tone: 'accent' },
      ],
    ],
    edges: [['gow2-0', 'gow2-1'], ['gow2-1', 'gow2-2'], ['gow2-1', 'gow2-3']],
  },
  onlyOne: {
    summary: 'only-one.cs は、「1 冊しかない」だけを守り、「どこからでも使える」は付けない形です。コンストラクターが static の印 made を見て、2 冊目なら例外を投げます。使う人には、作った予約帳を引数で渡します。',
    rows: [
      [{ id: 'goo-0', label: 'if (made) throw new InvalidOperationException(…)', detail: '2 冊目を止める', code: true, tone: 'warning' }],
      [
        { id: 'goo-1', label: '1 冊目', detail: '作れた', tone: 'success' },
        { id: 'goo-2', label: '2 冊目', detail: '予約帳はもうあります', tone: 'danger' },
      ],
    ],
    edges: [['goo-0', 'goo-1'], ['goo-0', 'goo-2']],
  },
  staticClass: {
    summary: '覚えておく値を持たず、計算だけをする道具なら、static クラスで足ります。たとえば泊まる晩の数から料金を出す計算です。1 つしかないことも、作る順番も気にしなくて済みます。',
    rows: [
      [{ id: 'gsc-0', label: 'static class CampFee', detail: '値を覚えない', code: true, tone: 'value' }],
      [{ id: 'gsc-1', label: 'CampFee.For(2)', detail: '同じ引数なら\nいつも同じ答え', code: true, tone: 'success' }],
    ],
    edges: [['gsc-0', 'gsc-1']],
  },
  chooser: {
    summary: 'シングルトンの代わりの選び方です。まず引数で渡せないかを考えます。渡す相手が多いなら、持ち主が作って配るか、基底クラスの道具にします。値を覚えない計算だけなら static クラスにします。',
    rows: [
      [{ id: 'gch-0', label: 'まず: 引数で渡す', detail: '何を使うかが見える', tone: 'success' }],
      [
        { id: 'gch-1', label: '持ち主が配る', detail: 'Camp が 1 冊作る', tone: 'value' },
        { id: 'gch-2', label: '基底クラスの道具', detail: '第11回の形', tone: 'value' },
        { id: 'gch-3', label: 'static クラス', detail: '覚える値がない', tone: 'value' },
      ],
    ],
    edges: [['gch-0', 'gch-1'], ['gch-0', 'gch-2'], ['gch-0', 'gch-3']],
  },
  whenOk: {
    summary: 'シングルトンを使ってもよい場面です。本当に 1 つしかない外の物(画面や、コントローラーの差し込み口)を包むとき、作ったあとは読むだけの設定、小さな試作で手早く書きたいときです。',
    rows: [
      [
        { id: 'gwo-0', label: '外の物が 1 つだけ', detail: '画面・差し込み口', tone: 'success' },
        { id: 'gwo-1', label: '読むだけの値', detail: '書き換えないので\n追う必要がない', tone: 'success' },
      ],
      [{ id: 'gwo-2', label: '小さな試作', detail: '後で引数に直してもよい', tone: 'neutral' }],
    ],
  },
  whenNot: {
    summary: 'シングルトンを使わないほうがよい場面です。いろいろな所から書き換える値、テストで別の物に替えたい物、作るときにほかの物を読む物です。この回で見た 3 つの困りごとが出やすくなります。',
    rows: [
      [
        { id: 'gwn-0', label: 'あちこちで書き換える', detail: '原因を追えない', tone: 'warning' },
        { id: 'gwn-1', label: 'テストで替えたい', detail: '差し替えられない', tone: 'warning' },
      ],
      [{ id: 'gwn-2', label: '作るときにほかを読む', detail: '順番に頼る', tone: 'warning' }],
    ],
  },
  ex1Problem: {
    summary: '演習 1 の始めのコードです。Instance を使うたびに new DutyBoard() で新しい当番表を作るので、料理係が書いた当番表と、見回りが見る当番表が別になり、書いた当番が残りません。',
    rows: [
      [{ id: 'gep1-0', label: 'Instance => new DutyBoard();', detail: '使うたびに作る', code: true, tone: 'warning' }],
      [
        { id: 'gep1-1', label: '料理係が書く', detail: '1 枚目', tone: 'neutral' },
        { id: 'gep1-2', label: '見回りが書く', detail: '2 枚目・3 枚目', tone: 'neutral' },
      ],
      [{ id: 'gep1-3', label: '月も火も (なし)', detail: '書いた当番が残らない', tone: 'danger' }],
    ],
    edges: [['gep1-0', 'gep1-1'], ['gep1-0', 'gep1-2'], ['gep1-1', 'gep1-3'], ['gep1-2', 'gep1-3']],
  },
  ex2Problem: {
    summary: '演習 2 の始めのコードです。釣り堀は受け取ったさいころをしまわず、目をいつも 1 にしています。テストで FixedDice(6) を渡しても、フナしか釣れません。',
    rows: [
      [{ id: 'gep2-0', label: 'new FishingPond(new FixedDice(6))', detail: 'さいころを渡す', code: true, tone: 'accent' }],
      [{ id: 'gep2-1', label: 'int face = 1;', detail: 'さいころを振っていない', code: true, tone: 'warning' }],
      [{ id: 'gep2-2', label: 'いつもフナ', detail: '目 6 のテストが不合格', tone: 'danger' }],
    ],
    edges: [['gep2-0', 'gep2-1'], ['gep2-1', 'gep2-2']],
  },
  ex1: {
    summary: '演習 1 の答えです。コンストラクターから public を外して外で new できないようにし、static のプロパティ Instance に、1 回だけ作った当番表を入れます。料理係と見回りが同じ 1 枚に書くので、月は料理係だけになります。',
    rows: [
      [{ id: 'ge1-0', label: 'DutyBoard() => Made++;', detail: 'private', code: true, tone: 'value' }],
      [{ id: 'ge1-1', label: 'public static DutyBoard Instance { get; } = new DutyBoard();', detail: '1 枚だけ', code: true, tone: 'accent' }],
      [{ id: 'ge1-2', label: '見回り: 月 → もう埋まっている', detail: '当番表を作った数: 1', code: true, tone: 'success' }],
    ],
    edges: [['ge1-0', 'ge1-1'], ['ge1-1', 'ge1-2']],
  },
  ex2: {
    summary: '演習 2 の答えです。釣り堀 FishingPond は、さいころをフィールド dice に入れて、Cast で振ります。テストでは FixedDice(1) と FixedDice(6) を渡して、フナとニジマスを確かめます。',
    rows: [
      [{ id: 'ge2-0', label: 'public FishingPond(IDice dice) => this.dice = dice;', detail: '引数で受け取る', code: true, tone: 'accent' }],
      [{ id: 'ge2-1', label: 'int face = dice.Roll();', detail: '受け取ったさいころを振る', code: true, tone: 'value' }],
      [{ id: 'ge2-2', label: 'テスト「目が 6 ならニジマス」: 合格', detail: 'FixedDice(6)', code: true, tone: 'success' }],
    ],
    edges: [['ge2-0', 'ge2-1'], ['ge2-1', 'ge2-2']],
  },
  unityInstance: {
    summary: 'Unity では、MonoBehaviour に static の Instance を持たせます。Awake で、まだ Instance がなければ自分を入れます。MonoBehaviour は new では作らず、ゲームオブジェクトに付けて作るので、private のコンストラクターの代わりに Awake で数を守ります。',
    rows: [
      [{ id: 'gui-0', label: 'public static SiteBook Instance { get; private set; }', detail: 'どこからでも', code: true, tone: 'accent' }],
      [{ id: 'gui-1', label: 'Awake: Instance = this;', detail: '1 冊目が入る', code: true, tone: 'value' }],
      [{ id: 'gui-2', label: 'SiteBook.Instance.Reserve(…)', detail: 'テントの色も\nここから読む', code: true, tone: 'neutral' }],
    ],
    edges: [['gui-0', 'gui-1'], ['gui-1', 'gui-2']],
  },
  unityDuplicate: {
    summary: '2 冊目のゲームオブジェクトが作られたときの扱いです。2 冊目の Awake は、もう Instance があるのを見て、自分のゲームオブジェクトを Destroy します。1 冊目と、その予約は残ります。',
    rows: [
      [{ id: 'gud-0', label: '2 冊目の Awake', detail: 'Instance != null && Instance != this', code: true, tone: 'warning' }],
      [
        { id: 'gud-1', label: 'Destroy(gameObject)', detail: '2 冊目は消える', code: true, tone: 'danger' },
        { id: 'gud-2', label: '1 冊目', detail: 'Instance のまま\n予約も残る', tone: 'success' },
      ],
    ],
    edges: [['gud-0', 'gud-1'], ['gud-0', 'gud-2']],
  },
  unityScenes: {
    summary: 'Unity のゲームは、場面(シーン)を切り替えながら進みます。新しい場面を読み込むと、前の場面の物はふつう全部消えます。DontDestroyOnLoad(gameObject) を呼んだ物は、消さずに残ります。一番上の階層のゲームオブジェクトにだけ効きます。',
    rows: [
      [
        { id: 'gus-0', label: '場面 A', detail: '予約帳・テント', tone: 'neutral' },
        { id: 'gus-1', label: '場面 B を読み込む', detail: 'A の物は消える', tone: 'warning' },
      ],
      [{ id: 'gus-2', label: 'DontDestroyOnLoad(gameObject)', detail: '予約帳だけ残す', code: true, tone: 'success' }],
    ],
    edges: [['gus-0', 'gus-1'], ['gus-1', 'gus-2']],
  },
  unityStale: {
    summary: '場面を閉じたあとに残る値の落とし穴です。static の Instance は、予約帳が消えても自分では null に戻りません。OnDestroy で null に戻します。戻さないと、Unity の == は null と答えますが、?. は壊れた物をそのまま使い、例外になります。',
    rows: [
      [{ id: 'gut-0', label: '予約帳が消える', detail: '場面を閉じた・Destroy', tone: 'neutral' }],
      [
        { id: 'gut-1', label: 'OnDestroy で null に戻す', detail: 'if (Instance == this)\nInstance = null;', code: false, tone: 'success' },
        { id: 'gut-2', label: '戻さない', detail: '== null は true\n?. は例外', tone: 'danger' },
      ],
    ],
    edges: [['gut-0', 'gut-1'], ['gut-0', 'gut-2']],
  },
  unityShot: {
    summary: '撮影した場面で押したキーと、画面の変わり方です。1 と 3 のキーで、左から 1 番目と 3 番目のテントがオレンジ色になりました。B のキーで作った 2 冊目は Awake で消え、赤い印が 1 つ付きました。',
    rows: [
      [
        { id: 'gush-0', label: '1・3 のキー', detail: 'SiteBook.Instance.Reserve', code: false, tone: 'accent' },
        { id: 'gush-1', label: 'B のキー', detail: '2 冊目を作る', tone: 'warning' },
      ],
      [
        { id: 'gush-2', label: '左から 1・3 番目がオレンジ', detail: '予約は 1 冊目に残る', tone: 'success' },
        { id: 'gush-3', label: '赤い印 1 つ', detail: 'Refused が 1', tone: 'danger' },
      ],
    ],
    edges: [['gush-0', 'gush-2'], ['gush-1', 'gush-3']],
  },
  unityScene: {
    summary: 'GamePatterns18Scene が作る物です。カメラ、地面、テント 4 張り、予約帳を作ります。予約帳は一番上の階層に作ります。1〜4 のキーでテントを予約し、B のキーで 2 冊目を作ろうとします。',
    rows: [
      [{ id: 'gun-0', label: 'GamePatterns18Scene', detail: 'Awake で場面を作る', code: true, tone: 'reference' }],
      [
        { id: 'gun-1', label: '1〜4 のキー', detail: 'テントを予約\nオレンジになる', tone: 'accent' },
        { id: 'gun-2', label: 'B のキー', detail: '2 冊目は消える\n赤い印が増える', tone: 'warning' },
      ],
    ],
    edges: [['gun-0', 'gun-1'], ['gun-0', 'gun-2']],
  },
} satisfies Diagrams;

// ---- 第19回 サービスロケーター ---------------------------------------------------------------------------

export const serviceLocatorDiagrams = {
  riverIntro: {
    summary: 'この回の題材の川下りです。カヌーが岩にぶつかる・急流に入る・ゴールするたびに、コントローラーを震わせます。強さは岩 3、急流 1、ゴール 5 です。',
    rows: [
      [
        { id: 'lri-0', label: '岩 Rock', detail: '強さ 3', tone: 'neutral' },
        { id: 'lri-1', label: '急流 Rapids', detail: '強さ 1', tone: 'neutral' },
        { id: 'lri-2', label: 'ゴール Goal', detail: '強さ 5', tone: 'neutral' },
      ],
      [{ id: 'lri-3', label: '震わせる係', detail: 'コントローラーを\nブルブルさせる', tone: 'value' }],
    ],
    edges: [['lri-0', 'lri-3'], ['lri-1', 'lri-3'], ['lri-2', 'lri-3']],
  },
  directProblem: {
    summary: 'direct.cs では、岩・急流・ゴールの 3 つのクラスが、震わせる係 PadRumble を PadRumble.Instance で直接使います。コントローラーのないパソコンで動かすと、最初の岩で止まりました。',
    rows: [
      [{ id: 'ldp-0', label: 'PadRumble.Instance.Shake(3)', detail: '3 か所に同じ書き方', code: true, tone: 'neutral' }],
      [{ id: 'ldp-1', label: 'コントローラーなし', detail: '例外を投げる', tone: 'warning' }],
      [{ id: 'ldp-2', label: '岩にぶつかった → ゲームが止まった', detail: 'コントローラーがつながっていません', code: false, tone: 'danger' }],
    ],
    edges: [['ldp-0', 'ldp-1'], ['ldp-1', 'ldp-2']],
  },
  directFix: {
    summary: 'コントローラーのない機械では、画面を揺らして代わりにしたいとします。3 つのクラスが PadRumble を名指ししているので、3 か所すべてを書き換えることになります。震わせる所が増えるほど、直す所も増えます。',
    rows: [
      [
        { id: 'ldf-0', label: 'Rock', detail: 'PadRumble を名指し', tone: 'warning' },
        { id: 'ldf-1', label: 'Rapids', detail: 'PadRumble を名指し', tone: 'warning' },
        { id: 'ldf-2', label: 'Goal', detail: 'PadRumble を名指し', tone: 'warning' },
      ],
      [{ id: 'ldf-3', label: '直す所: 3 か所', detail: '増えるほど増える', tone: 'danger' }],
    ],
    edges: [['ldf-0', 'ldf-3'], ['ldf-1', 'ldf-3'], ['ldf-2', 'ldf-3']],
  },
  promiseTag: {
    summary: '「何をするかの約束」と「誰がやるか」を分けます。約束は、係の名札のようなものです。「振動係」の名札を付けた人は、Shake(強さ) という仕事ができると約束します。中の人が、コントローラーでも画面でも、頼む側は名札だけを見て頼みます。C# では、この名札をインターフェースで書きます。',
    rows: [
      [{ id: 'lpt-0', label: 'interface IRumble', detail: '名札: Shake(強さ) ができる', code: true, tone: 'reference' }],
      [
        { id: 'lpt-1', label: 'PadRumble', detail: 'コントローラーで\nブルブル', tone: 'value' },
        { id: 'lpt-2', label: 'ScreenShake', detail: '画面を揺らす', tone: 'value' },
      ],
    ],
    edges: [['lpt-0', 'lpt-1'], ['lpt-0', 'lpt-2']],
  },
  deskShape: {
    summary: '案内所 Services は static クラスです。Provide で振動係を登録し、Rumble で今の振動係を返します。まだ登録がないときは、例外を投げて知らせます。',
    rows: [
      [{ id: 'lds-0', label: 'Services.Provide(new PadRumble())', detail: '始めるときに 1 か所で登録', code: true, tone: 'accent' }],
      [{ id: 'lds-1', label: 'static class Services', detail: '今の振動係を覚える', code: true, tone: 'reference' }],
      [{ id: 'lds-2', label: 'Services.Rumble.Shake(3)', detail: '岩・急流・ゴールが頼む', code: true, tone: 'value' }],
    ],
    edges: [['lds-0', 'lds-1'], ['lds-1', 'lds-2']],
  },
  locatorResult: {
    summary: 'locator.cs の結果です。コントローラーのない機械では、登録する 1 行を ScreenShake に変えただけで、3 つの出来事がすべて画面の揺れになりました。岩・急流・ゴールのクラスは書き換えていません。',
    rows: [
      [
        { id: 'llr-0', label: 'Provide(new PadRumble())', detail: '→ ブルブル(強さ 3)', code: true, tone: 'value' },
        { id: 'llr-1', label: 'Provide(new ScreenShake())', detail: '→ 画面がゆれた(強さ 3)', code: true, tone: 'value' },
      ],
      [{ id: 'llr-2', label: '書き換えた所: 1 行', detail: 'direct.cs は 3 か所', tone: 'success' }],
    ],
    edges: [['llr-0', 'llr-2'], ['llr-1', 'llr-2']],
  },
  locatorIdea: {
    summary: 'サービスロケーターは、約束(インターフェース)・担当(約束を守るクラス)・案内所の 3 つに分ける形です。使う側は案内所に今の担当を聞いて頼み、担当が誰かは登録する所だけが知っています。',
    rows: [
      [
        { id: 'lli-0', label: '約束', detail: 'IRumble', code: false, tone: 'reference' },
        { id: 'lli-1', label: '担当', detail: 'PadRumble など', tone: 'value' },
        { id: 'lli-2', label: '案内所', detail: 'Services', tone: 'accent' },
      ],
      [{ id: 'lli-3', label: '使う側は案内所に聞く', detail: '担当を名指ししない', tone: 'success' }],
    ],
    edges: [['lli-0', 'lli-3'], ['lli-1', 'lli-3'], ['lli-2', 'lli-3']],
  },
  missingRuntime: {
    summary: 'missing.cs の結果です。振動係を登録し忘れても、コンパイルは通ります。動かして、岩が最初に頼んだときに、はじめて「振動係が登録されていません」と分かりました。',
    rows: [
      [{ id: 'lmr-0', label: 'Provide を書き忘れた', detail: 'コンパイルは通る', tone: 'neutral' }],
      [{ id: 'lmr-1', label: '岩にぶつかった', detail: 'Services.Rumble を聞く', tone: 'warning' }],
      [{ id: 'lmr-2', label: 'ゲームが止まった', detail: '振動係が登録されていません', tone: 'danger' }],
    ],
    edges: [['lmr-0', 'lmr-1'], ['lmr-1', 'lmr-2']],
  },
  missingChoices: {
    summary: '登録がないときの決め方は 3 つあります。null を返して頼む側に任せる、案内所がその場で止める(missing.cs)、何もしない代役を返す、です。null を返すと、頼む所すべてで null を確かめることになります。',
    rows: [
      [
        { id: 'lmc-0', label: 'null を返す', detail: '頼む所すべてで\n確かめる', tone: 'warning' },
        { id: 'lmc-1', label: 'その場で止める', detail: 'すぐ気付く\nゲームは止まる', tone: 'neutral' },
        { id: 'lmc-2', label: '何もしない代役', detail: '止まらない\n気付きにくい', tone: 'value' },
      ],
    ],
  },
  nullObject: {
    summary: 'null-object.cs では、案内所に、はじめから何もしない振動係 NoRumble を入れておきます。NoRumble も約束 IRumble を守るので、頼む側は違いに気付かず、ゲームは止まりません。',
    rows: [
      [{ id: 'lno-0', label: 'Rumble { get; private set; } = new NoRumble();', detail: 'はじめから代役', code: true, tone: 'accent' }],
      [{ id: 'lno-1', label: 'NoRumble.Shake', detail: '何もしない\n回数だけ数える', code: false, tone: 'value' }],
      [{ id: 'lno-2', label: '3 つの出来事を全部進めた', detail: '受けた頼み: 3 回', tone: 'success' }],
    ],
    edges: [['lno-0', 'lno-1'], ['lno-1', 'lno-2']],
  },
  nullObjectWarn: {
    summary: '何もしない代役は、登録し忘れても静かに進んでしまうので、忘れたことに気付きにくくなります。代役に、受けた頼みの数を数えさせておくと、0 でないことで忘れに気付けます。',
    rows: [
      [
        { id: 'lnw-0', label: 'わざと登録しない', detail: '体験版・テスト', tone: 'success' },
        { id: 'lnw-1', label: 'うっかり忘れた', detail: '静かに進む', tone: 'warning' },
      ],
      [{ id: 'lnw-2', label: '受けた頼みを数える', detail: 'NoRumble.Calls', code: false, tone: 'value' }],
    ],
    edges: [['lnw-0', 'lnw-2'], ['lnw-1', 'lnw-2']],
  },
  nullObjectName: {
    summary: '何もしない代役のように、null の代わりに置く「何もしないけれど、約束は守る物」を Null Object と呼びます。頼む側は null を確かめなくて済みます。',
    rows: [
      [{ id: 'lnn-0', label: 'Null Object', detail: '約束は守る\n仕事は何もしない', tone: 'reference' }],
      [{ id: 'lnn-1', label: '頼む側', detail: 'null を確かめない', tone: 'success' }],
    ],
    edges: [['lnn-0', 'lnn-1']],
  },
  wrapShape: {
    summary: 'logged.cs の記録係 LoggedRumble は、中に別の振動係を持ちます。頼まれたら記録を 1 行残し、中の振動係にそのまま頼みます。約束 IRumble を守るので、案内所に登録し直すだけで使えます。',
    rows: [
      [{ id: 'lws-0', label: 'Provide(new LoggedRumble(Services.Rumble))', detail: '今の係を包む', code: true, tone: 'accent' }],
      [{ id: 'lws-1', label: 'LoggedRumble', detail: 'Log.Add(…)', code: false, tone: 'value' }],
      [{ id: 'lws-2', label: '中の PadRumble', detail: 'いつもどおり震わせる', tone: 'neutral' }],
    ],
    edges: [['lws-0', 'lws-1'], ['lws-1', 'lws-2']],
  },
  testSwap: {
    summary: 'test.cs では、振動係を「頼まれた強さを書き留めるだけの係」RecordingRumble に差し替えます。本物のコントローラーがなくても、岩 3・急流 1・ゴール 5 の決まりを確かめられます。',
    rows: [
      [{ id: 'lts-0', label: 'Services.Provide(recorder)', detail: 'テスト用の係', code: true, tone: 'accent' }],
      [{ id: 'lts-1', label: '書き留めた強さ: 3, 1, 5', detail: 'Strengths', code: true, tone: 'value' }],
      [{ id: 'lts-2', label: '合格', detail: 'コントローラー不要', tone: 'success' }],
    ],
    edges: [['lts-0', 'lts-1'], ['lts-1', 'lts-2']],
  },
  weakHidden: {
    summary: 'サービスロケーターの弱点です。岩のクラスを new Rock() で作るとき、振動係が要ることは引数からは見えません。中のコードを読んで、Services.Rumble を探すことになります。',
    rows: [
      [{ id: 'lwh-0', label: 'new Rock()', detail: '何に頼るか見えない', code: true, tone: 'warning' }],
      [{ id: 'lwh-1', label: 'Hit の中で Services.Rumble', detail: '読まないと分からない', tone: 'warning' }],
    ],
    edges: [['lwh-0', 'lwh-1']],
  },
  passInCompare: {
    summary: 'pass-in.cs の、引数で渡す形との比べです。new Rock(rumble) なら、振動係が要ることが引数に見えます。渡し忘れはコンパイルのときに分かります。その代わり、川・岩・急流・ゴールと、渡す道をすべて書きます。',
    rows: [
      [
        { id: 'lpc-0', label: '案内所に聞く', detail: 'new Rock()\n忘れは動かして分かる', tone: 'neutral' },
        { id: 'lpc-1', label: '引数で渡す', detail: 'new Rock(rumble)\n忘れはコンパイルで分かる', tone: 'value' },
      ],
      [
        { id: 'lpc-2', label: '渡す道は書かない', detail: 'どこからでも聞ける', tone: 'neutral' },
        { id: 'lpc-3', label: '渡す道を全部書く', detail: 'River → Rock …', tone: 'neutral' },
      ],
    ],
    edges: [['lpc-0', 'lpc-2'], ['lpc-1', 'lpc-3']],
  },
  fromLesson18: {
    summary: '第18回のシングルトンの困りごとのうち、サービスロケーターで直るのは「差し替えられない」です。案内所に別の係を登録できるからです。「どこからでも使える」は残るので、「追えない」と「順番に頼る」(登録より先に頼む)は残ります。',
    rows: [
      [
        { id: 'll18-0', label: '差し替えられない', detail: '直る\n別の係を登録できる', tone: 'success' },
        { id: 'll18-1', label: '追えない', detail: '残る\nどこからでも聞ける', tone: 'warning' },
        { id: 'll18-2', label: '順番に頼る', detail: '残る\n登録より先に頼むと困る', tone: 'warning' },
      ],
    ],
  },
  whenNot: {
    summary: 'サービスロケーターを使わないほうがよい場面です。使う所が少なく引数で渡せるとき、特定の場面だけで使う物、担当を替える予定がないときです。何でも案内所に入れると、どこからでも使える物が増え、第18回の困りごとが戻ってきます。',
    rows: [
      [
        { id: 'lwn-0', label: '引数で渡せる', detail: '使う所が少ない', tone: 'neutral' },
        { id: 'lwn-1', label: '一部の場面だけで使う', detail: 'どこからでもは要らない', tone: 'neutral' },
      ],
      [{ id: 'lwn-2', label: '替える予定がない', detail: '約束を分ける手間だけ増える', tone: 'warning' }],
    ],
  },
  ex1: {
    summary: '演習 1 の答えです。NoCamera は約束 ICamera を守り、Snap では写真を撮らずに Calls を 1 増やします。案内所 Services の Camera には、はじめから new NoCamera() を入れておきます。',
    rows: [
      [{ id: 'le1-0', label: 'class NoCamera : ICamera', detail: '約束を守る', code: true, tone: 'accent' }],
      [{ id: 'le1-1', label: 'public void Snap(string scene) => Calls++;', detail: '何もしないで数える', code: true, tone: 'value' }],
      [{ id: 'le1-2', label: '何もしない写真係が受けた頼み: 2 回', detail: '滝の前・ゴール', code: true, tone: 'success' }],
    ],
    edges: [['le1-0', 'le1-1'], ['le1-1', 'le1-2']],
  },
  ex2: {
    summary: '演習 2 の答えです。LoggedCamera の Snap は、場面の名前を Log に足してから、中の写真係 inner の Snap を呼びます。3 つの場面がパシャと撮られ、記録にも 3 つ残ります。',
    rows: [
      [{ id: 'le2-0', label: 'Log.Add(scene);', detail: '記録を残す', code: true, tone: 'accent' }],
      [{ id: 'le2-1', label: 'inner.Snap(scene);', detail: '中の係に頼む', code: true, tone: 'value' }],
      [{ id: 'le2-2', label: '記録: 滝の前・つり橋の下・ゴール', detail: 'パシャも 3 回', code: true, tone: 'success' }],
    ],
    edges: [['le2-0', 'le2-1'], ['le2-1', 'le2-2']],
  },
  unityDesk: {
    summary: 'この回の Unity の場面の案内所です。音を鳴らす約束 ISoundPlayer、本物の AudioSoundPlayer、何もしない代役 SilentSoundPlayer を作り、案内所 Services には、はじめから代役を入れておきます。',
    rows: [
      [{ id: 'lud-0', label: 'interface ISoundPlayer', detail: 'Play(name)', code: true, tone: 'reference' }],
      [
        { id: 'lud-1', label: 'AudioSoundPlayer', detail: 'AudioSource で鳴らす', tone: 'value' },
        { id: 'lud-2', label: 'SilentSoundPlayer', detail: '鳴らさず数える', tone: 'neutral' },
      ],
      [{ id: 'lud-3', label: 'Services.Sound', detail: 'はじめは代役', code: true, tone: 'accent' }],
    ],
    edges: [['lud-0', 'lud-1'], ['lud-0', 'lud-2'], ['lud-1', 'lud-3'], ['lud-2', 'lud-3']],
  },
  unityAudio: {
    summary: '本物の音の係は、AudioSource(音を出す部品)の PlayOneShot で、作っておいた音 AudioClip を 1 回鳴らします。この回では、880 Hz で 0.3 秒の「ちりん」を、AudioClip.Create と SetData でその場で作ります。',
    rows: [
      [{ id: 'lua-0', label: 'AudioClip.Create("Chime", 13230, 1, 44100, false)', detail: '0.3 秒・1 チャンネル', code: true, tone: 'neutral' }],
      [{ id: 'lua-1', label: 'chime.SetData(samples, 0)', detail: '-1〜1 の値を入れる', code: true, tone: 'neutral' }],
      [{ id: 'lua-2', label: 'source.PlayOneShot(clip, 1f)', detail: '1 回鳴らす', code: true, tone: 'value' }],
    ],
    edges: [['lua-0', 'lua-1'], ['lua-1', 'lua-2']],
  },
  unitySwap: {
    summary: '鈴は Services.Sound に頼むだけで、誰が鳴らすかを知りません。M のキーで、案内所の登録を本物と代役の間で入れ替えます。鈴のコードは同じまま、鳴るか鳴らないかが変わります。',
    rows: [
      [{ id: 'lus-0', label: 'Space: Services.Sound.Play("ちりん")', detail: '鈴は揺れる', code: true, tone: 'accent' }],
      [
        { id: 'lus-1', label: '本物', detail: '鳴る・緑の印', tone: 'success' },
        { id: 'lus-2', label: '代役', detail: '鳴らない・灰の印', tone: 'neutral' },
      ],
    ],
    edges: [['lus-0', 'lus-1'], ['lus-0', 'lus-2']],
  },
  unityStatic: {
    summary: '案内所は static なので、場面が消えても登録は残ります。消えた AudioSource を指す係を残すと、次に頼んだときに例外になります。場面の OnDestroy で、自分が登録した係なら代役に戻します。第18回の Instance を null に戻すのと同じ注意です。',
    rows: [
      [{ id: 'lut-0', label: '場面が消える', detail: 'AudioSource も消える', tone: 'neutral' }],
      [
        { id: 'lut-1', label: 'OnDestroy で代役に戻す', detail: 'Services.Provide(null)', code: false, tone: 'success' },
        { id: 'lut-2', label: '戻さない', detail: '頼むと例外', tone: 'danger' },
      ],
    ],
    edges: [['lut-0', 'lut-1'], ['lut-0', 'lut-2']],
  },
  unityScene: {
    summary: 'GamePatterns19Scene が作る物です。カメラ、鈴、スピーカーを作り、本物の音の係を案内所に登録します。Space で鳴らし、M で本物と代役を入れ替えます。',
    rows: [
      [{ id: 'lun-0', label: 'GamePatterns19Scene', detail: 'Awake で場面を作り登録する', code: true, tone: 'reference' }],
      [
        { id: 'lun-1', label: 'Space', detail: '鈴を鳴らす', tone: 'accent' },
        { id: 'lun-2', label: 'M', detail: '本物と代役を入れ替える', tone: 'accent' },
      ],
    ],
    edges: [['lun-0', 'lun-1'], ['lun-0', 'lun-2']],
  },
} satisfies Diagrams;

// ---- 19 回の振り返り(第19回の最後に置く) ----------------------------------------------------------------

export const reviewDiagrams = {
  loop: {
    summary: '第1〜3回は、ゲームが毎フレーム動く仕組みです。機械で速さが変わる困りごとにはゲームループ、物ごとの動きを足すたびにループを書き換える困りごとには毎フレームの更新、描きかけの絵がちらつく困りごとには二重バッファーを選びました。',
    rows: [
      [
        { id: 'rv1-0', label: '機械で速さが変わる', detail: '→ 第1回 ゲームループ', tone: 'neutral' },
        { id: 'rv1-1', label: '物を足すたびループを直す', detail: '→ 第2回 毎フレームの更新', tone: 'neutral' },
        { id: 'rv1-2', label: '描きかけがちらつく', detail: '→ 第3回 二重バッファー', tone: 'neutral' },
      ],
    ],
  },
  input: {
    summary: '第4〜7回は、入力と出来事の扱い方です。キーを付け替えたい・取り消したいならコマンド、旗の組み合わせが増えすぎるなら状態、知らせる相手を足したいなら観察者、知らせる時を後にずらしたいならイベントキューを選びました。',
    rows: [
      [
        { id: 'rv2-0', label: 'キーの付け替え・取り消し', detail: '→ 第4回 コマンド', tone: 'neutral' },
        { id: 'rv2-1', label: '旗が増えすぎる', detail: '→ 第5回 状態', tone: 'neutral' },
      ],
      [
        { id: 'rv2-2', label: '知らせる相手を足したい', detail: '→ 第6回 観察者', tone: 'neutral' },
        { id: 'rv2-3', label: '知らせる時をずらしたい', detail: '→ 第7回 イベントキュー', tone: 'neutral' },
      ],
    ],
  },
  build: {
    summary: '第8〜12回は、物の組み立て方と、動きをデータで書く方法です。大きくなったクラスはコンポーネント、種類ごとのクラスが増えるなら型オブジェクト、似た物を作るならプロトタイプ、決まりを 1 か所で守るならサブクラス・サンドボックス、動きを命令の並びで書くならバイトコードを選びました。',
    rows: [
      [
        { id: 'rv3-0', label: 'クラスが大きくなる', detail: '→ 第8回 コンポーネント', tone: 'neutral' },
        { id: 'rv3-1', label: '種類のクラスが増える', detail: '→ 第9回 型オブジェクト', tone: 'neutral' },
        { id: 'rv3-2', label: '似た物を作る', detail: '→ 第10回 プロトタイプ', tone: 'neutral' },
      ],
      [
        { id: 'rv3-3', label: '決まりを 1 か所で守る', detail: '→ 第11回 サブクラス・サンドボックス', tone: 'neutral' },
        { id: 'rv3-4', label: '動きをデータで書く', detail: '→ 第12回 バイトコード', tone: 'neutral' },
      ],
    ],
  },
  many: {
    summary: '第13〜17回は、同じ物をたくさん扱う方法です。同じ値が多いならフライウェイト、作っては捨てるならオブジェクトプール、読む順がばらばらならデータの局所性、同じ計算をくり返すならダーティフラグ、全部と比べているなら空間分割を選びました。',
    rows: [
      [
        { id: 'rv4-0', label: '同じ値がたくさん', detail: '→ 第13回 フライウェイト', tone: 'neutral' },
        { id: 'rv4-1', label: '作っては捨てる', detail: '→ 第14回 オブジェクトプール', tone: 'neutral' },
        { id: 'rv4-2', label: '読む順がばらばら', detail: '→ 第15回 データの局所性', tone: 'neutral' },
      ],
      [
        { id: 'rv4-3', label: '同じ計算をくり返す', detail: '→ 第16回 ダーティフラグ', tone: 'neutral' },
        { id: 'rv4-4', label: '全部と比べている', detail: '→ 第17回 空間分割', tone: 'neutral' },
      ],
    ],
  },
  shared: {
    summary: '第18〜19回は、あちこちから使う物の置き場所です。1 つしかない物にはシングルトンがありますが、まず引数で渡すことを考えます。担当を替えたいなら、サービスロケーターで約束と担当を分けます。',
    rows: [
      [
        { id: 'rv5-0', label: '1 つしかない物', detail: '→ 第18回 シングルトン\n(まず引数で渡す)', tone: 'neutral' },
        { id: 'rv5-1', label: '担当を替えたい', detail: '→ 第19回 サービスロケーター', tone: 'value' },
      ],
    ],
  },
  rule: {
    summary: '19 回を通した選び方です。まず困りごとを動かして確かめ、数えて比べます。困りごとがなければ、パターンを使いません。使ったら、困りごとが直ったことを、もう一度動かして確かめます。',
    rows: [
      [{ id: 'rv6-0', label: '困りごとを動かして確かめる', detail: '数えて比べる', tone: 'accent' }],
      [
        { id: 'rv6-1', label: '困りごとがない', detail: 'パターンは使わない', tone: 'neutral' },
        { id: 'rv6-2', label: '困りごとがある', detail: '合うパターンで直す', tone: 'value' },
      ],
      [{ id: 'rv6-3', label: '直ったことを確かめる', detail: 'もう一度動かす', tone: 'success' }],
    ],
    edges: [['rv6-0', 'rv6-1'], ['rv6-0', 'rv6-2'], ['rv6-2', 'rv6-3']],
  },
} satisfies Diagrams;
