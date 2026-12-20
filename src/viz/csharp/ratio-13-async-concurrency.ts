import type { ConceptDiagram } from '../reference/concept-diagram';

export const awaitDiagrams = {
  whatToKeep: {
    summary: '修理を途中で離れるなら、4 つのことを残します。このページでは、残す物を左上から順に見ていきます。',
    rows: [
      [{ id: 'stop', label: '部品を待つ間、修理を離れる', tone: 'reference' }],
      [{ id: 'q1', label: '次はどの手順？' }, { id: 'q2', label: '手元の値は？' }],
      [{ id: 'a1', label: '手順の番号', detail: '手順 2 から', tone: 'value' }, { id: 'a2', label: '変数', detail: '工賃は 500 円', tone: 'value' }],
      [{ id: 'q3', label: 'どこで続ける？' }, { id: 'q4', label: 'だれの修理？' }],
      [{ id: 'a3', label: '続きを動かす場所', detail: '受付箱', tone: 'success' }, { id: 'a4', label: '持ち歩く値', detail: '受付番号', tone: 'success' }],
    ],
    edges: [['stop', 'q1'], ['stop', 'q2'], ['q1', 'a1'], ['q2', 'a2'], ['q3', 'a3'], ['q4', 'a4']],
  },
  resumeTimeline: {
    summary: '上の例を、時間の順に並べました。係員が離れている間に店長の仕事が進み、合図の後で係員の続きが動きます。',
    rows: [
      [{ id: 'a1', label: '係員', detail: '部品を頼む', tone: 'value' }, { id: 'b1', label: '店長', detail: '修理を任せた', tone: 'reference' }],
      [{ id: 'a2', label: '修理を離れる', detail: 'await', code: true }, { id: 'b2', label: '別の自転車を見る' }],
      [{ id: 'a3', label: '部品を待っている' }, { id: 'b3', label: '部品を渡す', detail: 'SetResult', code: true }],
      [{ id: 'a4', label: 'チェーンを付ける', tone: 'success' }, { id: 'b4', label: '代金を待つ' }],
      [{ id: 'a5', label: '代金を返す', detail: '1700 円', tone: 'success' }, { id: 'b5', label: '代金を受け取る', detail: '1700 円', tone: 'success' }],
    ],
    edges: [['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3'], ['a3', 'a4'], ['b3', 'a4'], ['b3', 'b4'], ['a4', 'a5'], ['b4', 'b5']],
  },
  split: {
    summary: '1 つのメソッドが、await を境に 2 つの手順に分かれます。fee は両方の手順で使うので、メモに残します。',
    rows: [
      [{ id: 'method', label: '書いたコード', detail: 'RepairAsync', code: true, tone: 'reference' }],
      [{ id: 'one', label: '手順 1', detail: 'await より前' }, { id: 'two', label: '手順 2', detail: 'await より後' }],
      [{ id: 'o1', label: '工賃を決める', detail: 'fee = 500', code: true }, { id: 't1', label: '部品を受け取る', detail: 'part', code: true }],
      [{ id: 'o2', label: '部品を頼む' }, { id: 't2', label: '工賃を使って計算する', detail: 'fee + 1200', code: true }],
      [{ id: 'memo', label: 'メモに残す', detail: '次の手順の番号と、fee', tone: 'value' }],
    ],
    edges: [['method', 'one'], ['method', 'two'], ['one', 'o1'], ['two', 't1'], ['o1', 'o2'], ['t1', 't2'], ['o2', 'memo'], ['t2', 'memo']],
  },
  awaiter: {
    summary: '待つための窓口には、3 つの役目があります。終わったかを見て、まだなら続きを登録し、最後に結果を取り出します。',
    rows: [
      [{ id: 'task', label: '待つ相手', detail: 'Task<string>', code: true, tone: 'reference' }],
      [{ id: 'get', label: '待つための窓口を出す', detail: 'GetAwaiter()', code: true }],
      [{ id: 'done', label: '1. もう終わったか', detail: 'IsCompleted', code: true, tone: 'value' }],
      [{ id: 'on', label: '2. まだなら続きを登録', detail: 'OnCompleted', code: true, tone: 'value' }],
      [{ id: 'result', label: '3. 終わった後に取り出す', detail: 'GetResult()', code: true, tone: 'value' }],
      [{ id: 'ok', label: '成功していれば', detail: '結果を返す', tone: 'success' }, { id: 'ng', label: '失敗していれば', detail: '例外を投げる', tone: 'danger' }],
    ],
    edges: [['task', 'get'], ['get', 'done'], ['done', 'on'], ['on', 'result'], ['result', 'ok'], ['result', 'ng']],
  },
  ready: {
    summary: '棚にある部品なら、呼んだ側へ戻る前に取り付けまで進みます。まだ届いていなければ、先に戻ります。',
    rows: [
      [{ id: 'a0', label: 'ベル', detail: 'もう棚にある', tone: 'success' }, { id: 'b0', label: 'ライト', detail: 'まだ届いていない', tone: 'reference' }],
      [{ id: 'a1', label: '部品を頼んだ' }, { id: 'b1', label: '部品を頼んだ' }],
      [{ id: 'a2', label: '止まらずに付ける' }, { id: 'b2', label: '呼んだ側へ戻る' }],
      [{ id: 'a3', label: '呼んだ側へ戻る' }, { id: 'b3', label: '合図で続きが動く' }],
      [{ id: 'a4', label: '戻ったとき', detail: '完了している', tone: 'success' }, { id: 'b4', label: '最後に付ける' }],
    ],
    edges: [['a0', 'a1'], ['b0', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3'], ['a3', 'a4'], ['b3', 'b4']],
  },
  oneWindow: {
    summary: '画面を直せるのは画面の係だけです。ほかの係員は、直したい内容を紙に書いて受付箱へ入れます。',
    rows: [
      [{ id: 'other', label: 'ほかの係員', detail: '「終わりました」と出したい' }],
      [{ id: 'direct', label: '画面を直接直す', detail: '約束違反', tone: 'danger' }, { id: 'post', label: '紙に書いて入れる', detail: 'Post', code: true, tone: 'success' }],
      [{ id: 'error', label: '例外になることがある', tone: 'danger' }, { id: 'box', label: '受付箱', detail: '順番を待つ', tone: 'value' }],
      [{ id: 'ui', label: '画面の係が、紙を 1 枚ずつ取り出す', tone: 'reference' }],
      [{ id: 'screen', label: '画面', detail: '終わりました', tone: 'success' }],
    ],
    edges: [['other', 'direct'], ['other', 'post'], ['direct', 'error'], ['post', 'box'], ['box', 'ui'], ['ui', 'screen']],
  },
  whereBox: {
    summary: '受付箱があるかどうかは、アプリの種類で違います。コンソールアプリには、初めは受付箱がありません。',
    rows: [
      [{ id: 'app', label: 'await で止まる。受付箱はある？' }],
      [{ id: 'yes', label: 'ある', detail: 'Windows Forms\nWPF' }, { id: 'no', label: '初めはない', detail: 'コンソール\nASP.NET Core' }],
      [{ id: 'keep', label: 'その箱を控えておく', tone: 'value' }, { id: 'none', label: '箱なしで待つ' }],
      [{ id: 'back', label: '続きは', detail: '画面の係が動かす', tone: 'success' }, { id: 'any', label: '続きは', detail: 'どの係員が動かすか\n決まっていない', tone: 'reference' }],
    ],
    edges: [['app', 'yes'], ['app', 'no'], ['yes', 'keep'], ['no', 'none'], ['keep', 'back'], ['none', 'any']],
  },
  boxOrder: {
    summary: '上の例の流れです。部品が届くと、続きは紙になって受付箱に入ります。係が取り出したときに動きます。',
    rows: [
      [{ id: 'arrive', label: '部品が届く', detail: 'SetResult', code: true, tone: 'reference' }],
      [{ id: 'paper', label: '続きを書いた紙', detail: '「ベルを付ける」' }],
      [{ id: 'box', label: '受付箱', detail: '1 枚', tone: 'value' }],
      [{ id: 'run', label: '係が紙を取り出す', detail: 'RunAll', code: true }],
      [{ id: 'empty', label: '受付箱', detail: '0 枚', tone: 'value' }, { id: 'do', label: '続きが動く', detail: 'ベルを付けた', tone: 'success' }],
    ],
    edges: [['arrive', 'paper'], ['paper', 'box'], ['box', 'run'], ['run', 'empty'], ['run', 'do']],
  },
  noBox: {
    summary: '受付箱がないときに起こりうる、2 つの動き方です。どちらになるかに頼らず、順番が要るなら await で待ちます。',
    rows: [
      [{ id: 'set', label: '合図を出す', detail: 'SetResult', code: true, tone: 'reference' }],
      [{ id: 'a', label: '合図を出した側が', detail: '続きも動かす' }, { id: 'b', label: '別の係員が', detail: '続きを動かす' }],
      [{ id: 'a1', label: '続きが戻ってから', detail: '合図の次の行へ' }, { id: 'b1', label: '続きと次の行が', detail: '同じ頃に進む' }],
      [{ id: 'wait', label: '順番が要るなら、その Task を await する', tone: 'success' }],
    ],
    edges: [['set', 'a'], ['set', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'wait'], ['b1', 'wait']],
  },
  moveWork: {
    summary: 'ConfigureAwait(false) が効くのは、止まった後の続きです。待つ前の重い計算は、画面の係が動かしたままです。',
    rows: [
      [{ id: 'a', label: 'したいこと', detail: '重い計算を\n画面の係から離す', tone: 'reference' }, { id: 'b', label: 'したいこと', detail: '続きを受付箱へ\n戻さない', tone: 'reference' }],
      [{ id: 'a1', label: '使う道具', detail: 'Task.Run', code: true, tone: 'value' }, { id: 'b1', label: '使う道具', detail: 'ConfigureAwait\n(false)', code: true, tone: 'value' }],
      [{ id: 'a2', label: '計算', detail: '別の係員が動かす' }, { id: 'b2', label: '待つ前の計算', detail: '画面の係のまま', tone: 'danger' }],
      [{ id: 'a3', label: '計算の間の画面', detail: '動ける', tone: 'success' }, { id: 'b3', label: '止まった後の続き', detail: '受付箱の外', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3']],
  },
  everyAwait: {
    summary: '共用の部品で、1 つ目の await だけに付けた場合です。1 つ目が止まらないと、2 つ目で受付箱へ戻ります。',
    rows: [
      [{ id: 'call', label: '受付箱の係が、共用の部品を呼ぶ', tone: 'reference' }],
      [{ id: 'one', label: '1 つ目の await', detail: 'ConfigureAwait(false)', code: true }],
      [{ id: 'a', label: 'もう終わっていた', detail: '止まらない' }, { id: 'b', label: 'まだだった', detail: '止まる' }],
      [{ id: 'a1', label: 'その先も', detail: '受付箱の係が動かす' }, { id: 'b1', label: 'その先は', detail: '受付箱の外' }],
      [{ id: 'a2', label: '2 つ目で止まると', detail: '受付箱へ戻る', tone: 'danger' }, { id: 'b2', label: '2 つ目で止まると', detail: '受付箱へ戻らない', tone: 'success' }],
    ],
    edges: [['call', 'one'], ['one', 'a'], ['one', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  whoUses: {
    summary: '続きで画面を触るかどうかで決めます。受付箱がないアプリでは、どちらで書いても行き先は変わりません。',
    rows: [
      [{ id: 'ask', label: '続きのコードは、どこで使う？' }],
      [{ id: 'screen', label: '画面のあるアプリ', detail: '続きで文字を出す' }, { id: 'lib', label: '共用の部品', detail: 'いろいろなアプリ\nから呼ばれる' }],
      [{ id: 'need', label: '画面の係が要る' }, { id: 'free', label: '画面を触らない', detail: 'どの係員でもよい' }],
      [{ id: 'plain', label: 'そのまま待つ', detail: 'await task', code: true, tone: 'success' }, { id: 'false', label: '戻らなくてよい', detail: 'ConfigureAwait\n(false)', code: true, tone: 'value' }],
    ],
    edges: [['ask', 'screen'], ['ask', 'lib'], ['screen', 'need'], ['lib', 'free'], ['need', 'plain'], ['free', 'false']],
  },
  boardOrTag: {
    summary: '黒板は 1 枚なので、後から来た B-2 に書き換わります。名札は修理の流れごとに別なので、A-1 のまま残ります。',
    rows: [
      [{ id: 'a', label: 'A-1 の修理', tone: 'reference' }, { id: 'b', label: 'B-2 の修理', tone: 'reference' }],
      [{ id: 'ta', label: '自分の名札', detail: 'A-1', tone: 'value' }, { id: 'tb', label: '自分の名札', detail: 'B-2', tone: 'value' }],
      [{ id: 'wa', label: '先に黒板へ書く', detail: 'A-1' }, { id: 'wb', label: '後から黒板へ書く', detail: 'B-2' }],
      [{ id: 'board', label: '1 枚の黒板', detail: 'B-2 だけが残る', tone: 'danger' }],
      [{ id: 'ra', label: 'A-1 が続きで読む', detail: '黒板 B-2\n名札 A-1' }, { id: 'rb', label: 'B-2 が続きで読む', detail: '黒板 B-2\n名札 B-2' }],
    ],
    edges: [['a', 'ta'], ['b', 'tb'], ['ta', 'wa'], ['tb', 'wb'], ['wa', 'board'], ['wb', 'board'], ['board', 'ra'], ['board', 'rb']],
  },
  bagOrPlace: {
    summary: '名前は似ていますが、役目が違います。ConfigureAwait(false) が外すのは行き先だけで、荷物は付いていきます。',
    rows: [
      [{ id: 'await', label: 'await で止まる' }],
      [{ id: 'ec', label: '持ち歩く荷物', detail: 'Execution\nContext', code: true, tone: 'value' }, { id: 'sc', label: '続きの行き先', detail: 'Synchronization\nContext', code: true, tone: 'reference' }],
      [{ id: 'e1', label: '中身', detail: 'AsyncLocal の値' }, { id: 's1', label: 'たとえると', detail: '受付箱' }],
      [{ id: 'cfg', label: 'ConfigureAwait(false) を付けると' }],
      [{ id: 'e2', label: '荷物', detail: 'そのまま付いていく', tone: 'success' }, { id: 's2', label: '行き先', detail: '受付箱を使わない', tone: 'danger' }],
    ],
    edges: [['await', 'ec'], ['await', 'sc'], ['ec', 'e1'], ['sc', 's1'], ['e1', 'cfg'], ['s1', 'cfg'], ['cfg', 'e2'], ['cfg', 's2']],
  },
  tagReturn: {
    summary: 'async の付いたメソッドで名札を替えても、呼んだ側は元のままです。普通のメソッドで替えると、呼んだ側も変わります。',
    rows: [
      [{ id: 'caller', label: '呼ぶ側の名札', detail: '店長', tone: 'value' }],
      [{ id: 'async', label: 'async メソッド' }, { id: 'plain', label: '普通のメソッド' }],
      [{ id: 'copy', label: '受け取った名札', detail: '店長' }, { id: 'same', label: '同じ名札を使う', detail: '店長' }],
      [{ id: 'c2', label: '中で替える', detail: 'A-1' }, { id: 's2', label: '中で替える', detail: '係員' }],
      [{ id: 'r1', label: '戻った後の呼ぶ側', detail: '店長', tone: 'success' }, { id: 'r2', label: '戻った後の呼ぶ側', detail: '係員', tone: 'danger' }],
    ],
    edges: [['caller', 'async'], ['caller', 'plain'], ['async', 'copy'], ['plain', 'same'], ['copy', 'c2'], ['same', 's2'], ['c2', 'r1'], ['s2', 'r2']],
  },
  sharedInside: {
    summary: '名札に List を入れた場合です。名札が分かれても指す一覧は 1 つなので、足した物が呼ぶ側からも見えます。',
    rows: [
      [{ id: 'p', label: '呼ぶ側の名札', tone: 'reference' }, { id: 'c', label: '呼ばれた側の名札', tone: 'reference' }],
      [{ id: 'list', label: 'どちらも同じ 1 つの一覧を指す', detail: 'ベル', tone: 'value' }],
      [{ id: 'add', label: '呼ばれた側が Add する', detail: 'ライト' }],
      [{ id: 'after', label: '同じ 1 つの一覧', detail: 'ベル、ライト', tone: 'value' }],
      [{ id: 'see', label: '呼ぶ側が読む', detail: 'ライトも見える', tone: 'danger' }],
    ],
    edges: [['p', 'list'], ['c', 'list'], ['list', 'add'], ['add', 'after'], ['after', 'see']],
  },
  tagOrArgument: {
    summary: '名札は、メソッドの引数を見ても分かりません。計算に使う値は引数で渡し、名札は記録などに絞ります。',
    rows: [
      [{ id: 'ask', label: 'その値を、何に使う？' }],
      [{ id: 'a', label: '計算に使う', detail: '工賃、個数' }, { id: 'b', label: '記録に付ける', detail: '受付番号' }],
      [{ id: 'a1', label: '引数で渡す', tone: 'success' }, { id: 'b1', label: '名札に入れる', detail: 'AsyncLocal', code: true, tone: 'value' }],
      [{ id: 'a2', label: '呼ぶ行を見れば', detail: '渡した値が分かる' }, { id: 'b2', label: '呼ぶ行を見ても', detail: '名札は見えない' }],
      [{ id: 'a3', label: '渡し忘れると', detail: 'コンパイルエラー', tone: 'success' }, { id: 'b3', label: '付け忘れると', detail: '空のまま動く', tone: 'danger' }],
    ],
    edges: [['ask', 'a'], ['ask', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3']],
  },
  ticketOrValue: {
    summary: '値段がもう分かっているとき、ValueTask なら値をそのまま入れて渡せます。引換券を新しく作らずに済みます。',
    rows: [
      [{ id: 'known', label: 'もう分かっている値段', detail: '1200', tone: 'value' }],
      [{ id: 't', label: 'Task<int>', detail: '引換券で渡す' }, { id: 'v', label: 'ValueTask<int>', detail: '封筒で渡す' }],
      [{ id: 't1', label: '引換券を 1 枚作る', detail: 'メモリーを使う' }, { id: 'v1', label: '封筒に値を入れる', detail: '引換券は作らない' }],
      [{ id: 't2', label: '受け取る側', detail: '引換券をたどる' }, { id: 'v2', label: '受け取る側', detail: '封筒から出す' }],
      [{ id: 'same', label: 'どちらも await で 1200 になる', tone: 'success' }],
    ],
    edges: [['known', 't'], ['known', 'v'], ['t', 't1'], ['v', 'v1'], ['t1', 't2'], ['v1', 'v2'], ['t2', 'same'], ['v2', 'same']],
  },
  twoPrices: {
    summary: '上の例の 2 回を比べます。ValueTask が役に立つのは、控えがあってすぐ返せる 2 回目です。',
    rows: [
      [{ id: 'a', label: '1 回目', detail: '控えがない', tone: 'reference' }, { id: 'b', label: '2 回目', detail: '控えがある', tone: 'reference' }],
      [{ id: 'a1', label: '問屋の返事を待つ' }, { id: 'b1', label: '控えを読む' }],
      [{ id: 'a2', label: 'すぐ出たか', detail: 'False', code: true }, { id: 'b2', label: 'すぐ出たか', detail: 'True', code: true }],
      [{ id: 'a3', label: '封筒の中身', detail: '待つ相手' }, { id: 'b3', label: '封筒の中身', detail: '値段 1200', tone: 'value' }],
      [{ id: 'a4', label: '待ち時間', detail: '短くならない' }, { id: 'b4', label: '引換券', detail: '作らずに済む', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3'], ['a3', 'a4'], ['b3', 'b4']],
  },
  once: {
    summary: '中の箱が使い回される場合の一例です。1 回目の後で箱はほかの仕事に渡るので、2 回目の結果は当てにできません。',
    rows: [
      [{ id: 'box', label: '使い回す箱', detail: 'チェーン 1200 円', tone: 'value' }],
      [{ id: 'first', label: '1 回目の await', detail: '1200 円を受け取る', tone: 'success' }],
      [{ id: 'return', label: '空いた箱を棚へ返す' }],
      [{ id: 'other', label: 'ほかの仕事が使う', detail: 'ベル 300 円', tone: 'reference' }],
      [{ id: 'second', label: '2 回目の await', detail: 'チェーンのつもりで開ける' }],
      [{ id: 'bad', label: '起こりうること', detail: '例外、または別の仕事の結果', tone: 'danger' }],
    ],
    edges: [['box', 'first'], ['first', 'return'], ['return', 'other'], ['other', 'second'], ['second', 'bad']],
  },
  asTask: {
    summary: 'ValueTask を AsTask で一度だけ Task に直せば、その Task は何か所からでも、何度でも待てます。',
    rows: [
      [{ id: 'v', label: '1 通の封筒', detail: 'ValueTask<int>', code: true, tone: 'reference' }],
      [{ id: 'to', label: '一度だけ直す', detail: 'AsTask()', code: true }],
      [{ id: 't', label: '引換券', detail: 'Task<int>', code: true, tone: 'value' }],
      [{ id: 'a', label: '1 台目の計算', detail: 'await' }, { id: 'b', label: '2 台目の計算', detail: 'await' }],
      [{ id: 'a1', label: '1200', tone: 'success' }, { id: 'b1', label: '1200', tone: 'success' }],
    ],
    edges: [['v', 'to'], ['to', 't'], ['t', 'a'], ['t', 'b'], ['a', 'a1'], ['b', 'b1']],
  },
  returnType: {
    summary: '自分で書くメソッドの戻り値は、まず Task を選びます。すぐ返せることが多く、測って効果があれば ValueTask を考えます。',
    rows: [
      [{ id: 'q1', label: '結果は、すぐ返せることが多い？' }],
      [{ id: 'n1', label: 'いいえ', detail: '毎回、返事を待つ' }, { id: 'y1', label: 'はい', detail: '控えがよく当たる' }],
      [{ id: 'keep', label: 'Task のまま', tone: 'success' }, { id: 'q2', label: '測ると差がある？' }],
      [{ id: 'n2', label: 'いいえ', detail: 'Task のまま', tone: 'success' }, { id: 'y2', label: 'はい', detail: 'ValueTask を考える', tone: 'value' }],
    ],
    edges: [['q1', 'n1'], ['q1', 'y1'], ['n1', 'keep'], ['y1', 'q2'], ['q2', 'n2'], ['q2', 'y2']],
  },
  logTags: {
    summary: '記録の 1 行ごとに、その時の流れの名札を読みます。店の流れには番号を付けないので、番号なしと出ます。',
    rows: [
      [{ id: 's', label: '店の流れ', detail: '名札なし', tone: 'reference' }, { id: 'a', label: 'A-1', detail: '名札 A-1', tone: 'value' }, { id: 'b', label: 'B-2', detail: '名札 B-2', tone: 'value' }],
      [{ id: 's1', label: '開店' }, { id: 'a1', label: '受け付け' }, { id: 'b1', label: '受け付け' }],
      [{ id: 's2', label: '店の掃除' }, { id: 'a2', label: '部品待ち' }, { id: 'b2', label: '部品待ち' }],
      [{ id: 's3', label: '閉店' }, { id: 'a3', label: '後で直す' }, { id: 'b3', label: '先に直す' }],
      [{ id: 's4', label: '記録', detail: '番号なし' }, { id: 'a4', label: '記録', detail: 'A-1' }, { id: 'b4', label: '記録', detail: 'B-2' }],
    ],
    edges: [['s', 's1'], ['a', 'a1'], ['b', 'b1'], ['s1', 's2'], ['a1', 'a2'], ['b1', 'b2'], ['s2', 's3'], ['a2', 'a3'], ['b2', 'b3'], ['s3', 's4'], ['a3', 'a4'], ['b3', 'b4']],
  },
  priceNote: {
    summary: '0 円も、控えてある値段の 1 つです。問屋が休みのときは値段が分からないので、何も控えません。',
    rows: [
      [{ id: 'ask', label: '部品の名前が控えにある？' }],
      [{ id: 'yes', label: 'ある', detail: '0 円のシールも' }, { id: 'no', label: 'ない', detail: '問屋に尋ねる' }],
      [{ id: 'ret', label: '控えの値段を返す', tone: 'success' }, { id: 'reply', label: '問屋の返事は？' }],
      [{ id: 'ok', label: '値段が来た', detail: '控えてから返す', tone: 'success' }, { id: 'ng', label: '休みだった', detail: '控えずに例外を渡す', tone: 'danger' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'ret'], ['no', 'reply'], ['reply', 'ok'], ['reply', 'ng']],
  },
  openBox: {
    summary: '3 つの荷物の進み方です。届いていた荷物はその場で開け、まだの荷物は続きを登録して待ちます。',
    rows: [
      [{ id: 'a', label: '1. ベル', detail: 'もう届いた' }, { id: 'b', label: '2. ライト', detail: '後から届く' }, { id: 'c', label: '3. 迷子', detail: '届かない' }],
      [{ id: 'a1', label: 'その場で', detail: '登録しない', tone: 'success' }, { id: 'b1', label: '登録する', tone: 'value' }, { id: 'c1', label: '登録する', tone: 'value' }],
      [{ id: 'a2', label: '紙', detail: '0 枚' }, { id: 'b2', label: '紙', detail: '1 枚' }, { id: 'c2', label: '紙', detail: '1 枚' }],
      [{ id: 'a3', label: '開けた', tone: 'success' }, { id: 'b3', label: '後で開ける', tone: 'success' }, { id: 'c3', label: '例外が出る', tone: 'danger' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['a2', 'a3'], ['b2', 'b3'], ['c2', 'c3']],
  },
} satisfies Record<string, ConceptDiagram>;

export const concurrencyDiagrams = {
  tooMany: {
    summary: '100 個を一度に始めると、窯の前がふさがります。同時に焼く数を決めれば、空いた所から順に進みます。',
    rows: [
      [{ id: 'orders', label: '注文', detail: 'パン 100 個', tone: 'reference' }],
      [{ id: 'all', label: '一度に全部始める' }, { id: 'some', label: '2 個ずつ焼く' }],
      [{ id: 'a1', label: '窯の前', detail: '98 個が並ぶ', tone: 'danger' }, { id: 's1', label: '窯の中', detail: '2 個', tone: 'value' }],
      [{ id: 'a2', label: '置き場がない', tone: 'danger' }, { id: 's2', label: '1 個焼けたら次を入れる', tone: 'success' }],
    ],
    edges: [['orders', 'all'], ['orders', 'some'], ['all', 'a1'], ['some', 's1'], ['a1', 'a2'], ['s1', 's2']],
  },
  twoWays: {
    summary: '上から下へ時間が進みます。左は 1 人が待ち時間を使って 2 つを進め、右は 2 人が同時に手を動かします。',
    rows: [
      [{ id: 'c', label: '並行の例', detail: '係員 1 人', tone: 'value' }, { id: 'p', label: '並列の例', detail: '係員 2 人', tone: 'reference' }],
      [{ id: 'c1', label: '食パンを窯へ入れる' }, { id: 'p1', label: '2 人が同時に', detail: '生地をこねる' }],
      [{ id: 'c2', label: '焼ける間に', detail: 'メロンパンをこねる' }, { id: 'p2', label: '2 人が同時に', detail: '形を作る' }],
      [{ id: 'c3', label: '焼けた食パンを出す' }, { id: 'p3', label: '2 人が同時に', detail: '粉を片付ける' }],
      [{ id: 'c4', label: '向く仕事', detail: '待つ時間が長い', tone: 'value' }, { id: 'p4', label: '向く仕事', detail: '手を動かす時間が長い', tone: 'reference' }],
    ],
    edges: [['c', 'c1'], ['p', 'p1'], ['c1', 'c2'], ['p1', 'p2'], ['c2', 'c3'], ['p2', 'p3'], ['c3', 'c4'], ['p3', 'p4']],
  },
  releaseAlways: {
    summary: '焼くのに失敗したときの違いです。finally がないと Release が飛ばされ、その窯は空かないままになります。',
    rows: [
      [{ id: 'fail', label: '焼いている途中で失敗', tone: 'danger' }],
      [{ id: 'no', label: 'finally がない' }, { id: 'yes', label: 'finally がある' }],
      [{ id: 'n1', label: 'Release の行', detail: '飛ばされる' }, { id: 'y1', label: 'Release の行', detail: '実行される' }],
      [{ id: 'n2', label: 'その窯', detail: 'ふさがったまま', tone: 'danger' }, { id: 'y2', label: 'その窯', detail: '空く', tone: 'success' }],
      [{ id: 'n3', label: '使える窯', detail: '1 つ減る', tone: 'danger' }, { id: 'y3', label: '次のパン', detail: '入れられる', tone: 'success' }],
    ],
    edges: [['fail', 'no'], ['fail', 'yes'], ['no', 'n1'], ['yes', 'y1'], ['n1', 'n2'], ['y1', 'y2'], ['n2', 'n3'], ['y2', 'y3']],
  },
  gapAtAwait: {
    summary: '守らない場合です。A が支払いを待つ間に、B も残り 1 個を見ます。係員が 1 人でも、この隙間はできます。',
    rows: [
      [{ id: 'a1', label: 'A が残りを見る', detail: '1 個ある' }, { id: 'b0', label: 'B', detail: 'まだ来ていない' }],
      [{ id: 'a2', label: 'A は支払いを待つ', detail: 'await', tone: 'reference' }, { id: 'b1', label: 'B が残りを見る', detail: '1 個ある', tone: 'danger' }],
      [{ id: 'a3', label: 'A に売る', detail: '残り 0' }, { id: 'b2', label: 'B は支払いを待つ', detail: 'await', tone: 'reference' }],
      [{ id: 'a4', label: 'A は帰る' }, { id: 'b3', label: 'B にも売る', detail: '残り -1', tone: 'danger' }],
    ],
    edges: [['a1', 'a2'], ['b0', 'b1'], ['a2', 'a3'], ['b1', 'b2'], ['a3', 'a4'], ['b2', 'b3']],
  },
  lockOrSlim: {
    summary: '守る範囲の中で await するかどうかが、選ぶときの分かれ目です。場所の返し方も違います。',
    rows: [
      [{ id: 'ask', label: '守る範囲の中に await がある？' }],
      [{ id: 'no', label: 'ない', detail: '数を足すだけ' }, { id: 'yes', label: 'ある', detail: '支払いを待つ' }],
      [{ id: 'lock', label: '鍵で囲む', detail: 'lock', code: true, tone: 'value' }, { id: 'slim', label: '1 人だけ入れる', detail: 'SemaphoreSlim\n(1, 1)', code: true, tone: 'value' }],
      [{ id: 'l1', label: '鍵を返すのは', detail: '波かっこを\n抜けたとき' }, { id: 's1', label: '場所を返すのは', detail: '自分で書く\nRelease' }],
      [{ id: 'l2', label: '持ったまま、また取る', detail: '取れる', tone: 'success' }, { id: 's2', label: '入ったまま、また待つ', detail: '進めなくなる', tone: 'danger' }],
    ],
    edges: [['ask', 'no'], ['ask', 'yes'], ['no', 'lock'], ['yes', 'slim'], ['lock', 'l1'], ['slim', 's1'], ['l1', 'l2'], ['s1', 's2']],
  },
  waitOutside: {
    summary: '待つ行を try の中に書くと、窯に入れる前に取りやめたパンまで Release します。空きの数が実際より増えます。',
    rows: [
      [{ id: 'cancel', label: '窯を待つ間に取りやめた', detail: '空きは 0', tone: 'reference' }],
      [{ id: 'in', label: 'WaitAsync が try の中' }, { id: 'out', label: 'WaitAsync が try の前' }],
      [{ id: 'i1', label: 'finally', detail: '動いてしまう' }, { id: 'o1', label: 'finally', detail: '動かない' }],
      [{ id: 'i2', label: '空きの数', detail: '1 に増える', tone: 'danger' }, { id: 'o2', label: '空きの数', detail: '0 のまま', tone: 'success' }],
      [{ id: 'i3', label: '窯がふさがっていても', detail: '次のパンが来る', tone: 'danger' }, { id: 'o3', label: '窯が空くまで', detail: '次のパンは待つ', tone: 'success' }],
    ],
    edges: [['cancel', 'in'], ['cancel', 'out'], ['in', 'i1'], ['out', 'o1'], ['i1', 'i2'], ['o1', 'o2'], ['i2', 'i3'], ['o2', 'o3']],
  },
  beltRoles: {
    summary: '作る側は Writer から載せ、使う側は Reader から取ります。間のベルトが、速さの違いを受け止めます。',
    rows: [
      [{ id: 'make', label: '作る側', detail: 'パンを焼く', tone: 'reference' }],
      [{ id: 'w', label: '載せる口', detail: 'Writer', code: true }],
      [{ id: 'belt', label: 'ベルト', detail: '食パン → メロンパン', tone: 'value' }],
      [{ id: 'r', label: '取る口', detail: 'Reader', code: true }],
      [{ id: 'use', label: '使う側', detail: '棚に並べる', tone: 'success' }],
    ],
    edges: [['make', 'w'], ['w', 'belt'], ['belt', 'r'], ['r', 'use']],
  },
  boundedOrNot: {
    summary: '作るほうが速い日が続いたときの違いです。容量を決めると作る側が待ち、決めないと載せた物がたまり続けます。',
    rows: [
      [{ id: 'fast', label: '作る側のほうが速い', tone: 'reference' }],
      [{ id: 'b', label: '容量を決める', detail: 'CreateBounded', code: true }, { id: 'u', label: '容量を決めない', detail: 'Create\nUnbounded', code: true }],
      [{ id: 'b1', label: 'ベルト', detail: '2 個で満杯', tone: 'value' }, { id: 'u1', label: 'ベルト', detail: '100 個、1000 個…', tone: 'danger' }],
      [{ id: 'b2', label: '作る側は', detail: '空くまで待つ' }, { id: 'u2', label: '作る側は', detail: '待たずに載せる' }],
      [{ id: 'b3', label: 'たまる量', detail: '決まった数まで', tone: 'success' }, { id: 'u3', label: 'たまる量', detail: 'メモリーを使い続ける', tone: 'danger' }],
    ],
    edges: [['fast', 'b'], ['fast', 'u'], ['b', 'b1'], ['u', 'u1'], ['b1', 'b2'], ['u1', 'u2'], ['b2', 'b3'], ['u2', 'u3']],
  },
  endings: {
    summary: 'どの場合も、先に載せた物は取れます。その後は、抜ける、例外が届く、待ち続ける、の 3 つに分かれます。',
    rows: [
      [{ id: 'a', label: '全部載せた', detail: 'Complete()', tone: 'success' }, { id: 'b', label: '故障した', detail: 'Complete\n(例外)', tone: 'reference' }, { id: 'c', label: '合図を忘れた', detail: '何もしない', tone: 'danger' }],
      [{ id: 'a1', label: '残りを取る' }, { id: 'b1', label: '残りを取る' }, { id: 'c1', label: '残りを取る' }],
      [{ id: 'a2', label: '空になる' }, { id: 'b2', label: '空になる' }, { id: 'c2', label: '空になる' }],
      [{ id: 'a3', label: '抜ける', tone: 'success' }, { id: 'b3', label: '例外が届く', tone: 'reference' }, { id: 'c3', label: '待ち続ける', tone: 'danger' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['a2', 'a3'], ['b2', 'b3'], ['c2', 'c3']],
  },
  manyReaders: {
    summary: '使う側を 2 人にした一例です。どのパンも、取った 1 人だけに渡ります。だれがどれを取るかは決まっていません。',
    rows: [
      [{ id: 'belt', label: 'ベルト', detail: '食パン、メロンパン、あんパン', tone: 'value' }],
      [{ id: 'a', label: '係員 A が取る', detail: '食パン' }, { id: 'b', label: '係員 B が取る', detail: 'メロンパン' }],
      [{ id: 'a1', label: '並べるのに手間取る' }, { id: 'b1', label: '先に終わる' }],
      [{ id: 'a2', label: 'まだ並べている', detail: '食パン' }, { id: 'b2', label: '係員 B がまた取る', detail: 'あんパン' }],
      [{ id: 'sum', label: '3 個とも、1 回ずつ並んだ', tone: 'success' }],
    ],
    edges: [['belt', 'a'], ['belt', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'sum'], ['b2', 'sum']],
  },
  poolRoom: {
    summary: '係員が 2 人の場合の一例です。頼んだ仕事は列に並び、手の空いた係員が、次の仕事も続けて受け持ちます。',
    rows: [
      [{ id: 'jobs', label: '仕事の列', detail: '計算 1、計算 2、計算 3', tone: 'reference' }],
      [{ id: 'room', label: '係員の控室', detail: 'ThreadPool', code: true, tone: 'value' }],
      [{ id: 'a', label: '係員 A', detail: '計算 1' }, { id: 'b', label: '係員 B', detail: '計算 2' }],
      [{ id: 'a1', label: '終えて控室へ戻る' }, { id: 'b1', label: 'まだ計算中' }],
      [{ id: 'a2', label: '係員 A', detail: '計算 3 を受け持つ', tone: 'success' }, { id: 'b2', label: '係員 B', detail: 'まだ計算中' }],
    ],
    edges: [['jobs', 'room'], ['room', 'a'], ['room', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  blockedPool: {
    summary: '控室の 2 人が返事を待つ間の違いです。止まって待つと係員がふさがり、await なら次の仕事へ進めます。',
    rows: [
      [{ id: 'wait', label: '2 人の係員が、通信の返事を待つ', tone: 'reference' }],
      [{ id: 'block', label: '止まって待つ', detail: '.Result', code: true }, { id: 'await', label: '離れて待つ', detail: 'await', code: true }],
      [{ id: 'b1', label: '控室', detail: '手の空いた人がいない', tone: 'danger' }, { id: 'a1', label: '控室', detail: '2 人とも戻る', tone: 'success' }],
      [{ id: 'b2', label: '新しい仕事', detail: '列で待つ', tone: 'danger' }, { id: 'a2', label: '新しい仕事', detail: '受け持てる', tone: 'success' }],
    ],
    edges: [['wait', 'block'], ['wait', 'await'], ['block', 'b1'], ['await', 'a1'], ['b1', 'b2'], ['a1', 'a2']],
  },
  programEnd: {
    summary: '控室の係員は、プログラムの終わりを引き止めません。結果が要る仕事は、最後の行の前に await します。',
    rows: [
      [{ id: 'ask', label: '仕事を頼む', detail: 'Task.Run', code: true, tone: 'reference' }],
      [{ id: 'a', label: '待たない', detail: 'すぐ最後の行へ' }, { id: 'b', label: 'await で待つ', detail: '終われば最後の行へ' }],
      [{ id: 'a1', label: '仕事の途中でも', detail: 'プログラムが終わる' }, { id: 'b1', label: '仕事が終わってから', detail: 'プログラムが終わる' }],
      [{ id: 'a2', label: '仕事', detail: '途中で切れうる', tone: 'danger' }, { id: 'b2', label: '仕事', detail: '結果を受け取れる', tone: 'success' }],
    ],
    edges: [['ask', 'a'], ['ask', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  eachTrap: {
    summary: '3 つの店へ尋ねる例です。ForEach は返事の前に次の行へ進み、ForEachAsync は await で 3 店とも待てます。',
    rows: [
      [{ id: 'f', label: 'ForEach', detail: 'async を渡す', tone: 'danger' }, { id: 'a', label: 'ForEachAsync', detail: 'async を渡す', tone: 'success' }],
      [{ id: 'f1', label: '渡した処理の形', detail: '戻り値なし' }, { id: 'a1', label: '渡した処理の形', detail: '完了を待てる' }],
      [{ id: 'f3', label: '返事の前に戻る', detail: '0 店', tone: 'danger' }, { id: 'a3', label: '返事を待つ', detail: '3 店', tone: 'success' }],
      [{ id: 'f4', label: '処理の中で失敗', detail: '呼んだ側は\n受け取れない', tone: 'danger' }, { id: 'a4', label: '処理の中で失敗', detail: 'await した所で\n受け取れる', tone: 'success' }],
    ],
    edges: [['f', 'f1'], ['a', 'a1'], ['f1', 'f3'], ['a1', 'a3'], ['f3', 'f4'], ['a3', 'a4']],
  },
  split: {
    summary: '2 人で分けた一例です。それぞれが素数を数え、最後に足します。何人で分けるかは、実行する環境で変わります。',
    rows: [
      [{ id: 'all', label: '1 から 5000 までの数', tone: 'reference' }],
      [{ id: 'cut', label: '手分けを頼む', detail: 'AsParallel()', code: true }],
      [{ id: 'a', label: '係員 A', detail: '受け持った数を調べる' }, { id: 'b', label: '係員 B', detail: '受け持った数を調べる' }],
      [{ id: 'a1', label: 'A の個数', tone: 'value' }, { id: 'b1', label: 'B の個数', tone: 'value' }],
      [{ id: 'sum', label: '足し合わせる', detail: '669 個', tone: 'success' }],
    ],
    edges: [['all', 'cut'], ['cut', 'a'], ['cut', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'sum'], ['b1', 'sum']],
  },
  order: {
    summary: 'AsParallel だけでは、並びは約束されません。左は入れ替わった一例です。AsOrdered を付けると元の順になります。',
    rows: [
      [{ id: 'from', label: '元の並びから素数を選ぶ', detail: '1、2、3、4、5', tone: 'reference' }],
      [{ id: 'none', label: 'AsParallel だけ' }, { id: 'ordered', label: 'AsOrdered も付ける' }],
      [{ id: 'n1', label: '元の順を気にしない' }, { id: 'o1', label: '元の順にそろえる', detail: '手間が少し増える' }],
      [{ id: 'n2', label: '並びの一例', detail: '5、2、3', tone: 'danger' }, { id: 'o2', label: '並び', detail: '2、3、5', tone: 'success' }],
      [{ id: 'n3', label: '合う使い方', detail: '数える、合計する' }, { id: 'o3', label: '合う使い方', detail: '順番に見せる' }],
    ],
    edges: [['from', 'none'], ['from', 'ordered'], ['none', 'n1'], ['ordered', 'o1'], ['n1', 'n2'], ['o1', 'o2'], ['n2', 'n3'], ['o2', 'o3']],
  },
  worthIt: {
    summary: '手分けには、分ける手間とまとめる手間が加わります。軽い仕事では、減る時間より手間のほうが大きくなりえます。',
    rows: [
      [{ id: 'light', label: '軽い仕事', detail: '数を 2 倍にする' }, { id: 'heavy', label: '重い仕事', detail: '長い計算を何度も' }],
      [{ id: 'l1', label: '減らせる時間', detail: '少し' }, { id: 'h1', label: '減らせる時間', detail: '多い見込み' }],
      [{ id: 'l2', label: '分ける・まとめる', detail: '手間がかかる', tone: 'danger' }, { id: 'h2', label: '分ける・まとめる', detail: '手間がかかる', tone: 'danger' }],
      [{ id: 'l3', label: '結果', detail: '遅くなることもある' }, { id: 'h3', label: '結果', detail: '速くなることもある' }],
      [{ id: 'measure', label: 'どちらも、測ってから決める', tone: 'success' }],
    ],
    edges: [['light', 'l1'], ['heavy', 'h1'], ['l1', 'l2'], ['h1', 'h2'], ['l2', 'l3'], ['h2', 'h3'], ['l3', 'measure'], ['h3', 'measure']],
  },
  choose: {
    summary: 'まず、待つ時間と計算する時間のどちらが長いかを考えます。同時に使える数を守りたいときは、下の道具も組み合わせます。',
    rows: [
      [{ id: 'ask', label: '長いのは、待つ時間？ 計算？' }],
      [{ id: 'wait', label: '待つ', detail: '通信、支払い' }, { id: 'calc', label: '計算する', detail: '重い計算' }],
      [{ id: 'w1', label: '一覧の全部に尋ねる', detail: 'ForEachAsync', tone: 'value' }, { id: 'c1', label: '計算を 1 つ頼む', detail: 'Task.Run', tone: 'reference' }],
      [{ id: 'w2', label: '次々に渡す', detail: 'Channel', tone: 'value' }, { id: 'c2', label: 'たくさん手分けする', detail: 'Parallel、PLINQ', tone: 'reference' }],
      [{ id: 'limit', label: '同時に使える数を守る', detail: 'SemaphoreSlim', tone: 'success' }],
    ],
    edges: [['ask', 'wait'], ['ask', 'calc'], ['wait', 'w1'], ['calc', 'c1']],
  },
  ovenCases: {
    summary: '窯の空きの数を、3 つのパンで追います。取りやめたパンは窯を使っていないので、空きの数を変えません。',
    rows: [
      [{ id: 'a', label: '食パン', detail: '焼ける' }, { id: 'b', label: 'メロンパン', detail: '待つ間に\nやめる' }, { id: 'c', label: 'あんパン', detail: '焦げる' }],
      [{ id: 'a1', label: '窯を使う', detail: '空き 0' }, { id: 'b1', label: '使わない', detail: '空き 0' }, { id: 'c1', label: '窯を使う', detail: '空き 0' }],
      [{ id: 'a2', label: '空ける', detail: '空き 1', tone: 'success' }, { id: 'b2', label: '変えない', detail: '空き 0' }, { id: 'c2', label: '空ける', detail: '空き 1', tone: 'success' }],
      [{ id: 'a3', label: 'できた', tone: 'success' }, { id: 'b3', label: '取りやめた', tone: 'reference' }, { id: 'c3', label: '焦げた', tone: 'danger' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['a2', 'a3'], ['b2', 'b3'], ['c2', 'c3']],
  },
  makerFlow: {
    summary: '朝は 3 個とも載せて終わり、昼は何も載せずに終わります。夕方は 1 個載せた後で失敗し、理由を添えます。',
    rows: [
      [{ id: 'a', label: '朝', detail: '3 個' }, { id: 'b', label: '昼', detail: '0 個' }, { id: 'c', label: '夕方', detail: '途中で故障' }],
      [{ id: 'a1', label: '待って載せる', detail: '3 回' }, { id: 'b1', label: '載せない', detail: '0 回' }, { id: 'c1', label: '待って載せる', detail: '1 回' }],
      [{ id: 'a2', label: '終わり', detail: '理由なし', tone: 'success' }, { id: 'b2', label: '終わり', detail: '理由なし', tone: 'success' }, { id: 'c2', label: '終わり', detail: '故障を添える', tone: 'danger' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']],
  },
  numbered: {
    summary: '駅前の返事は丘より後に来ますが、番号 0 の場所に入れます。だから、店の並びと返事の並びがそろいます。',
    rows: [
      [{ id: 'r1', label: '先に来た返事', detail: '丘の 5' }, { id: 'r2', label: '後に来た返事', detail: '駅前の 7' }],
      [{ id: 'n1', label: '丘の番号', detail: '3' }, { id: 'n2', label: '駅前の番号', detail: '0' }],
      [{ id: 'p1', label: '入れる場所', detail: 'results[3]', code: true }, { id: 'p2', label: '入れる場所', detail: 'results[0]', code: true }],
      [{ id: 'all', label: '返す配列', detail: '7, 0, 12, 5', tone: 'success' }],
    ],
    edges: [['r1', 'n1'], ['r2', 'n2'], ['n1', 'p1'], ['n2', 'p2'], ['p1', 'all'], ['p2', 'all']],
  },
} satisfies Record<string, ConceptDiagram>;
