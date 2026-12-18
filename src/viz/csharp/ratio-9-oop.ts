import type { ConceptDiagram } from '../reference/concept-diagram';

/** 「オブジェクト指向」の本文と演習で、どのオブジェクトの何が変わるかをたどる図。 */
export const oopPracticeDiagrams = {
  stampCards: {
    summary: 'アキのカードとレンのカードは、別々の Stamps を持ちます。最後にレンのカードだけを押すと、アキの数は 3 のまま、レンの数だけが 2 になります。',
    rows: [
      [{ id: 'aki', label: 'aki のカード', detail: 'Stamps = 0', tone: 'reference' }, { id: 'ren', label: 'ren のカード', detail: 'Stamps = 0', tone: 'reference' }],
      [{ id: 'akiPress', label: 'Press() を 3 回', detail: 'Stamps = 3' }, { id: 'renPress', label: 'Press() を 1 回', detail: 'Stamps = 1' }],
      [{ id: 'akiShow', label: '1 回目の表示', detail: 'アキ: 3 個', tone: 'success' }, { id: 'renShow', label: '1 回目の表示', detail: 'レン: 1 個', tone: 'success' }],
      [{ id: 'akiWait', label: '押さない', detail: '3 のまま' }, { id: 'renAgain', label: 'もう 1 回押す', detail: 'Stamps = 2' }],
      [{ id: 'akiEnd', label: '2 回目の表示', detail: 'アキ: 3 個', tone: 'success' }, { id: 'renEnd', label: '2 回目の表示', detail: 'レン: 2 個', tone: 'success' }],
    ],
    edges: [['aki', 'akiPress'], ['ren', 'renPress'], ['akiPress', 'akiShow'], ['renPress', 'renShow'], ['akiShow', 'akiWait'], ['renShow', 'renAgain'], ['akiWait', 'akiEnd'], ['renAgain', 'renEnd']],
  },
  passBoxes: {
    summary: 'giver は棚と同じ箱を、receiver はかばんと同じ箱を指します。Move の中で Count を書き換えると、戻ってきたあとの棚とかばんの数も変わっています。',
    rows: [
      [{ id: 'shelf', label: 'shelf', detail: '10 個の箱を指す', tone: 'reference' }, { id: 'bag', label: 'bag', detail: '1 個の箱を指す', tone: 'reference' }],
      [{ id: 'giver', label: 'giver が受け取る', detail: 'shelf と同じ箱' }, { id: 'receiver', label: 'receiver が受け取る', detail: 'bag と同じ箱' }],
      [{ id: 'minus', label: '4 個減らす', detail: '10 → 6' }, { id: 'plus', label: '4 個増やす', detail: '1 → 5' }],
      [{ id: 'shelfEnd', label: '戻ってから shelf を読む', detail: '6 個', tone: 'success' }, { id: 'bagEnd', label: '戻ってから bag を読む', detail: '5 個', tone: 'success' }],
    ],
    edges: [['shelf', 'giver'], ['bag', 'receiver'], ['giver', 'minus'], ['receiver', 'plus'], ['minus', 'shelfEnd'], ['plus', 'bagEnd']],
  },
  sameNames: {
    summary: 'title とだけ書くと、受け取ったパラメーターを指します。this.title と書くと、作っている本のフィールドを指します。',
    rows: [
      [{ id: 'arg', label: 'new Book に渡す', detail: '夜の図書館' }],
      [{ id: 'param', label: 'パラメーターの title', detail: '夜の図書館', tone: 'value' }],
      [{ id: 'self', label: 'title へ入れると', detail: 'パラメーターに\n入れ直すだけ', tone: 'warning' }, { id: 'field', label: 'this.title へ入れると', detail: '本のフィールドに\n入る' }],
      [{ id: 'lost', label: '作った本の title', detail: '空のまま', tone: 'warning' }, { id: 'kept', label: '作った本の title', detail: '夜の図書館', tone: 'success' }],
    ],
    edges: [['arg', 'param'], ['param', 'self'], ['param', 'field'], ['self', 'lost'], ['field', 'kept']],
  },
  drinkOrders: {
    summary: 'どの飲み物も、名前はコンストラクターで受け取ります。そのあと、波かっこに書いた設定だけが変わり、書かなかった設定は M と氷ありのままです。',
    rows: [
      [{ id: 'tea', label: '渡す名前', detail: 'お茶' }, { id: 'cola', label: '渡す名前', detail: 'コーラ' }, { id: 'water', label: '渡す名前', detail: '水' }],
      [{ id: 'teaCtor', label: '初めの設定', detail: 'M\n氷あり', tone: 'value' }, { id: 'colaCtor', label: '初めの設定', detail: 'M\n氷あり', tone: 'value' }, { id: 'waterCtor', label: '初めの設定', detail: 'M\n氷あり', tone: 'value' }],
      [{ id: 'teaSet', label: '{ } で変える', detail: 'なし' }, { id: 'colaSet', label: '{ } で変える', detail: '大きさと氷' }, { id: 'waterSet', label: '{ } で変える', detail: '氷だけ' }],
      [{ id: 'teaEnd', label: 'できた注文', detail: 'M 氷あり', tone: 'success' }, { id: 'colaEnd', label: 'できた注文', detail: 'L 氷なし', tone: 'success' }, { id: 'waterEnd', label: 'できた注文', detail: 'M 氷なし', tone: 'success' }],
    ],
    edges: [['tea', 'teaCtor'], ['cola', 'colaCtor'], ['water', 'waterCtor'], ['teaCtor', 'teaSet'], ['colaCtor', 'colaSet'], ['waterCtor', 'waterSet'], ['teaSet', 'teaEnd'], ['colaSet', 'colaEnd'], ['waterSet', 'waterEnd']],
  },
  tankPour: {
    summary: '4 L 入ったタンクの空きは 10 - 4 で 6 L です。7 L は空きより多いので断ります。0 以下の量も断ります。6 L は空きと同じなので入ります。int.MaxValue のような大きな量も、足さずに空きと比べるので断れます。',
    rows: [
      [{ id: 'now', label: '今の水', detail: '4 L ／ 空き 6 L', tone: 'value' }],
      [{ id: 'seven', label: 'Pour(7)', detail: '7 は空き 6 より多い' }, { id: 'zero', label: 'Pour(0)', detail: '0 以下の量' }, { id: 'six', label: 'Pour(6)', detail: '6 は空き 6 と同じ' }],
      [{ id: 'sevenCheck', label: '10 L を超える', detail: '断る', tone: 'warning' }, { id: 'zeroCheck', label: '入れる量がない', detail: '断る', tone: 'warning' }, { id: 'sixCheck', label: 'ちょうど 10 L', detail: '受け入れる' }],
      [{ id: 'sevenEnd', label: 'タンクの水', detail: '4 L のまま' }, { id: 'zeroEnd', label: 'タンクの水', detail: '4 L のまま' }, { id: 'sixEnd', label: 'タンクの水', detail: '10 L', tone: 'success' }],
    ],
    edges: [['now', 'seven'], ['now', 'zero'], ['now', 'six'], ['seven', 'sevenCheck'], ['zero', 'zeroCheck'], ['six', 'sixCheck'], ['sevenCheck', 'sevenEnd'], ['zeroCheck', 'zeroEnd'], ['sixCheck', 'sixEnd']],
  },
  heroLevels: {
    summary: 'Lv2 で経験値 0 のルナが 25 を受け取ります。10 を使って Lv3、もう 10 を使って Lv4 になり、残りの 5 は経験値に残ります。',
    rows: [
      [{ id: 'before', label: 'Gain(25) の前', detail: 'Lv2 ／ 経験値 0', tone: 'value' }],
      [{ id: 'add', label: '25 を足す', detail: 'Lv2 ／ 経験値 25' }],
      [{ id: 'first', label: '25 は 10 以上', detail: '10 を使う\nLv3 ／ 経験値 15' }],
      [{ id: 'second', label: '15 も 10 以上', detail: '10 を使う\nLv4 ／ 経験値 5' }],
      [{ id: 'end', label: '5 は 10 より少ない', detail: 'Lv4 ／ 経験値 5', tone: 'success' }],
    ],
    edges: [['before', 'add'], ['add', 'first'], ['first', 'second'], ['second', 'end']],
  },
  teamScore: {
    summary: '点を取るたびに、その人の Score と、1 つだけの TeamScore の両方に足します。ユイの Score は 5 のままでも、チームの点はアオの得点で 12 に増えます。',
    rows: [
      [{ id: 'start', label: 'チームの点', detail: '0', tone: 'value' }],
      [{ id: 'ao', label: 'アオが 3 点', detail: 'アオ 0 → 3' }],
      [{ id: 'team1', label: 'チームの点', detail: '0 → 3', tone: 'value' }],
      [{ id: 'yui', label: 'ユイが 5 点', detail: 'ユイ 0 → 5' }],
      [{ id: 'team2', label: 'チームの点', detail: '3 → 8', tone: 'value' }],
      [{ id: 'ao2', label: 'アオが 4 点', detail: 'アオ 3 → 7' }],
      [{ id: 'team3', label: 'チームの点', detail: '8 → 12', tone: 'value' }],
      [{ id: 'aoEnd', label: 'アオの表示', detail: '7 点\nチーム 12 点', tone: 'success' }, { id: 'yuiEnd', label: 'ユイの表示', detail: '5 点\nチーム 12 点', tone: 'success' }],
    ],
    edges: [['start', 'ao'], ['ao', 'team1'], ['team1', 'yui'], ['yui', 'team2'], ['team2', 'ao2'], ['ao2', 'team3'], ['team3', 'aoEnd'], ['team3', 'yuiEnd']],
  },
  largerGarden: {
    summary: 'Larger は、渡された 2 つの庭の広さを比べます。広いほうの庭を返し、同じ広さなら先に渡した x の庭を返します。',
    rows: [
      [{ id: 'a', label: 'x ／ y', detail: 'バラ園\nハーブ園' }, { id: 'b', label: 'x ／ y', detail: 'ハーブ園\nチューリップ園' }, { id: 'c', label: 'x ／ y', detail: 'こけ庭\nバラ園' }],
      [{ id: 'aArea', label: '広さ', detail: '20 と 24', tone: 'value' }, { id: 'bArea', label: '広さ', detail: '24 と 24', tone: 'value' }, { id: 'cArea', label: '広さ', detail: '10 と 20', tone: 'value' }],
      [{ id: 'aPick', label: '選ぶほう', detail: '広い y' }, { id: 'bPick', label: '選ぶほう', detail: '同じなので x' }, { id: 'cPick', label: '選ぶほう', detail: '広い y' }],
      [{ id: 'aEnd', label: '返す庭', detail: 'ハーブ園', tone: 'success' }, { id: 'bEnd', label: '返す庭', detail: 'ハーブ園', tone: 'success' }, { id: 'cEnd', label: '返す庭', detail: 'バラ園', tone: 'success' }],
    ],
    edges: [['a', 'aArea'], ['b', 'bArea'], ['c', 'cArea'], ['aArea', 'aPick'], ['bArea', 'bPick'], ['cArea', 'cPick'], ['aPick', 'aEnd'], ['bPick', 'bEnd'], ['cPick', 'cEnd']],
  },
  taxiRide: {
    summary: '客を乗せる Ride では、走った距離と運賃の両方が増えます。1 回目のあとの運賃は 1200 円です。客を乗せない Drive では、距離だけが増えます。合わせて 10 km を走り、運賃は 5 km 分の 2000 円です。最後は Vehicle 型の変数から Show を呼びます。',
    rows: [
      [{ id: 'ride3', label: 'Ride(3)', detail: '客を乗せる' }],
      [{ id: 'state3', label: 'タクシーの記録', detail: '3 km ／ 1200 円\n(運賃を表示)', tone: 'reference' }],
      [{ id: 'drive5', label: 'Drive(5)', detail: '客を乗せない' }],
      [{ id: 'state5', label: 'タクシーの記録', detail: '8 km ／ 1200 円', tone: 'reference' }],
      [{ id: 'ride2', label: 'Ride(2)', detail: '客を乗せる' }],
      [{ id: 'state2', label: 'タクシーの記録', detail: '10 km ／ 2000 円\n(Vehicle として Show)', tone: 'success' }],
    ],
    edges: [['ride3', 'state3'], ['state3', 'drive5'], ['drive5', 'state5'], ['state5', 'ride2'], ['ride2', 'state2']],
  },
  giftBox: {
    summary: '受け取った名前には「贈り物の」を付けて、先に基底クラスの Box へ渡します。箱の用意が済んでから、GiftBox がリボンを結びます。',
    rows: [
      [{ id: 'new', label: 'GiftBox に渡す', detail: '本 ／ 赤' }],
      [{ id: 'base', label: '先に Box へ渡す', detail: '贈り物の本 ／ 3' }],
      [{ id: 'baseOut', label: 'Box の処理', detail: '箱を用意: 贈り物の本', tone: 'reference' }],
      [{ id: 'own', label: '続いて GiftBox の処理', detail: 'リボンを結ぶ: 赤', tone: 'reference' }],
      [{ id: 'end', label: 'できた箱', detail: '贈り物の本 ／ 3 号 ／ 赤', tone: 'success' }],
    ],
    edges: [['new', 'base'], ['base', 'baseOut'], ['baseOut', 'own'], ['own', 'end']],
  },
  fareSteps: {
    summary: '初乗り 100 円、1 km 20 円のとき、3 km のふつうの運賃は 160 円です。こどもはその 160 円を半分にし、深夜はその 160 円に 500 円を足します。初乗りと 1 km の運賃は Fare の private なフィールドなので、計算は Fare の Price だけが行います。',
    rows: [
      [{ id: 'normal', label: 'ふつう', detail: 'Price(3)' }, { id: 'child', label: 'こども', detail: 'Price(3)' }, { id: 'night', label: '深夜', detail: 'Price(3)' }],
      [{ id: 'normalBase', label: 'Fare の計算', detail: '100 + 3 × 20\n= 160' }, { id: 'childBase', label: '基底の計算を使う', detail: '160', tone: 'value' }, { id: 'nightBase', label: '基底の計算を使う', detail: '160', tone: 'value' }],
      [{ id: 'normalAdd', label: 'そのまま', detail: '160' }, { id: 'childAdd', label: '半分にする', detail: '160 → 80' }, { id: 'nightAdd', label: '500 円足す', detail: '160 → 660' }],
      [{ id: 'normalEnd', label: '運賃', detail: '160 円', tone: 'success' }, { id: 'childEnd', label: '運賃', detail: '80 円', tone: 'success' }, { id: 'nightEnd', label: '運賃', detail: '660 円', tone: 'success' }],
    ],
    edges: [['normal', 'normalBase'], ['child', 'childBase'], ['night', 'nightBase'], ['normalBase', 'normalAdd'], ['childBase', 'childAdd'], ['nightBase', 'nightAdd'], ['normalAdd', 'normalEnd'], ['childAdd', 'childEnd'], ['nightAdd', 'nightEnd']],
  },
  frameWrap: {
    summary: 'Print は基底クラスに 1 つだけ書きます。その中で呼ぶ Wrap は、StarFrame なら星で、BoxFrame なら角かっこで言葉を囲みます。',
    rows: [
      [{ id: 'star', label: 'StarFrame', detail: 'Print("夏")' }, { id: 'box', label: 'BoxFrame', detail: 'Print("夏")' }],
      [{ id: 'starPrint', label: '共通の Print', detail: 'Wrap を呼ぶ', tone: 'reference' }, { id: 'boxPrint', label: '共通の Print', detail: 'Wrap を呼ぶ', tone: 'reference' }],
      [{ id: 'starWrap', label: 'StarFrame の Wrap', detail: '★夏★' }, { id: 'boxWrap', label: 'BoxFrame の Wrap', detail: '[夏]' }],
      [{ id: 'starEnd', label: 'Print に戻って表示', detail: '★夏★ (3 文字)', tone: 'success' }, { id: 'boxEnd', label: 'Print に戻って表示', detail: '[夏] (3 文字)', tone: 'success' }],
    ],
    edges: [['star', 'starPrint'], ['box', 'boxPrint'], ['starPrint', 'starWrap'], ['boxPrint', 'boxWrap'], ['starWrap', 'starEnd'], ['boxWrap', 'boxEnd']],
  },
  pricedTotal: {
    summary: 'Total は、本も食事も IPriced として 1 つずつ取り出します。どちらからも Price を読み、合計に足します。',
    rows: [
      [{ id: 'list', label: '月曜のリスト', detail: '図鑑 ／ カレー 2 皿' }],
      [{ id: 'book', label: '図鑑の Price', detail: '1800', tone: 'reference' }, { id: 'meal', label: 'カレーの Price', detail: '700 円が 2 皿\n1400', tone: 'reference' }],
      [{ id: 'sum', label: '順に足す', detail: '0 → 1800 → 3200', tone: 'value' }],
      [{ id: 'end', label: '表示', detail: '月曜: 3200 円', tone: 'success' }],
    ],
    edges: [['list', 'book'], ['list', 'meal'], ['book', 'sum'], ['meal', 'sum'], ['sum', 'end']],
  },
  urgentNotice: {
    summary: 'Mail は Urgent を書いていないので、既定の実装が「至急」を付けて Mail の Notify へ渡します。Phone は自分の Urgent を使います。宛先は作るときに渡した名前なので、警備室の Phone なら「警備室へすぐ電話」になります。',
    rows: [
      [{ id: 'mail', label: 'Mail の Urgent', detail: '"雨もり"' }, { id: 'phone', label: 'Phone の Urgent', detail: '"雨もり"' }],
      [{ id: 'mailHas', label: '自分で書いたか', detail: '書いていない' }, { id: 'phoneHas', label: '自分で書いたか', detail: '書いた' }],
      [{ id: 'mailUse', label: '既定の実装', detail: '「至急 雨もり」を\nNotify へ渡す', tone: 'reference' }, { id: 'phoneUse', label: 'Phone の処理', detail: 'すぐ電話する', tone: 'reference' }],
      [{ id: 'mailEnd', label: '表示', detail: '総務へメール:\n至急 雨もり', tone: 'success' }, { id: 'phoneEnd', label: '表示', detail: '受付へすぐ電話:\n雨もり\n(警備室なら\n警備室へすぐ電話)', tone: 'success' }],
    ],
    edges: [['mail', 'mailHas'], ['phone', 'phoneHas'], ['mailHas', 'mailUse'], ['phoneHas', 'phoneUse'], ['mailUse', 'mailEnd'], ['phoneUse', 'phoneEnd']],
  },
  recentValues: {
    summary: 'Set を呼ぶたびに、今の値を 1 つ前へ移し、そのあとで新しい値を今の値にします。初めは、両方に同じ値が入っています。',
    rows: [
      [{ id: 'start', label: 'new(10) の直後', detail: '1 つ前 10 ／ 今 10', tone: 'value' }],
      [{ id: 'move1', label: 'Set(15): 先に移す', detail: '1 つ前 10 ／ 今 10' }],
      [{ id: 'set1', label: 'Set(15): 今を替える', detail: '1 つ前 10 ／ 今 15', tone: 'success' }],
      [{ id: 'move2', label: 'Set(12): 先に移す', detail: '1 つ前 15 ／ 今 15' }],
      [{ id: 'set2', label: 'Set(12): 今を替える', detail: '1 つ前 15 ／ 今 12', tone: 'success' }],
    ],
    edges: [['start', 'move1'], ['move1', 'set1'], ['set1', 'move2'], ['move2', 'set2']],
  },
  cheapestItem: {
    summary: '本のリストでは、図鑑から始めて、辞書、絵本と、もっと安い本が出るたびに候補を替えます。画集は高いので替えず、絵本を Book のまま返します。',
    rows: [
      [{ id: 'start', label: '最初の候補', detail: '図鑑 3200 円', tone: 'value' }],
      [{ id: 'second', label: '辞書 2800 円', detail: '安いので替える' }],
      [{ id: 'third', label: '絵本 1200 円', detail: '安いので替える' }],
      [{ id: 'fourth', label: '画集 4000 円', detail: '高いので替えない' }],
      [{ id: 'end', label: '返す本', detail: 'Book の絵本\nTitle を読める', tone: 'success' }],
    ],
    edges: [['start', 'second'], ['second', 'third'], ['third', 'fourth'], ['fourth', 'end']],
  },
  zooName: {
    summary: 'Cat を名前空間の中に移すと、型の名前は Zoo.Animals.Cat になります。using があるので、使う側は Cat と短く書けます。',
    rows: [
      [{ id: 'outside', label: '移す前の型の名前', detail: 'Cat' }],
      [{ id: 'move', label: 'Zoo.Animals の中へ移す', detail: 'Zoo.Animals.Cat', tone: 'reference' }],
      [{ id: 'full', label: 'using がないとき', detail: 'Zoo.Animals.Cat と書く' }, { id: 'short', label: 'using があるとき', detail: 'Cat と書ける' }],
      [{ id: 'same', label: 'どちらも同じ型', detail: 'Zoo.Animals.Cat', tone: 'success' }],
    ],
    edges: [['outside', 'move'], ['move', 'full'], ['move', 'short'], ['full', 'same'], ['short', 'same']],
  },
  twoBalls: {
    summary: 'Toys.Ball と Sports.Ball は、名前の最後が同じでも別のクラスです。どちらの名前空間を書くかで、Play の動きが決まります。',
    rows: [
      [{ id: 'toys', label: 'Toys.Ball', detail: 'ゴム ／ スポンジ', tone: 'reference' }, { id: 'sports', label: 'Sports.Ball', detail: '革 ／ 合成皮革', tone: 'reference' }],
      [{ id: 'toysPlay', label: 'Play() の動き', detail: '転がす' }, { id: 'sportsPlay', label: 'Play() の動き', detail: 'ける' }],
      [{ id: 'toysEnd', label: '表示の例', detail: 'ゴムのボールを\n転がす', tone: 'success' }, { id: 'sportsEnd', label: '表示の例', detail: '革のボールを\nける', tone: 'success' }],
    ],
    edges: [['toys', 'toysPlay'], ['sports', 'sportsPlay'], ['toysPlay', 'toysEnd'], ['sportsPlay', 'sportsEnd']],
  },
  photoFee: {
    summary: '9 枚は 1 枚 30 円、10 枚は 1 枚 25 円です。どちらにも封筒代の 20 円を 1 回だけ足すので、10 枚のほうが安くなります。',
    rows: [
      [{ id: 'nine', label: 'Main から渡す', detail: '9 枚' }, { id: 'ten', label: 'Main から渡す', detail: '10 枚' }],
      [{ id: 'ninePrice', label: '1 枚の値段', detail: '30 円', tone: 'value' }, { id: 'tenPrice', label: '1 枚の値段', detail: '25 円', tone: 'value' }],
      [{ id: 'nineSum', label: '封筒代も足す', detail: '270 + 20' }, { id: 'tenSum', label: '封筒代も足す', detail: '250 + 20' }],
      [{ id: 'nineEnd', label: 'Main に戻る値', detail: '290', tone: 'success' }, { id: 'tenEnd', label: 'Main に戻る値', detail: '270', tone: 'success' }],
    ],
    edges: [['nine', 'ninePrice'], ['ten', 'tenPrice'], ['ninePrice', 'nineSum'], ['tenPrice', 'tenSum'], ['nineSum', 'nineEnd'], ['tenSum', 'tenEnd']],
  },
  counterParts: {
    summary: 'ツールが作った宣言と自分で書いた宣言は、1 つの Counter にまとまります。自分の側に書いた Describe と Reset も、同じ Count を使います。',
    rows: [
      [{ id: 'tool', label: 'ツールが作った宣言', detail: 'Count\nIncrement()' }, { id: 'mine', label: '自分で書く宣言', detail: 'Describe()\nReset()' }],
      [{ id: 'one', label: '1 つの Counter', detail: '4 つのメンバーを持つ', tone: 'reference' }],
      [{ id: 'two', label: '2 回増やす', detail: 'Count = 2', tone: 'value' }],
      [{ id: 'reset', label: 'Reset()', detail: 'Count = 0', tone: 'value' }],
      [{ id: 'again', label: '1 回増やす', detail: 'カウント: 1', tone: 'success' }],
    ],
    edges: [['tool', 'one'], ['mine', 'one'], ['one', 'two'], ['two', 'reset'], ['reset', 'again']],
  },
  copyNumber: {
    summary: '整数を代入すると数そのものが写るので、y を変えても x は 10 のままです。Counter を代入すると参照が写るので、b から変えた数が a からも見えます。',
    rows: [
      [{ id: 'x', label: 'int x', detail: '10', tone: 'value' }, { id: 'a', label: 'Counter a', detail: 'Count = 10', tone: 'reference' }],
      [{ id: 'y', label: 'int y = x', detail: '数を写す\n別々の 2 つ' }, { id: 'b', label: 'Counter b = a', detail: '参照を写す\n同じ 1 つ' }],
      [{ id: 'ySet', label: 'y を 20 にする', detail: 'y だけが変わる' }, { id: 'bSet', label: 'b.Count を 20 にする', detail: '1 つの Count が変わる' }],
      [{ id: 'xEnd', label: 'x を読む', detail: '10', tone: 'success' }, { id: 'aEnd', label: 'a.Count を読む', detail: '20', tone: 'success' }],
    ],
    edges: [['x', 'y'], ['a', 'b'], ['y', 'ySet'], ['b', 'bSet'], ['ySet', 'xEnd'], ['bSet', 'aEnd']],
  },
  areaCalls: {
    summary: 'Area は、呼んだときの幅と高さを読みます。door を呼べば door の数を、r の幅を変えたあとに呼べば変えたあとの数を使います。',
    rows: [
      [{ id: 'r1', label: 'r.Area()', detail: '1 回目' }, { id: 'door', label: 'door.Area()', detail: '別の長方形' }, { id: 'r2', label: 'r.Area()', detail: '幅を変えた後' }],
      [{ id: 'r1Size', label: '幅 ／ 高さ', detail: '4 ／ 3', tone: 'value' }, { id: 'doorSize', label: '幅 ／ 高さ', detail: '2 ／ 5', tone: 'value' }, { id: 'r2Size', label: '幅 ／ 高さ', detail: '6 ／ 3', tone: 'value' }],
      [{ id: 'r1End', label: '面積', detail: '12', tone: 'success' }, { id: 'doorEnd', label: '面積', detail: '10', tone: 'success' }, { id: 'r2End', label: '面積', detail: '18', tone: 'success' }],
    ],
    edges: [['r1', 'r1Size'], ['door', 'doorSize'], ['r2', 'r2Size'], ['r1Size', 'r1End'], ['doorSize', 'doorEnd'], ['r2Size', 'r2End']],
  },
  walletLimits: {
    summary: '残高が 600 円のとき、601 円は 1 円足りないので払えません。600 円は残高とちょうど同じなので払え、残高は 0 円になります。',
    rows: [
      [{ id: 'balance', label: '今の残高', detail: '600 円', tone: 'value' }],
      [{ id: 'over', label: 'Pay(601)', detail: '残高より 1 円多い' }, { id: 'same', label: 'Pay(600)', detail: '残高と同じ' }],
      [{ id: 'stop', label: '払えない', detail: '残高不足と表示', tone: 'warning' }, { id: 'pay', label: '払える', detail: '600 円を引く' }],
      [{ id: 'overEnd', label: '残高', detail: '600 円のまま' }, { id: 'sameEnd', label: '残高', detail: '0 円', tone: 'success' }],
    ],
    edges: [['balance', 'over'], ['balance', 'same'], ['over', 'stop'], ['same', 'pay'], ['stop', 'overEnd'], ['pay', 'sameEnd']],
  },
  constructorShape: {
    summary: 'Person クラスのコンストラクターは、クラスと同じ名前で、戻り値の型を書かない形です。void を書いたり別の名前にしたりすると、コンパイルエラーになります。',
    rows: [
      [{ id: 'good', label: '書いた形', detail: 'public Person()' }, { id: 'void', label: '書いた形', detail: 'public void\nPerson()' }, { id: 'other', label: '書いた形', detail: 'public Human()' }],
      [{ id: 'goodName', label: '名前', detail: 'クラスと同じ' }, { id: 'voidName', label: '名前', detail: 'クラスと同じ' }, { id: 'otherName', label: '名前', detail: 'クラスと違う', tone: 'warning' }],
      [{ id: 'goodType', label: '戻り値の型', detail: 'ない' }, { id: 'voidType', label: '戻り値の型', detail: 'void がある', tone: 'warning' }, { id: 'otherType', label: '戻り値の型', detail: 'ない' }],
      [{ id: 'goodEnd', label: '結果', detail: 'コンストラクター', tone: 'success' }, { id: 'voidEnd', label: '結果', detail: 'コンパイル\nエラー', tone: 'danger' }, { id: 'otherEnd', label: '結果', detail: 'コンパイル\nエラー', tone: 'danger' }],
    ],
    edges: [['good', 'goodName'], ['void', 'voidName'], ['other', 'otherName'], ['goodName', 'goodType'], ['voidName', 'voidType'], ['otherName', 'otherType'], ['goodType', 'goodEnd'], ['voidType', 'voidEnd'], ['otherType', 'otherEnd']],
  },
  requiredOrOptional: {
    summary: '名前のように必ず要る値は、コンストラクターの引数にすると書き忘れに気づけます。あだ名のように省いてよい値は、初期化子で書きたいときだけ指定します。',
    rows: [
      [{ id: 'name', label: '名前', detail: '必ず要る' }, { id: 'nick', label: 'あだ名', detail: 'なくてもよい' }],
      [{ id: 'ctor', label: 'コンストラクターの引数', detail: 'Person("Ann", 20)', tone: 'reference' }, { id: 'init', label: 'オブジェクト初期化子', detail: '{ Nickname = "A" }', tone: 'reference' }],
      [{ id: 'ctorForget', label: '書かなかったとき', detail: 'コンパイルエラーで\n気づける', tone: 'success' }, { id: 'initForget', label: '書かなかったとき', detail: '初めの値のまま\n使える', tone: 'success' }],
    ],
    edges: [['name', 'ctor'], ['nick', 'init'], ['ctor', 'ctorForget'], ['init', 'initForget']],
  },
  twoSteppers: {
    summary: 's は 5 ずつ、t は 3 ずつ増えます。途中で t を呼んでも s の合計は変わらず、次の s は 10 の続きから 15 になります。',
    rows: [
      [{ id: 's0', label: 's', detail: '5 ずつ増やす', tone: 'reference' }, { id: 't0', label: 't', detail: '3 ずつ増やす', tone: 'reference' }],
      [{ id: 's1', label: 's を 2 回呼ぶ', detail: '0 → 5 → 10' }, { id: 't1', label: 't はまだ呼ばない', detail: '0 のまま' }],
      [{ id: 's2', label: 's は呼ばない', detail: '10 のまま' }, { id: 't2', label: 't を 1 回呼ぶ', detail: '0 → 3' }],
      [{ id: 's3', label: 's をもう 1 回呼ぶ', detail: '10 → 15', tone: 'success' }, { id: 't3', label: 't をもう 1 回呼ぶ', detail: '3 → 6', tone: 'success' }],
    ],
    edges: [['s0', 's1'], ['t0', 't1'], ['s1', 's2'], ['t1', 't2'], ['s2', 's3'], ['t2', 't3']],
  },
  ownOrShared: {
    summary: 'Name を読むときは、どの来場者かを先に決めます。Total は全員で 1 つなので、クラス名の Visitor から読みます。',
    rows: [
      [{ id: 'askName', label: '名前を知りたい', detail: '誰の名前？' }, { id: 'askTotal', label: '合計を知りたい', detail: '全員で 1 つ' }],
      [{ id: 'who', label: '一人を選ぶ', detail: 'a というインスタンス', tone: 'reference' }, { id: 'cls', label: '選ばなくてよい', detail: 'Visitor というクラス', tone: 'reference' }],
      [{ id: 'name', label: '読み方', detail: 'a.Name', tone: 'success' }, { id: 'total', label: '読み方', detail: 'Visitor.Total', tone: 'success' }],
    ],
    edges: [['askName', 'who'], ['askTotal', 'cls'], ['who', 'name'], ['cls', 'total']],
  },
  reachFromMethod: {
    summary: 'インスタンスから呼ぶメソッドは、自分の値も共有の値も名前だけで使えます。static メソッドが名前だけで使えるのは共有の値です。一人ずつの値は、引数で受け取った相手から読みます。',
    rows: [
      [{ id: 'own', label: 'インスタンスから呼ぶ', detail: 'd1.Describe()' }, { id: 'stat', label: 'クラス名から呼ぶ', detail: 'Dice.Compare(d1, d2)' }],
      [{ id: 'ownThis', label: 'this', detail: 'd1 を指す', tone: 'reference' }, { id: 'statThis', label: 'this', detail: 'ない', tone: 'warning' }],
      [{ id: 'ownValue', label: '一人ずつの Sides', detail: '名前だけで読める' }, { id: 'statValue', label: '一人ずつの Sides', detail: 'x.Sides のように\n相手を書く' }],
      [{ id: 'ownShared', label: '共有の static フィールド', detail: '名前だけで読める', tone: 'success' }, { id: 'statShared', label: '共有の static フィールド', detail: '名前だけで読める', tone: 'success' }],
    ],
    edges: [['own', 'ownThis'], ['stat', 'statThis'], ['ownThis', 'ownValue'], ['statThis', 'statValue'], ['ownValue', 'ownShared'], ['statValue', 'statShared']],
  },
  withoutStatic: {
    summary: 'static がないと、アオとユイがチームの点を別々に持ちます。static を付けると 1 つになり、2 人の得点が同じ場所に集まります。',
    rows: [
      [{ id: 'no', label: 'static がない', detail: 'TeamScore が\n一人に 1 つ' }, { id: 'yes', label: 'static がある', detail: 'TeamScore が\n全員で 1 つ' }],
      [{ id: 'noAo', label: 'アオが 3 点', detail: 'アオの分が 3' }, { id: 'yesAo', label: 'アオが 3 点', detail: '全員の分が 3' }],
      [{ id: 'noYui', label: 'ユイが 5 点', detail: 'ユイの分が 5' }, { id: 'yesYui', label: 'ユイが 5 点', detail: '3 に 5 を足す' }],
      [{ id: 'noEnd', label: 'ユイが見るチームの点', detail: '5', tone: 'warning' }, { id: 'yesEnd', label: 'ユイが見るチームの点', detail: '8', tone: 'success' }],
    ],
    edges: [['no', 'noAo'], ['yes', 'yesAo'], ['noAo', 'noYui'], ['yesAo', 'yesYui'], ['noYui', 'noEnd'], ['yesYui', 'yesEnd']],
  },
  copyOrInherit: {
    summary: '食べる処理を 2 つのクラスに書き写すと、直すときは 2 か所です。共通のクラスに 1 つだけ書けば、1 か所を直すだけで犬にも猫にも届きます。',
    rows: [
      [{ id: 'copy', label: '書き写したとき', detail: 'Dog と Cat に\n同じ処理' }, { id: 'inherit', label: '継承したとき', detail: '共通のクラスに\n処理が 1 つ' }],
      [{ id: 'copyFix', label: '食べる処理を直す', detail: '2 か所' }, { id: 'inheritFix', label: '食べる処理を直す', detail: '1 か所' }],
      [{ id: 'copyEnd', label: '片方を忘れると', detail: '犬と猫で動きがずれる', tone: 'warning' }, { id: 'inheritEnd', label: '直したあと', detail: '犬にも猫にも届く', tone: 'success' }],
    ],
    edges: [['copy', 'copyFix'], ['inherit', 'inheritFix'], ['copyFix', 'copyEnd'], ['inheritFix', 'inheritEnd']],
  },
  memberReach: {
    summary: 'private はそのクラスの中だけ、protected は派生クラスの中まで、public は外まで届きます。',
    rows: [
      [{ id: 'pri', label: 'private', tone: 'reference' }, { id: 'pro', label: 'protected', tone: 'reference' }, { id: 'pub', label: 'public', tone: 'reference' }],
      [{ id: 'priIn', label: 'そのクラス', detail: '使える', tone: 'success' }, { id: 'proIn', label: 'そのクラス', detail: '使える', tone: 'success' }, { id: 'pubIn', label: 'そのクラス', detail: '使える', tone: 'success' }],
      [{ id: 'priSub', label: '派生クラス', detail: '使えない', tone: 'warning' }, { id: 'proSub', label: '派生クラス', detail: '使える', tone: 'success' }, { id: 'pubSub', label: '派生クラス', detail: '使える', tone: 'success' }],
      [{ id: 'priOut', label: 'それ以外', detail: '使えない', tone: 'warning' }, { id: 'proOut', label: 'それ以外', detail: '使えない', tone: 'warning' }, { id: 'pubOut', label: 'それ以外', detail: '使える', tone: 'success' }],
    ],
    edges: [['pri', 'priIn'], ['pro', 'proIn'], ['pub', 'pubIn'], ['priIn', 'priSub'], ['proIn', 'proSub'], ['pubIn', 'pubSub'], ['priSub', 'priOut'], ['proSub', 'proOut'], ['pubSub', 'pubOut']],
  },
  healTwo: {
    summary: 'hero と friend は、別々の hp を持ちます。足す前に、上限まであといくつかと回復量を比べ、小さいほうを足します。hero は残り 20 しか足せないので 100 で止まり、friend は 12 をそのまま足して 17 です。int.MaxValue のような大きな回復量でも、足すのは残りの 83 だけなので、int の上限を超えません。',
    rows: [
      [{ id: 'hero', label: 'hero', detail: 'hp = 80', tone: 'reference' }, { id: 'friend', label: 'friend', detail: 'hp = 5', tone: 'reference' }, { id: 'friend2', label: 'friend', detail: 'hp = 17', tone: 'reference' }],
      [{ id: 'heroHeal', label: 'Heal(30)', detail: '上限まで あと 20' }, { id: 'friendHeal', label: 'Heal(12)', detail: '上限まで あと 95' }, { id: 'friend2Heal', label: 'Heal(int.MaxValue)', detail: '上限まで あと 83' }],
      [{ id: 'heroCheck', label: '小さいほうを足す', detail: '30 と 20 → 20' }, { id: 'friendCheck', label: '小さいほうを足す', detail: '12 と 95 → 12' }, { id: 'friend2Check', label: '小さいほうを足す', detail: '約 21 億と 83\n→ 83' }],
      [{ id: 'heroEnd', label: '残る hp', detail: '100', tone: 'success' }, { id: 'friendEnd', label: '残る hp', detail: '17', tone: 'success' }, { id: 'friend2End', label: '残る hp', detail: '100', tone: 'success' }],
    ],
    edges: [['hero', 'heroHeal'], ['friend', 'friendHeal'], ['friend2', 'friend2Heal'], ['heroHeal', 'heroCheck'], ['friendHeal', 'friendCheck'], ['friend2Heal', 'friend2Check'], ['heroCheck', 'heroEnd'], ['friendCheck', 'friendEnd'], ['friend2Check', 'friend2End']],
  },
  addNewKind: {
    summary: '種類を増やすときは、Speak を上書きした Bird クラスを足します。foreach の中の a.Speak() は、そのまま鳥にも使えます。',
    rows: [
      [{ id: 'dog', label: 'Dog', detail: '前からある' }, { id: 'cat', label: 'Cat', detail: '前からある' }, { id: 'bird', label: 'Bird', detail: '新しく足す', tone: 'value' }],
      [{ id: 'loop', label: '呼び出す側は変えない', detail: 'a.Speak()', code: true, tone: 'reference' }],
      [{ id: 'dogEnd', label: '動く処理', detail: '犬の Speak', tone: 'success' }, { id: 'catEnd', label: '動く処理', detail: '猫の Speak', tone: 'success' }, { id: 'birdEnd', label: '動く処理', detail: '鳥の Speak', tone: 'success' }],
    ],
    edges: [['dog', 'loop'], ['cat', 'loop'], ['bird', 'loop'], ['loop', 'dogEnd'], ['loop', 'catEnd'], ['loop', 'birdEnd']],
  },
  chooseTypeCheck: {
    summary: '自分で書き換えられるクラスなら、型ごとの処理を virtual メソッドにします。書き換えられないクラスや object で受け取った値なら、型を調べて分けます。',
    rows: [
      [{ id: 'ask', label: '型ごとに処理を変えたい', detail: 'そのクラスを書き換えられる？' }],
      [{ id: 'yes', label: '書き換えられる', detail: '自分で作った動物など' }, { id: 'no', label: '書き換えられない', detail: 'int や string など' }],
      [{ id: 'virtual', label: 'virtual と override', detail: '処理を各クラスに書く', tone: 'reference' }, { id: 'pattern', label: '型パターン', detail: '受け取った側で分ける', tone: 'reference' }],
      [{ id: 'virtualEnd', label: '種類を増やすとき', detail: 'クラスを足すだけ', tone: 'success' }, { id: 'patternEnd', label: '種類を増やすとき', detail: '分ける所に腕を足す', tone: 'success' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'virtual'], ['no', 'pattern'], ['virtual', 'virtualEnd'], ['pattern', 'patternEnd']],
  },
  payMore: {
    summary: '同じ Pay の呼び出しでも、高橋は時給 1250 円と 12 時間を掛けた額、林は月給そのままの額になります。',
    rows: [
      [{ id: 'takahashi', label: '高橋', detail: 'PartTime', tone: 'reference' }, { id: 'hayashi', label: '林', detail: 'FullTime', tone: 'reference' }],
      [{ id: 'takahashiHas', label: '渡した値', detail: '1250 円 ／ 12 時間', tone: 'value' }, { id: 'hayashiHas', label: '渡した値', detail: '245000 円', tone: 'value' }],
      [{ id: 'takahashiPay', label: 'Pay()', detail: '時給と時間を掛ける' }, { id: 'hayashiPay', label: 'Pay()', detail: '月給をそのまま返す' }],
      [{ id: 'takahashiEnd', label: '給与', detail: '15000', tone: 'success' }, { id: 'hayashiEnd', label: '給与', detail: '245000', tone: 'success' }],
    ],
    edges: [['takahashi', 'takahashiHas'], ['hayashi', 'hayashiHas'], ['takahashiHas', 'takahashiPay'], ['hayashiHas', 'hayashiPay'], ['takahashiPay', 'takahashiEnd'], ['hayashiPay', 'hayashiEnd']],
  },
  trickyTypes: {
    summary: '-7 は整数です。"10" は数字に見えても文字列で、長さは 2 です。空の文字列も文字列で、長さは 0 です。',
    rows: [
      [{ id: 'minus', label: '渡す値', detail: '-7' }, { id: 'digits', label: '渡す値', detail: '"10"' }, { id: 'empty', label: '渡す値', detail: '""' }],
      [{ id: 'minusType', label: '入っている型', detail: 'int', tone: 'value' }, { id: 'digitsType', label: '入っている型', detail: 'string', tone: 'reference' }, { id: 'emptyType', label: '入っている型', detail: 'string', tone: 'reference' }],
      [{ id: 'minusEnd', label: '返す文字列', detail: '整数: -7', tone: 'success' }, { id: 'digitsEnd', label: '返す文字列', detail: '文字列\n(長さ 2)', tone: 'success' }, { id: 'emptyEnd', label: '返す文字列', detail: '文字列\n(長さ 0)', tone: 'success' }],
    ],
    edges: [['minus', 'minusType'], ['digits', 'digitsType'], ['empty', 'emptyType'], ['minusType', 'minusEnd'], ['digitsType', 'digitsEnd'], ['emptyType', 'emptyEnd']],
  },
  boxValueUse: {
    summary: 'Box<int> の Value は int なので、そのまま 1 を足せます。Box<string> の Value は string なので、そのまま Length を読めます。',
    rows: [
      [{ id: 'a', label: 'Box<int> a', detail: 'Value = 5', tone: 'reference' }, { id: 'b', label: 'Box<string> b', detail: 'Value = abc', tone: 'reference' }],
      [{ id: 'aType', label: 'Value の型', detail: 'int', tone: 'value' }, { id: 'bType', label: 'Value の型', detail: 'string', tone: 'value' }],
      [{ id: 'aUse', label: 'そのまま使う', detail: 'a.Value + 1' }, { id: 'bUse', label: 'そのまま使う', detail: 'b.Value.Length' }],
      [{ id: 'aEnd', label: '結果', detail: '6', tone: 'success' }, { id: 'bEnd', label: '結果', detail: '3', tone: 'success' }],
    ],
    edges: [['a', 'aType'], ['b', 'bType'], ['aType', 'aUse'], ['bType', 'bUse'], ['aUse', 'aEnd'], ['bUse', 'bEnd']],
  },
  firstStrings: {
    summary: '先頭が 0 のリストも、空ではないので 0 を返します。文字列のリストでも同じ処理で、x を返すか、空ならなしを返します。',
    rows: [
      [{ id: 'zero', label: 'リスト', detail: '[0]' }, { id: 'xy', label: 'リスト', detail: '[x, y]' }, { id: 'none', label: 'リスト', detail: '空の文字列リスト' }],
      [{ id: 'zeroCount', label: '個数', detail: '1', tone: 'value' }, { id: 'xyCount', label: '個数', detail: '2', tone: 'value' }, { id: 'noneCount', label: '個数', detail: '0', tone: 'value' }],
      [{ id: 'zeroEnd', label: '返す値', detail: '先頭の 0', tone: 'success' }, { id: 'xyEnd', label: '返す値', detail: '先頭の x', tone: 'success' }, { id: 'noneEnd', label: '返す値', detail: '代わりのなし', tone: 'success' }],
    ],
    edges: [['zero', 'zeroCount'], ['xy', 'xyCount'], ['none', 'noneCount'], ['zeroCount', 'zeroEnd'], ['xyCount', 'xyEnd'], ['noneCount', 'noneEnd']],
  },
  constraintGate: {
    summary: 'where T : IComparable<T> と書いた Larger には、int も string も渡せます。比べ方を決めていない自作の Book を渡すと、実行する前のコンパイルで止まります。',
    rows: [
      [{ id: 'int', label: '渡す型', detail: 'int' }, { id: 'string', label: '渡す型', detail: 'string' }, { id: 'book', label: '渡す型', detail: '自作の Book' }],
      [{ id: 'intHas', label: 'IComparable<T>', detail: '実装している' }, { id: 'stringHas', label: 'IComparable<T>', detail: '実装している' }, { id: 'bookHas', label: 'IComparable<T>', detail: '実装していない', tone: 'warning' }],
      [{ id: 'intEnd', label: 'Larger を呼ぶと', detail: '動く', tone: 'success' }, { id: 'stringEnd', label: 'Larger を呼ぶと', detail: '動く', tone: 'success' }, { id: 'bookEnd', label: 'Larger を呼ぶと', detail: 'コンパイル\nエラー', tone: 'danger' }],
    ],
    edges: [['int', 'intHas'], ['string', 'stringHas'], ['book', 'bookHas'], ['intHas', 'intEnd'], ['stringHas', 'stringEnd'], ['bookHas', 'bookEnd']],
  },
  cheapestFirst: {
    summary: 'snacks では、先頭のあめがいちばん安い 100 円です。今の候補と比べれば、ケーキもプリンもあめより高いので、あめのままです。すぐ前のものと比べると、プリンはケーキより安いので候補が替わり、あめを見落とします。',
    rows: [
      [{ id: 'best', label: '今の候補と比べる', detail: '候補: あめ 100 円', tone: 'value' }, { id: 'prev', label: 'すぐ前と比べる', detail: '候補: あめ 100 円', tone: 'value' }],
      [{ id: 'bestCake', label: 'ケーキ 300 円', detail: 'あめより高い\n替えない' }, { id: 'prevCake', label: 'ケーキ 300 円', detail: 'すぐ前のあめより高い\n替えない' }],
      [{ id: 'bestPudding', label: 'プリン 200 円', detail: 'あめより高い\n替えない' }, { id: 'prevPudding', label: 'プリン 200 円', detail: 'すぐ前のケーキより安い\n替えてしまう', tone: 'warning' }],
      [{ id: 'bestEnd', label: '返すもの', detail: 'あめ', tone: 'success' }, { id: 'prevEnd', label: '返すもの', detail: 'プリン(間違い)', tone: 'warning' }],
    ],
    edges: [['best', 'bestCake'], ['prev', 'prevCake'], ['bestCake', 'bestPudding'], ['prevCake', 'prevPudding'], ['bestPudding', 'bestEnd'], ['prevPudding', 'prevEnd']],
  },
  taxBigPrice: {
    summary: '200000009 円の金の像は、税込で 220000009 円です。先に 11 を掛けると途中の値が 22 億を超え、int の上限の約 21 億を超えて、負の数になります。先に 10 で割れば、途中の値は 20000000 なので、足しても上限を超えません。',
    rows: [
      [{ id: 'mul', label: 'Price * 11 / 10', detail: '200000009', tone: 'reference' }, { id: 'div', label: 'Price + Price / 10', detail: '200000009', tone: 'reference' }],
      [{ id: 'mulStep', label: '先に 11 を掛ける', detail: '2200000099\n(int の上限を超える)', tone: 'warning' }, { id: 'divStep', label: '先に 10 で割る', detail: '20000000\n(0.9 円は切り捨て)' }],
      [{ id: 'mulEnd', label: '結果', detail: '-209496719\n(正しい値にならない)', tone: 'warning' }, { id: 'divEnd', label: '価格に足す', detail: '220000009', tone: 'success' }],
    ],
    edges: [['mul', 'mulStep'], ['div', 'divStep'], ['mulStep', 'mulEnd'], ['divStep', 'divEnd']],
  },
  taxFloor: {
    summary: '税は、価格を 10 で割った数です。55 円の税は 5.5 円になるところを、整数の割り算なので 5 円です。価格に税を足すと 60 円です。値段を書かなかった試供品は 0 円です。',
    rows: [
      [{ id: 'tea', label: 'お茶', detail: '200 円' }, { id: 'gum', label: 'ガム', detail: '55 円' }, { id: 'free', label: '試供品', detail: '指定なし → 0 円' }],
      [{ id: 'teaMul', label: '10 で割って税', detail: '20' }, { id: 'gumMul', label: '10 で割って税', detail: '5\n(端数を切り捨て)' }, { id: 'freeMul', label: '10 で割って税', detail: '0' }],
      [{ id: 'teaEnd', label: '価格に足す', detail: '220 円', tone: 'success' }, { id: 'gumEnd', label: '価格に足す', detail: '60 円', tone: 'success' }, { id: 'freeEnd', label: '価格に足す', detail: '0 円', tone: 'success' }],
    ],
    edges: [['tea', 'teaMul'], ['gum', 'gumMul'], ['free', 'freeMul'], ['teaMul', 'teaEnd'], ['gumMul', 'gumEnd'], ['freeMul', 'freeEnd']],
  },
  chainOrRepeat: {
    summary: '3 つのコンストラクターに同じ保存の処理を書くと、直すときに 3 か所を見ます。this(...) でつなぐと、保存の処理は 1 か所だけになります。',
    rows: [
      [{ id: 'repeat', label: '同じ処理を書き写す', detail: '3 つのコンストラクター' }, { id: 'chain', label: 'this(...) でつなぐ', detail: '3 つのコンストラクター' }],
      [{ id: 'repeatSave', label: '保存の処理', detail: '3 か所にある' }, { id: 'chainSave', label: '保存の処理', detail: '引数が多い 1 つだけ', tone: 'reference' }],
      [{ id: 'repeatEnd', label: '直すとき', detail: '1 か所でも忘れると\nずれる', tone: 'warning' }, { id: 'chainEnd', label: '直すとき', detail: '1 か所で済む', tone: 'success' }],
    ],
    edges: [['repeat', 'repeatSave'], ['chain', 'chainSave'], ['repeatSave', 'repeatEnd'], ['chainSave', 'chainEnd']],
  },
  taxiMembers: {
    summary: 'Taxi に書くのは Fare と Ride だけです。Name・Distance・Drive・Show は Vehicle から引き継ぐので、Taxi からもそのまま使えます。',
    rows: [
      [{ id: 'vehicle', label: 'Vehicle に書いたもの', detail: 'Name ／ Distance\nDrive ／ Show', tone: 'reference' }],
      [{ id: 'taxi', label: 'Taxi に足すもの', detail: 'Fare ／ Ride', tone: 'value' }],
      [{ id: 'all', label: 'taxi から使えるもの', detail: '6 つすべて', tone: 'success' }],
    ],
    edges: [['vehicle', 'taxi'], ['taxi', 'all']],
  },
  fareTen: {
    summary: '初乗り 200 円、1 km 30 円に変えると、10 km のふつうの運賃は 500 円です。こどもは半分の 250 円、深夜は 500 円足した 1000 円です。運賃の決め方を変えても、こどもと深夜は base.Price で同じ計算を使うので、一緒に変わります。',
    rows: [
      [{ id: 'normal', label: 'ふつう', detail: 'Price(10)' }, { id: 'child', label: 'こども', detail: 'Price(10)' }, { id: 'night', label: '深夜', detail: 'Price(10)' }],
      [{ id: 'normalBase', label: 'ふつうの運賃', detail: '200 + 10 × 30\n= 500', tone: 'value' }, { id: 'childBase', label: 'base.Price(10)', detail: '500', tone: 'value' }, { id: 'nightBase', label: 'base.Price(10)', detail: '500', tone: 'value' }],
      [{ id: 'normalEnd', label: '運賃', detail: '500 円', tone: 'success' }, { id: 'childEnd', label: '半分にする', detail: '250 円', tone: 'success' }, { id: 'nightEnd', label: '500 円足す', detail: '1000 円', tone: 'success' }],
    ],
    edges: [['normal', 'normalBase'], ['child', 'childBase'], ['night', 'nightBase'], ['normalBase', 'normalEnd'], ['childBase', 'childEnd'], ['nightBase', 'nightEnd']],
  },
  totalDays: {
    summary: '火曜はパン 150 円が 3 個で 450 円です。水曜のリストは空なので、foreach は一度も足さず、初めの 0 を返します。木曜は 3 つの品物を、最後の地図まで足して 2500 円です。',
    rows: [
      [{ id: 'tue', label: '火曜のリスト', detail: 'パン 3 個' }, { id: 'wed', label: '水曜のリスト', detail: '空' }, { id: 'thu', label: '木曜のリスト', detail: '絵本 ／ うどん ／ 地図' }],
      [{ id: 'tueLoop', label: '取り出す品物', detail: '1 つ' }, { id: 'wedLoop', label: '取り出す品物', detail: 'なし' }, { id: 'thuLoop', label: '取り出す品物', detail: '3 つ' }],
      [{ id: 'tueSum', label: '合計', detail: '0 → 450', tone: 'value' }, { id: 'wedSum', label: '合計', detail: '0 のまま', tone: 'value' }, { id: 'thuSum', label: '合計', detail: '0 → 900 → 1300\n→ 2500', tone: 'value' }],
      [{ id: 'tueEnd', label: '表示', detail: '火曜: 450 円', tone: 'success' }, { id: 'wedEnd', label: '表示', detail: '水曜: 0 円', tone: 'success' }, { id: 'thuEnd', label: '表示', detail: '木曜: 2500 円', tone: 'success' }],
    ],
    edges: [['tue', 'tueLoop'], ['wed', 'wedLoop'], ['thu', 'thuLoop'], ['tueLoop', 'tueSum'], ['wedLoop', 'wedSum'], ['thuLoop', 'thuSum'], ['tueSum', 'tueEnd'], ['wedSum', 'wedEnd'], ['thuSum', 'thuEnd']],
  },
} satisfies Record<string, ConceptDiagram>;
