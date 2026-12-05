import type { ConceptDiagram } from '../reference/concept-diagram';

export const oopDiagrams = {
  separatePeople: {
    summary: 'Ann と Bob を別々に作ると、渡した名前と年齢はそれぞれの人に保存され、それぞれの Introduce に使われます。',
    rows: [
      [
        { id: 'separatePeople-0-0', label: 'ann に渡す', detail: 'Ann ／ 20' },
        { id: 'separatePeople-0-1', label: 'bob に渡す', detail: 'Bob ／ 35' },
      ],
      [
        { id: 'separatePeople-1-0', label: 'ann のコンストラクター', detail: 'name = Ann\nage = 20' },
        { id: 'separatePeople-1-1', label: 'bob のコンストラクター', detail: 'name = Bob\nage = 35' },
      ],
      [
        { id: 'separatePeople-2-0', label: 'Name に保存', detail: 'Name ← Ann', tone: 'reference' },
        { id: 'separatePeople-2-1', label: 'Name に保存', detail: 'Name ← Bob', tone: 'reference' },
      ],
      [
        { id: 'separatePeople-3-0', label: 'Age に保存', detail: 'Age ← 20', tone: 'reference' },
        { id: 'separatePeople-3-1', label: 'Age に保存', detail: 'Age ← 35', tone: 'reference' },
      ],
      [
        { id: 'separatePeople-4-0', label: 'ann.Introduce()', detail: 'ann の Name・Age' },
        { id: 'separatePeople-4-1', label: 'bob.Introduce()', detail: 'bob の Name・Age' },
      ],
      [
        { id: 'separatePeople-5-0', label: '表示', detail: 'Ann (20 歳)', tone: 'success' },
        { id: 'separatePeople-5-1', label: '表示', detail: 'Bob (35 歳)', tone: 'success' },
      ],
    ],
    edges: [
      ['separatePeople-0-0', 'separatePeople-1-0'],
      ['separatePeople-0-1', 'separatePeople-1-1'],
      ['separatePeople-1-0', 'separatePeople-2-0'],
      ['separatePeople-1-1', 'separatePeople-2-1'],
      ['separatePeople-2-0', 'separatePeople-3-0'],
      ['separatePeople-2-1', 'separatePeople-3-1'],
      ['separatePeople-3-0', 'separatePeople-4-0'],
      ['separatePeople-3-1', 'separatePeople-4-1'],
      ['separatePeople-4-0', 'separatePeople-5-0'],
      ['separatePeople-4-1', 'separatePeople-5-1'],
    ],
  },
  thisFields: {
    summary: '右側の name と age は受け取った値、左側の Name と Age は作っている人の保存先で、this を省いても同じ場所に入ります。',
    rows: [
      [
        { id: 'thisFields-0-0', label: '受け取る値', detail: 'name = Ann\nage = 20', tone: 'value' },
      ],
      [
        { id: 'thisFields-1-0', label: 'this を付ける', detail: 'this.Name ← name\nthis.Age ← age' },
        { id: 'thisFields-1-1', label: '省く', detail: 'Name ← name\nAge ← age' },
      ],
      [
        { id: 'thisFields-2-0', label: '同じ人のフィールド', detail: 'Name = Ann ／ Age = 20', tone: 'reference' },
      ],
    ],
    edges: [
      ['thisFields-0-0', 'thisFields-1-0'],
      ['thisFields-0-0', 'thisFields-1-1'],
      ['thisFields-1-0', 'thisFields-2-0'],
      ['thisFields-1-1', 'thisFields-2-0'],
    ],
  },
  bagChain: {
    summary: '袋では価格の 0 と個数の 1 を順に補い、3 引数のコンストラクターを実行してから呼び出し元へ戻ります。',
    rows: [
      [
        { id: 'bagChain-0-0', label: 'bag を作る', detail: '袋' },
      ],
      [
        { id: 'bagChain-1-0', label: '1 引数から 2 引数へ', detail: '袋 ／ 0円' },
      ],
      [
        { id: 'bagChain-2-0', label: '2 引数から 3 引数へ', detail: '袋 ／ 0円 ／ 1個' },
      ],
      [
        { id: 'bagChain-3-0', label: '3 引数の本体', detail: 'Name = 袋\nPrice = 0 ／ Count = 1', tone: 'reference' },
      ],
      [
        { id: 'bagChain-4-0', label: '2 引数の本体へ戻る', detail: '空の { }' },
      ],
      [
        { id: 'bagChain-5-0', label: '1 引数の本体へ戻る', detail: '空の { }' },
      ],
      [
        { id: 'bagChain-6-0', label: 'bag.Show() の表示', detail: '袋: 0円 x 1', tone: 'success' },
      ],
    ],
    edges: [
      ['bagChain-0-0', 'bagChain-1-0'],
      ['bagChain-1-0', 'bagChain-2-0'],
      ['bagChain-2-0', 'bagChain-3-0'],
      ['bagChain-3-0', 'bagChain-4-0'],
      ['bagChain-4-0', 'bagChain-5-0'],
      ['bagChain-5-0', 'bagChain-6-0'],
    ],
  },
  itemRoutes: {
    summary: 'ペンは全値を渡し、ノートは個数だけを補い、袋は価格と個数を補って、同じ 3 引数の保存処理に届きます。',
    rows: [
      [
        { id: 'itemRoutes-0-0', label: 'pen', detail: 'ペン ／ 150 ／ 3' },
        { id: 'itemRoutes-0-1', label: 'note', detail: 'ノート ／ 200' },
        { id: 'itemRoutes-0-2', label: 'bag', detail: '袋' },
      ],
      [
        { id: 'itemRoutes-1-0', label: 'そのまま', detail: '150円 ／ 3個' },
        { id: 'itemRoutes-1-1', label: '個数を補う', detail: '200円 ／ 1個' },
        { id: 'itemRoutes-1-2', label: '価格・個数を補う', detail: '0円 ／ 1個' },
      ],
      [
        { id: 'itemRoutes-2-0', label: '3 引数の本体', detail: 'Name・Price・Count に保存', tone: 'reference' },
      ],
    ],
    edges: [
      ['itemRoutes-0-0', 'itemRoutes-1-0'],
      ['itemRoutes-0-0', 'itemRoutes-1-1'],
      ['itemRoutes-0-0', 'itemRoutes-1-2'],
      ['itemRoutes-0-1', 'itemRoutes-1-0'],
      ['itemRoutes-0-1', 'itemRoutes-1-1'],
      ['itemRoutes-0-1', 'itemRoutes-1-2'],
      ['itemRoutes-0-2', 'itemRoutes-1-0'],
      ['itemRoutes-0-2', 'itemRoutes-1-1'],
      ['itemRoutes-0-2', 'itemRoutes-1-2'],
      ['itemRoutes-1-0', 'itemRoutes-2-0'],
      ['itemRoutes-1-1', 'itemRoutes-2-0'],
      ['itemRoutes-1-2', 'itemRoutes-2-0'],
    ],
  },
  settingsInit: {
    summary: 's と t は同じ初期値から作られ、指定した項目だけを上書きするため、t の Dark には false が残ります。',
    rows: [
      [
        { id: 'settingsInit-0-0', label: 's を作った直後', detail: '無題 ／ 10pt ／ false' },
        { id: 'settingsInit-0-1', label: 't を作った直後', detail: '無題 ／ 10pt ／ false' },
      ],
      [
        { id: 'settingsInit-1-0', label: 'Title を設定', detail: 'メモ帳 ／ 10pt ／ false' },
        { id: 'settingsInit-1-1', label: 'Title を設定', detail: '電卓 ／ 10pt ／ false' },
      ],
      [
        { id: 'settingsInit-2-0', label: 'FontSize を設定', detail: 'メモ帳 ／ 14pt ／ false' },
        { id: 'settingsInit-2-1', label: 'FontSize を設定', detail: '電卓 ／ 12pt ／ false' },
      ],
      [
        { id: 'settingsInit-3-0', label: 'Dark を設定', detail: 'メモ帳 ／ 14pt ／ true', tone: 'reference' },
        { id: 'settingsInit-3-1', label: 'Dark の指定なし', detail: '電卓 ／ 12pt ／ false', tone: 'reference' },
      ],
      [
        { id: 'settingsInit-4-0', label: 's.Show()', detail: 'ダーク=True', tone: 'success' },
        { id: 'settingsInit-4-1', label: 't.Show()', detail: 'ダーク=False', tone: 'success' },
      ],
    ],
    edges: [
      ['settingsInit-0-0', 'settingsInit-1-0'],
      ['settingsInit-0-1', 'settingsInit-1-1'],
      ['settingsInit-1-0', 'settingsInit-2-0'],
      ['settingsInit-1-1', 'settingsInit-2-1'],
      ['settingsInit-2-0', 'settingsInit-3-0'],
      ['settingsInit-2-1', 'settingsInit-3-1'],
      ['settingsInit-3-0', 'settingsInit-4-0'],
      ['settingsInit-3-1', 'settingsInit-4-1'],
    ],
  },
  heroDamage: {
    summary: '勇者の hp は 30 から 12 のダメージで 18 となり、次の 25 のダメージでは負になった値を 0 に直して表示します。',
    rows: [
      [
        { id: 'heroDamage-0-0', label: 'new Player に渡す', detail: 'name = 勇者 ／ maxHp = 30' },
      ],
      [
        { id: 'heroDamage-1-0', label: '作った直後', detail: 'hp = 30', tone: 'reference' },
      ],
      [
        { id: 'heroDamage-2-0', label: 'Hit(12)', detail: '30 − 12 = 18' },
      ],
      [
        { id: 'heroDamage-3-0', label: '最初の Hit の表示', detail: '勇者 は 12 のダメージ', tone: 'success' },
      ],
      [
        { id: 'heroDamage-4-0', label: 'Hit(25) の引き算', detail: '18 − 25 = −7' },
      ],
      [
        { id: 'heroDamage-5-0', label: 'hp < 0 のとき', detail: 'hp = 0', tone: 'warning' },
      ],
      [
        { id: 'heroDamage-6-0', label: '次の Hit の表示', detail: '勇者 は 25 のダメージ', tone: 'success' },
      ],
      [
        { id: 'heroDamage-7-0', label: 'Show() の表示', detail: '勇者: HP 0', tone: 'success' },
      ],
    ],
    edges: [
      ['heroDamage-0-0', 'heroDamage-1-0'],
      ['heroDamage-1-0', 'heroDamage-2-0'],
      ['heroDamage-2-0', 'heroDamage-3-0'],
      ['heroDamage-3-0', 'heroDamage-4-0'],
      ['heroDamage-4-0', 'heroDamage-5-0'],
      ['heroDamage-5-0', 'heroDamage-6-0'],
      ['heroDamage-6-0', 'heroDamage-7-0'],
    ],
  },
  primaryStorage: {
    summary: 'name はあとで呼ぶ Show でも使うため保存され、maxHp は最初に hp へ値を渡すためだけに使われます。',
    rows: [
      [
        { id: 'primaryStorage-0-0', label: 'name', detail: '勇者', tone: 'value' },
        { id: 'primaryStorage-0-1', label: 'maxHp', detail: '30', tone: 'value' },
      ],
      [
        { id: 'primaryStorage-1-0', label: 'あとでも読む', detail: 'Hit・Show' },
        { id: 'primaryStorage-1-1', label: '作るときに使う', detail: 'hp の初期値' },
      ],
      [
        { id: 'primaryStorage-2-0', label: '名前を保存', detail: '勇者', tone: 'reference' },
        { id: 'primaryStorage-2-1', label: 'hp を保存', detail: '30 → 18 → 0', tone: 'reference' },
      ],
    ],
    edges: [
      ['primaryStorage-0-0', 'primaryStorage-1-0'],
      ['primaryStorage-0-1', 'primaryStorage-1-1'],
      ['primaryStorage-1-0', 'primaryStorage-2-0'],
      ['primaryStorage-1-1', 'primaryStorage-2-1'],
    ],
  },
  petExercise: {
    summary: 'ペットの演習ではタマとポチを別々に準備し、それぞれに渡した名前と年齢で Describe の表示を作ります。',
    rows: [
      [
        { id: 'petExercise-0-0', label: 'cat に渡す', detail: 'タマ ／ 3' },
        { id: 'petExercise-0-1', label: 'dog に渡す', detail: 'ポチ ／ 5' },
      ],
      [
        { id: 'petExercise-1-0', label: 'cat の保存先', detail: 'Name ／ Age', tone: 'reference' },
        { id: 'petExercise-1-1', label: 'dog の保存先', detail: 'Name ／ Age', tone: 'reference' },
      ],
      [
        { id: 'petExercise-2-0', label: 'cat.Describe()', detail: 'タマは3歳です', tone: 'success' },
        { id: 'petExercise-2-1', label: 'dog.Describe()', detail: 'ポチは5歳です', tone: 'success' },
      ],
    ],
    edges: [
      ['petExercise-0-0', 'petExercise-1-0'],
      ['petExercise-0-1', 'petExercise-1-1'],
      ['petExercise-1-0', 'petExercise-2-0'],
      ['petExercise-1-1', 'petExercise-2-1'],
    ],
  },
  stepperExercise: {
    summary: 'Stepper の演習では保存した合計を次の Next に引き継ぐので、同じ 5 を足しても戻り値は 5、10、15 と変わります。',
    rows: [
      [
        { id: 'stepperExercise-0-0', label: '作った直後', detail: 'step = 5 ／ total = 0' },
      ],
      [
        { id: 'stepperExercise-1-0', label: '1 回目の Next', detail: 'total: 0 → 5', tone: 'reference' },
      ],
      [
        { id: 'stepperExercise-2-0', label: '返して表示', detail: '5', tone: 'success' },
      ],
      [
        { id: 'stepperExercise-3-0', label: '2 回目の Next', detail: 'total: 5 → 10', tone: 'reference' },
      ],
      [
        { id: 'stepperExercise-4-0', label: '返して表示', detail: '10', tone: 'success' },
      ],
      [
        { id: 'stepperExercise-5-0', label: '3 回目の Next', detail: 'total: 10 → 15', tone: 'reference' },
      ],
      [
        { id: 'stepperExercise-6-0', label: '返して表示', detail: '15', tone: 'success' },
      ],
    ],
    edges: [
      ['stepperExercise-0-0', 'stepperExercise-1-0'],
      ['stepperExercise-1-0', 'stepperExercise-2-0'],
      ['stepperExercise-2-0', 'stepperExercise-3-0'],
      ['stepperExercise-3-0', 'stepperExercise-4-0'],
      ['stepperExercise-4-0', 'stepperExercise-5-0'],
      ['stepperExercise-5-0', 'stepperExercise-6-0'],
    ],
  },
  diceDescribe: {
    summary: 'Describe の this は呼び出したサイコロを指すため、同じ処理でも d1 は 6、d2 は 20 を読んで返します。',
    rows: [
      [
        { id: 'diceDescribe-0-0', label: 'd1.Describe()', detail: 'this は d1' },
        { id: 'diceDescribe-0-1', label: 'd2.Describe()', detail: 'this は d2' },
      ],
      [
        { id: 'diceDescribe-1-0', label: 'd1 の Sides', detail: '6', tone: 'reference' },
        { id: 'diceDescribe-1-1', label: 'd2 の Sides', detail: '20', tone: 'reference' },
      ],
      [
        { id: 'diceDescribe-2-0', label: '返す文字列', detail: '6 面ダイス', tone: 'success' },
        { id: 'diceDescribe-2-1', label: '返す文字列', detail: '20 面ダイス', tone: 'success' },
      ],
    ],
    edges: [
      ['diceDescribe-0-0', 'diceDescribe-1-0'],
      ['diceDescribe-0-1', 'diceDescribe-1-1'],
      ['diceDescribe-1-0', 'diceDescribe-2-0'],
      ['diceDescribe-1-1', 'diceDescribe-2-1'],
    ],
  },
  diceCompare: {
    summary: 'Compare は d1 と d2 を x と y で受け取り、異なる Sides を順に比較して右が大きいと返します。',
    rows: [
      [
        { id: 'diceCompare-0-0', label: '呼び出す側', detail: 'd1 ／ d2' },
      ],
      [
        { id: 'diceCompare-1-0', label: 'x が指す d1', detail: 'Sides = 6', tone: 'reference' },
        { id: 'diceCompare-1-1', label: 'y が指す d2', detail: 'Sides = 20', tone: 'reference' },
      ],
      [
        { id: 'diceCompare-2-0', label: '等しいか', detail: '6 == 20 → false' },
      ],
      [
        { id: 'diceCompare-3-0', label: '左が大きいか', detail: '6 > 20 → false' },
      ],
      [
        { id: 'diceCompare-4-0', label: '返して表示', detail: '右が大きい', tone: 'success' },
      ],
    ],
    edges: [
      ['diceCompare-0-0', 'diceCompare-1-0'],
      ['diceCompare-0-0', 'diceCompare-1-1'],
      ['diceCompare-1-0', 'diceCompare-2-0'],
      ['diceCompare-1-1', 'diceCompare-2-0'],
      ['diceCompare-2-0', 'diceCompare-3-0'],
      ['diceCompare-3-0', 'diceCompare-4-0'],
    ],
  },
  temperatureFlow: {
    summary: '温度変換はインスタンスを作らず、100 または 32 をクラスのメソッドに渡し、計算した値を呼び出し元へ返します。',
    rows: [
      [
        { id: 'temperatureFlow-0-0', label: 'ToFahrenheit に渡す', detail: '100' },
        { id: 'temperatureFlow-0-1', label: 'ToCelsius に渡す', detail: '32' },
      ],
      [
        { id: 'temperatureFlow-1-0', label: '受け取った温度', detail: 'celsius = 100' },
        { id: 'temperatureFlow-1-1', label: '受け取った温度', detail: 'fahrenheit = 32' },
      ],
      [
        { id: 'temperatureFlow-2-0', label: '計算の途中', detail: '100 × 9 ÷ 5 = 180' },
        { id: 'temperatureFlow-2-1', label: '計算の途中', detail: '32 − 32 = 0' },
      ],
      [
        { id: 'temperatureFlow-3-0', label: '返す値', detail: '180 + 32 = 212', tone: 'value' },
        { id: 'temperatureFlow-3-1', label: '返す値', detail: '0 × 5 ÷ 9 = 0', tone: 'value' },
      ],
      [
        { id: 'temperatureFlow-4-0', label: 'WriteLine の表示', detail: '212', tone: 'success' },
        { id: 'temperatureFlow-4-1', label: 'WriteLine の表示', detail: '0', tone: 'success' },
      ],
    ],
    edges: [
      ['temperatureFlow-0-0', 'temperatureFlow-1-0'],
      ['temperatureFlow-0-1', 'temperatureFlow-1-1'],
      ['temperatureFlow-1-0', 'temperatureFlow-2-0'],
      ['temperatureFlow-1-1', 'temperatureFlow-2-1'],
      ['temperatureFlow-2-0', 'temperatureFlow-3-0'],
      ['temperatureFlow-2-1', 'temperatureFlow-3-1'],
      ['temperatureFlow-3-0', 'temperatureFlow-4-0'],
      ['temperatureFlow-3-1', 'temperatureFlow-4-1'],
    ],
  },
  mathResults: {
    summary: 'Math の 3 つの呼び出しは入力をそれぞれの計算に渡し、最大値 8、平方根 9、絶対値 4.5 を返します。',
    rows: [
      [
        { id: 'mathResults-0-0', label: 'Max に渡す', detail: '3 ／ 8' },
        { id: 'mathResults-0-1', label: 'Sqrt に渡す', detail: '81' },
        { id: 'mathResults-0-2', label: 'Abs に渡す', detail: '−4.5' },
      ],
      [
        { id: 'mathResults-1-0', label: '大きい方を選ぶ', detail: '3 < 8' },
        { id: 'mathResults-1-1', label: '2 乗して 81', detail: '9 × 9' },
        { id: 'mathResults-1-2', label: '0 からの距離', detail: '4.5' },
      ],
      [
        { id: 'mathResults-2-0', label: '表示', detail: '8', tone: 'success' },
        { id: 'mathResults-2-1', label: '表示', detail: '9', tone: 'success' },
        { id: 'mathResults-2-2', label: '表示', detail: '4.5', tone: 'success' },
      ],
    ],
    edges: [
      ['mathResults-0-0', 'mathResults-1-0'],
      ['mathResults-0-1', 'mathResults-1-1'],
      ['mathResults-0-2', 'mathResults-1-2'],
      ['mathResults-1-0', 'mathResults-2-0'],
      ['mathResults-1-1', 'mathResults-2-1'],
      ['mathResults-1-2', 'mathResults-2-2'],
    ],
  },
  idsFlow: {
    summary: 'Ids.Next は共有の current を増やした値で Last を更新して返すので、2 回目のあと外から読む Last は 102 です。',
    rows: [
      [
        { id: 'idsFlow-0-0', label: '呼ぶ前', detail: 'current = 100 ／ Last = 0' },
      ],
      [
        { id: 'idsFlow-1-0', label: '1 回目の Next の中', detail: 'current: 100 → 101' },
      ],
      [
        { id: 'idsFlow-2-0', label: 'Last に入れて返す', detail: 'Last = 101 ／ 戻り値 101', tone: 'value' },
      ],
      [
        { id: 'idsFlow-3-0', label: '2 回目の Next の中', detail: 'current: 101 → 102' },
      ],
      [
        { id: 'idsFlow-4-0', label: 'Last に入れて返す', detail: 'Last = 102 ／ 戻り値 102', tone: 'value' },
      ],
      [
        { id: 'idsFlow-5-0', label: '外から Last を読む', detail: '最後に発行: 102', tone: 'success' },
      ],
    ],
    edges: [
      ['idsFlow-0-0', 'idsFlow-1-0'],
      ['idsFlow-1-0', 'idsFlow-2-0'],
      ['idsFlow-2-0', 'idsFlow-3-0'],
      ['idsFlow-3-0', 'idsFlow-4-0'],
      ['idsFlow-4-0', 'idsFlow-5-0'],
    ],
  },
  shopFlow: {
    summary: 'Shop の価格計算は本体価格 1000 に税額 100 を足し、Name を書き換えてもこの計算に使う定数は変わりません。',
    rows: [
      [
        { id: 'shopFlow-0-0', label: 'Shop.Price に渡す', detail: 'body = 1000' },
      ],
      [
        { id: 'shopFlow-1-0', label: '税額を求める', detail: '1000 × 10 ÷ 100 = 100' },
      ],
      [
        { id: 'shopFlow-2-0', label: '本体価格に足す', detail: '1000 + 100 = 1100', tone: 'value' },
      ],
      [
        { id: 'shopFlow-3-0', label: '呼び出し元で表示', detail: '1100', tone: 'success' },
      ],
      [
        { id: 'shopFlow-4-0', label: 'Shop.Name を書き換える', detail: 'まるまる商店 → 新装開店', tone: 'reference' },
      ],
    ],
    edges: [
      ['shopFlow-0-0', 'shopFlow-1-0'],
      ['shopFlow-1-0', 'shopFlow-2-0'],
      ['shopFlow-2-0', 'shopFlow-3-0'],
      ['shopFlow-3-0', 'shopFlow-4-0'],
    ],
  },
  constantPreparation: {
    summary: 'TaxPercent の 10 は使う式にコンパイル時に入り、TaxRate はクラスの準備で計算した 0.1 を共有フィールドに保持します。',
    rows: [
      [
        { id: 'constantPreparation-0-0', label: 'TaxPercent を決める', detail: 'const の 10', tone: 'value' },
      ],
      [
        { id: 'constantPreparation-1-0', label: 'Price の式に入る', detail: '税額は body × 10 ÷ 100' },
        { id: 'constantPreparation-1-1', label: 'TaxRate の準備', detail: '10 ÷ 100.0' },
      ],
      [
        { id: 'constantPreparation-2-0', label: 'Price を呼ぶたびに計算', detail: 'body の値を使う' },
        { id: 'constantPreparation-2-1', label: '共有する保存先', detail: 'TaxRate = 0.1', tone: 'reference' },
      ],
    ],
    edges: [
      ['constantPreparation-0-0', 'constantPreparation-1-0'],
      ['constantPreparation-0-0', 'constantPreparation-1-1'],
      ['constantPreparation-1-0', 'constantPreparation-2-0'],
      ['constantPreparation-1-1', 'constantPreparation-2-1'],
    ],
  },
  converterExercise: {
    summary: '整数で温度変換する演習の 37 は 333 を 5 で割ると 66 になるため、最後の結果は 98 です。',
    rows: [
      [
        { id: 'converterExercise-0-0', label: '受け取る c', detail: '100', tone: 'value' },
        { id: 'converterExercise-0-1', label: '受け取る c', detail: '0', tone: 'value' },
        { id: 'converterExercise-0-2', label: '受け取る c', detail: '37', tone: 'value' },
      ],
      [
        { id: 'converterExercise-1-0', label: '9 倍する', detail: '900' },
        { id: 'converterExercise-1-1', label: '9 倍する', detail: '0' },
        { id: 'converterExercise-1-2', label: '9 倍する', detail: '333' },
      ],
      [
        { id: 'converterExercise-2-0', label: '5 で割る', detail: '180' },
        { id: 'converterExercise-2-1', label: '5 で割る', detail: '0' },
        { id: 'converterExercise-2-2', label: '5 で割る', detail: '66' },
      ],
      [
        { id: 'converterExercise-3-0', label: '32 を足して返す', detail: '212', tone: 'success' },
        { id: 'converterExercise-3-1', label: '32 を足して返す', detail: '32', tone: 'success' },
        { id: 'converterExercise-3-2', label: '32 を足して返す', detail: '98', tone: 'success' },
      ],
    ],
    edges: [
      ['converterExercise-0-0', 'converterExercise-1-0'],
      ['converterExercise-0-1', 'converterExercise-1-1'],
      ['converterExercise-0-2', 'converterExercise-1-2'],
      ['converterExercise-1-0', 'converterExercise-2-0'],
      ['converterExercise-1-1', 'converterExercise-2-1'],
      ['converterExercise-1-2', 'converterExercise-2-2'],
      ['converterExercise-2-0', 'converterExercise-3-0'],
      ['converterExercise-2-1', 'converterExercise-3-1'],
      ['converterExercise-2-2', 'converterExercise-3-2'],
    ],
  },
  orderExercise: {
    summary: '注文番号は共有の nextId を各注文へ写してから増やすので、先に作った注文の Id は次の注文を作っても変わりません。',
    rows: [
      [
        { id: 'orderExercise-0-0', label: '最初の nextId', detail: '1001', tone: 'value' },
      ],
      [
        { id: 'orderExercise-1-0', label: 'a へ番号を写す', detail: 'a.Id = 1001', tone: 'reference' },
      ],
      [
        { id: 'orderExercise-2-0', label: '次の番号を用意', detail: 'nextId: 1001 → 1002' },
      ],
      [
        { id: 'orderExercise-3-0', label: 'b へ番号を写す', detail: 'b.Id = 1002', tone: 'reference' },
      ],
      [
        { id: 'orderExercise-4-0', label: '次の番号を用意', detail: 'nextId: 1002 → 1003' },
      ],
      [
        { id: 'orderExercise-5-0', label: 'c へ番号を写す', detail: 'c.Id = 1003', tone: 'reference' },
      ],
      [
        { id: 'orderExercise-6-0', label: '次の番号を用意', detail: 'nextId: 1003 → 1004' },
      ],
      [
        { id: 'orderExercise-7-0', label: '残った各注文の Id', detail: 'a = 1001 ／ b = 1002 ／ c = 1003', tone: 'success' },
      ],
    ],
    edges: [
      ['orderExercise-0-0', 'orderExercise-1-0'],
      ['orderExercise-1-0', 'orderExercise-2-0'],
      ['orderExercise-2-0', 'orderExercise-3-0'],
      ['orderExercise-3-0', 'orderExercise-4-0'],
      ['orderExercise-4-0', 'orderExercise-5-0'],
      ['orderExercise-5-0', 'orderExercise-6-0'],
      ['orderExercise-6-0', 'orderExercise-7-0'],
    ],
  },
  animalCalls: {
    summary: '犬と猫はそれぞれの Name を共通の Eat と独自の鳴く処理で使うため、同じ Eat でも異なる名前が表示されます。',
    rows: [
      [
        { id: 'animalCalls-0-0', label: 'dog の Name', detail: 'ポチ', tone: 'reference' },
        { id: 'animalCalls-0-1', label: 'cat の Name', detail: 'タマ', tone: 'reference' },
      ],
      [
        { id: 'animalCalls-1-0', label: '引き継いだ Eat()', detail: 'ポチ を読む' },
        { id: 'animalCalls-1-1', label: '引き継いだ Eat()', detail: 'タマ を読む' },
      ],
      [
        { id: 'animalCalls-2-0', label: '食べる表示', detail: 'ポチ は食べています', tone: 'success' },
        { id: 'animalCalls-2-1', label: '食べる表示', detail: 'タマ は食べています', tone: 'success' },
      ],
      [
        { id: 'animalCalls-3-0', label: '独自の Bark()', detail: 'ポチ: ワン' },
        { id: 'animalCalls-3-1', label: '独自の Meow()', detail: 'タマ: ニャー' },
      ],
    ],
    edges: [
      ['animalCalls-0-0', 'animalCalls-1-0'],
      ['animalCalls-0-1', 'animalCalls-1-1'],
      ['animalCalls-1-0', 'animalCalls-2-0'],
      ['animalCalls-1-1', 'animalCalls-2-1'],
      ['animalCalls-2-0', 'animalCalls-3-0'],
      ['animalCalls-2-1', 'animalCalls-3-1'],
    ],
  },
  inheritOrContain: {
    summary: 'Dog は Animal の機能を引き継ぐ一方、Car と Engine は車の中にエンジンを持たせる関係で表します。',
    rows: [
      [
        { id: 'inheritOrContain-0-0', label: 'Animal', detail: '名前・食べる機能' },
      ],
      [
        { id: 'inheritOrContain-1-0', label: 'Dog', detail: 'Animal から引き継ぐ', tone: 'reference' },
      ],
      [
        { id: 'inheritOrContain-2-0', label: 'Car', detail: '車が持つフィールド' },
      ],
      [
        { id: 'inheritOrContain-3-0', label: 'Engine', detail: 'フィールドが指すエンジン', tone: 'reference' },
      ],
    ],
    edges: [
      ['inheritOrContain-0-0', 'inheritOrContain-1-0'],
      ['inheritOrContain-2-0', 'inheritOrContain-3-0'],
    ],
  },
  animalView: {
    summary: 'dog と pet が同じ犬を指していても、Dog 型の dog から見える Bark は Animal 型の pet からは呼べません。',
    rows: [
      [
        { id: 'animalView-0-0', label: 'Dog 型の dog', detail: 'Name・Eat・Bark' },
        { id: 'animalView-0-1', label: 'Animal 型の pet', detail: 'Name・Eat' },
      ],
      [
        { id: 'animalView-1-0', label: '同じ犬を指す', detail: 'Name = ポチ', tone: 'reference' },
      ],
      [
        { id: 'animalView-2-0', label: 'dog.Bark()', detail: 'ポチ: ワン', tone: 'success' },
        { id: 'animalView-2-1', label: 'pet.Bark()', detail: 'コンパイルエラー', tone: 'warning' },
      ],
    ],
    edges: [
      ['animalView-0-0', 'animalView-1-0'],
      ['animalView-0-1', 'animalView-1-0'],
      ['animalView-1-0', 'animalView-2-0'],
      ['animalView-1-0', 'animalView-2-1'],
    ],
  },
  carConstruction: {
    summary: 'Car の作成では N-1 を Vehicle に先に渡して Id を保存し、その後で Car が Doors に 4 を保存します。',
    rows: [
      [
        { id: 'carConstruction-0-0', label: 'new Car に渡す', detail: 'N-1 ／ 4' },
      ],
      [
        { id: 'carConstruction-1-0', label: 'base(id) の呼び出し先', detail: 'Vehicle に N-1 を渡す' },
      ],
      [
        { id: 'carConstruction-2-0', label: 'Vehicle の本体', detail: 'Id = N-1\n表示 Vehicle(N-1)', tone: 'reference' },
      ],
      [
        { id: 'carConstruction-3-0', label: 'Car の本体へ戻る', detail: 'Doors = 4\n表示 Car(N-1, 4)', tone: 'reference' },
      ],
      [
        { id: 'carConstruction-4-0', label: 'できた car', detail: 'Id = N-1 ／ Doors = 4' },
      ],
      [
        { id: 'carConstruction-5-0', label: '最後の表示', detail: 'N-1 は 4 ドア', tone: 'success' },
      ],
    ],
    edges: [
      ['carConstruction-0-0', 'carConstruction-1-0'],
      ['carConstruction-1-0', 'carConstruction-2-0'],
      ['carConstruction-2-0', 'carConstruction-3-0'],
      ['carConstruction-3-0', 'carConstruction-4-0'],
      ['carConstruction-4-0', 'carConstruction-5-0'],
    ],
  },
  truckConstruction: {
    summary: 'Truck を引数なしで作る呼び出しでも、Truck 側が T-0 を補って Vehicle に渡すので、基底の Id を準備できます。',
    rows: [
      [
        { id: 'truckConstruction-0-0', label: 'new Truck()', detail: '外から渡す値はなし' },
      ],
      [
        { id: 'truckConstruction-1-0', label: 'Truck の base 呼び出し', detail: 'T-0 を補う' },
      ],
      [
        { id: 'truckConstruction-2-0', label: 'Vehicle の本体', detail: 'Id = T-0\n表示 Vehicle(T-0)', tone: 'reference' },
      ],
      [
        { id: 'truckConstruction-3-0', label: 'Truck の本体へ戻る', detail: '表示 Truck()', tone: 'success' },
      ],
    ],
    edges: [
      ['truckConstruction-0-0', 'truckConstruction-1-0'],
      ['truckConstruction-1-0', 'truckConstruction-2-0'],
      ['truckConstruction-2-0', 'truckConstruction-3-0'],
    ],
  },
  interestFlow: {
    summary: 'Savings の AddInterest は基底部分の balance を 1000 から 1020 に更新し、基底の Summary と公開の Balance が同じ残高を読みます。',
    rows: [
      [
        { id: 'interestFlow-0-0', label: 'new Savings に渡す', detail: '1000' },
      ],
      [
        { id: 'interestFlow-1-0', label: 'Account の準備', detail: 'balance = 1000', tone: 'reference' },
      ],
      [
        { id: 'interestFlow-2-0', label: 'Savings.AddInterest()', detail: '利息 1000 × 2 ÷ 100 = 20' },
      ],
      [
        { id: 'interestFlow-3-0', label: '同じ balance を更新', detail: '1000 → 1020', tone: 'reference' },
      ],
      [
        { id: 'interestFlow-4-0', label: 'base.Summary()', detail: '口座残高 1020円', tone: 'success' },
        { id: 'interestFlow-4-1', label: '外から s.Balance', detail: '残高: 1020円', tone: 'success' },
      ],
    ],
    edges: [
      ['interestFlow-0-0', 'interestFlow-1-0'],
      ['interestFlow-1-0', 'interestFlow-2-0'],
      ['interestFlow-2-0', 'interestFlow-3-0'],
      ['interestFlow-3-0', 'interestFlow-4-0'],
      ['interestFlow-3-0', 'interestFlow-4-1'],
    ],
  },
  balanceAccess: {
    summary: 'protected の balance には Savings の中から届きますが、外からは public の Balance を通して残高を読みます。',
    rows: [
      [
        { id: 'balanceAccess-0-0', label: 'Savings の中', detail: 'AddInterest' },
        { id: 'balanceAccess-0-1', label: 'クラスの外', detail: 's.Balance' },
      ],
      [
        { id: 'balanceAccess-1-0', label: 'protected の保存先', detail: 'balance = 1020', tone: 'reference' },
        { id: 'balanceAccess-1-1', label: 'public の入り口', detail: 'Balance の get' },
      ],
      [
        { id: 'balanceAccess-2-0', label: '書き換えられる', detail: '利息を足す' },
        { id: 'balanceAccess-2-1', label: '読み取った値', detail: '1020', tone: 'value' },
      ],
    ],
    edges: [
      ['balanceAccess-0-0', 'balanceAccess-1-0'],
      ['balanceAccess-0-1', 'balanceAccess-1-1'],
      ['balanceAccess-1-0', 'balanceAccess-2-0'],
      ['balanceAccess-1-1', 'balanceAccess-2-1'],
    ],
  },
  sealedBoundary: {
    summary: 'Animal から Dog へは継承できますが、sealed を付けた Dog の先に Puppy を作ろうとするとコンパイルで止まります。',
    rows: [
      [
        { id: 'sealedBoundary-0-0', label: 'Animal', detail: '基底クラス' },
      ],
      [
        { id: 'sealedBoundary-1-0', label: 'sealed の Dog', detail: 'Animal を引き継ぐ', tone: 'reference' },
      ],
      [
        { id: 'sealedBoundary-2-0', label: 'Puppy : Dog', detail: 'ここで継承できない', tone: 'warning' },
      ],
      [
        { id: 'sealedBoundary-3-0', label: 'コンパイルの結果', detail: 'CS0509', tone: 'warning' },
      ],
    ],
    edges: [
      ['sealedBoundary-0-0', 'sealedBoundary-1-0'],
      ['sealedBoundary-1-0', 'sealedBoundary-2-0'],
      ['sealedBoundary-2-0', 'sealedBoundary-3-0'],
    ],
  },
  sameDog: {
    summary: 'd、animal、o は同じ Dog を指しているので、変数の型を変えても GetType().Name はどれも Dog を返します。',
    rows: [
      [
        { id: 'sameDog-0-0', label: 'Dog 型の d', detail: 'd = new Dog()' },
        { id: 'sameDog-0-1', label: 'Animal 型の animal', detail: 'animal = d' },
        { id: 'sameDog-0-2', label: 'object 型の o', detail: 'o = d' },
      ],
      [
        { id: 'sameDog-1-0', label: '同じ 1 匹', detail: '実際の型は Dog', tone: 'reference' },
      ],
      [
        { id: 'sameDog-2-0', label: 'd.GetType().Name', detail: 'Dog', tone: 'success' },
        { id: 'sameDog-2-1', label: 'animal.GetType().Name', detail: 'Dog', tone: 'success' },
        { id: 'sameDog-2-2', label: 'o.GetType().Name', detail: 'Dog', tone: 'success' },
      ],
    ],
    edges: [
      ['sameDog-0-0', 'sameDog-1-0'],
      ['sameDog-0-1', 'sameDog-1-0'],
      ['sameDog-0-2', 'sameDog-1-0'],
      ['sameDog-1-0', 'sameDog-2-0'],
      ['sameDog-1-0', 'sameDog-2-1'],
      ['sameDog-1-0', 'sameDog-2-2'],
    ],
  },
  objectMembers: {
    summary: 'Dog に書いていない ToString も、Animal を通じて object の機能を引き継いでいるため呼び出せます。',
    rows: [
      [
        { id: 'objectMembers-0-0', label: 'object の機能', detail: 'ToString・GetType・Equals' },
      ],
      [
        { id: 'objectMembers-1-0', label: 'Animal', detail: '基底を書かず object を引き継ぐ' },
      ],
      [
        { id: 'objectMembers-2-0', label: 'Dog', detail: 'Animal の機能を引き継ぐ', tone: 'reference' },
      ],
      [
        { id: 'objectMembers-3-0', label: 'd.ToString()', detail: '引き継いだ機能で文字列を返す', tone: 'success' },
      ],
    ],
    edges: [
      ['objectMembers-0-0', 'objectMembers-1-0'],
      ['objectMembers-1-0', 'objectMembers-2-0'],
      ['objectMembers-2-0', 'objectMembers-3-0'],
    ],
  },
  managerExercise: {
    summary: 'Manager の演習では名前と給与を Employee に渡し、部下の人数は Manager に保存して、一人分の報告に合わせます。',
    rows: [
      [
        { id: 'managerExercise-0-0', label: 'Manager に渡す', detail: '佐藤 ／ 400000 ／ 5' },
      ],
      [
        { id: 'managerExercise-1-0', label: 'Employee が受け取る', detail: '佐藤 ／ 400000' },
        { id: 'managerExercise-1-1', label: 'Manager で使う', detail: '5' },
      ],
      [
        { id: 'managerExercise-2-0', label: '基底部分の保存先', detail: 'Name ／ Salary', tone: 'reference' },
        { id: 'managerExercise-2-1', label: '派生部分の保存先', detail: 'TeamSize', tone: 'reference' },
      ],
      [
        { id: 'managerExercise-3-0', label: '同じ m の Report()', detail: '佐藤 給与 400000円 部下 5人', tone: 'success' },
      ],
    ],
    edges: [
      ['managerExercise-0-0', 'managerExercise-1-0'],
      ['managerExercise-0-0', 'managerExercise-1-1'],
      ['managerExercise-1-0', 'managerExercise-2-0'],
      ['managerExercise-1-1', 'managerExercise-2-1'],
      ['managerExercise-2-0', 'managerExercise-3-0'],
      ['managerExercise-2-1', 'managerExercise-3-0'],
    ],
  },
  ticketExercise: {
    summary: 'チケットの演習では省略した価格と席数を補い、それぞれに保存した価格と席数の積を合計金額として表示します。',
    rows: [
      [
        { id: 'ticketExercise-0-0', label: '映画の指定', detail: '1800円 ／ 2席' },
        { id: 'ticketExercise-0-1', label: '展覧会の指定', detail: '1200円' },
        { id: 'ticketExercise-0-2', label: '試写会の指定', detail: '価格・席数なし' },
      ],
      [
        { id: 'ticketExercise-1-0', label: '価格と席数を使う', detail: '1800円 ／ 2席' },
        { id: 'ticketExercise-1-1', label: '席数を補う', detail: '1200円 ／ 1席' },
        { id: 'ticketExercise-1-2', label: '両方を補う', detail: '0円 ／ 1席' },
      ],
      [
        { id: 'ticketExercise-2-0', label: 'normal に保存', detail: 'Price = 1800\nSeats = 2', tone: 'reference' },
        { id: 'ticketExercise-2-1', label: 'single に保存', detail: 'Price = 1200\nSeats = 1', tone: 'reference' },
        { id: 'ticketExercise-2-2', label: 'free に保存', detail: 'Price = 0\nSeats = 1', tone: 'reference' },
      ],
      [
        { id: 'ticketExercise-3-0', label: 'normal.Show()', detail: '1800 × 2' },
        { id: 'ticketExercise-3-1', label: 'single.Show()', detail: '1200 × 1' },
        { id: 'ticketExercise-3-2', label: 'free.Show()', detail: '0 × 1' },
      ],
      [
        { id: 'ticketExercise-4-0', label: '映画の合計', detail: '3600円', tone: 'success' },
        { id: 'ticketExercise-4-1', label: '展覧会の合計', detail: '1200円', tone: 'success' },
        { id: 'ticketExercise-4-2', label: '試写会の合計', detail: '0円', tone: 'success' },
      ],
    ],
    edges: [
      ['ticketExercise-0-0', 'ticketExercise-1-0'],
      ['ticketExercise-0-1', 'ticketExercise-1-1'],
      ['ticketExercise-0-2', 'ticketExercise-1-2'],
      ['ticketExercise-1-0', 'ticketExercise-2-0'],
      ['ticketExercise-1-1', 'ticketExercise-2-1'],
      ['ticketExercise-1-2', 'ticketExercise-2-2'],
      ['ticketExercise-2-0', 'ticketExercise-3-0'],
      ['ticketExercise-2-1', 'ticketExercise-3-1'],
      ['ticketExercise-2-2', 'ticketExercise-3-2'],
      ['ticketExercise-3-0', 'ticketExercise-4-0'],
      ['ticketExercise-3-1', 'ticketExercise-4-1'],
      ['ticketExercise-3-2', 'ticketExercise-4-2'],
    ],
  },
  constructorArguments: {
    summary: 'コンストラクターを書かないクラスには引数なしが用意されますが、名前と年齢を受け取る Person ではその 2 つを渡す必要があります。',
    rows: [
      [
        { id: 'constructorArguments-0-0', label: 'コンストラクターを書かない', detail: '引数なしを自動で用意' },
        { id: 'constructorArguments-0-1', label: 'Person に書いたもの', detail: 'name と age を受け取る' },
      ],
      [
        { id: 'constructorArguments-1-0', label: '作るときに必要な値', detail: 'なし' },
        { id: 'constructorArguments-1-1', label: '作るときに必要な値', detail: '名前 ／ 年齢' },
      ],
      [
        { id: 'constructorArguments-2-0', label: '引数なしの new', detail: '使える', tone: 'success' },
        { id: 'constructorArguments-2-1', label: 'new Person()', detail: '引数が足りない', tone: 'warning' },
      ],
      [
        { id: 'constructorArguments-3-0', label: '引数なしで作れる', detail: '自動で用意されたものを呼ぶ' },
        { id: 'constructorArguments-3-1', label: 'new Person("Ann", 20)', detail: '名前と年齢を受け取れる', tone: 'success' },
      ],
    ],
    edges: [
      ['constructorArguments-0-0', 'constructorArguments-1-0'],
      ['constructorArguments-0-1', 'constructorArguments-1-1'],
      ['constructorArguments-1-0', 'constructorArguments-2-0'],
      ['constructorArguments-1-1', 'constructorArguments-2-1'],
      ['constructorArguments-2-0', 'constructorArguments-3-0'],
      ['constructorArguments-2-1', 'constructorArguments-3-1'],
    ],
  },
  thisScope: {
    summary: 'フィールドとパラメーターが両方 Name という名前なら、Name はパラメーターを指し、this.Name が作っている人のフィールドを指します。',
    rows: [
      [
        { id: 'thisScope-0-0', label: '同じ名前を使う場合', detail: 'パラメーター Name' },
      ],
      [
        { id: 'thisScope-1-0', label: 'Name だけで読む', detail: '受け取った名前' },
        { id: 'thisScope-1-1', label: 'this.Name で指す', detail: '人が持つ名前の保存先' },
      ],
      [
        { id: 'thisScope-2-0', label: '代入の右側', detail: 'Name の値' },
        { id: 'thisScope-2-1', label: '代入の左側', detail: 'this.Name の場所' },
      ],
      [
        { id: 'thisScope-3-0', label: 'this.Name ← Name', detail: '受け取った名前を保存', tone: 'reference' },
      ],
    ],
    edges: [
      ['thisScope-0-0', 'thisScope-1-0'],
      ['thisScope-0-0', 'thisScope-1-1'],
      ['thisScope-1-0', 'thisScope-2-0'],
      ['thisScope-1-1', 'thisScope-2-1'],
      ['thisScope-2-0', 'thisScope-3-0'],
      ['thisScope-2-1', 'thisScope-3-0'],
    ],
  },
  combinedInitialization: {
    summary: 'コンストラクターと初期化子を組み合わせると、名前と年齢の準備を終えてから、Nickname に A を入れます。',
    rows: [
      [
        { id: 'combinedInitialization-0-0', label: 'new Person に渡す', detail: 'Ann ／ 20' },
      ],
      [
        { id: 'combinedInitialization-1-0', label: 'コンストラクターの本体', detail: 'Name = Ann\nAge = 20', tone: 'reference' },
      ],
      [
        { id: 'combinedInitialization-2-0', label: 'コンストラクターが終わる', detail: '名前と年齢がそろう' },
      ],
      [
        { id: 'combinedInitialization-3-0', label: '初期化子の指定', detail: 'Nickname ← A' },
      ],
      [
        { id: 'combinedInitialization-4-0', label: '使う準備ができた人', detail: 'Ann ／ 20 ／ A', tone: 'reference' },
      ],
    ],
    edges: [
      ['combinedInitialization-0-0', 'combinedInitialization-1-0'],
      ['combinedInitialization-1-0', 'combinedInitialization-2-0'],
      ['combinedInitialization-2-0', 'combinedInitialization-3-0'],
      ['combinedInitialization-3-0', 'combinedInitialization-4-0'],
    ],
  },
  creationBoundary: {
    summary: '作ってから代入する前の例と違い、Person のコンストラクターを使うと、作成が終わる時点で名前と年齢がそろいます。',
    rows: [
      [
        { id: 'creationBoundary-0-0', label: '前の Book の作り方', detail: 'new Book()' },
        { id: 'creationBoundary-0-1', label: 'Person の作り方', detail: 'new Person("Ann", 20)' },
      ],
      [
        { id: 'creationBoundary-1-0', label: '作成が終わる', detail: 'フィールドへの代入はこれから' },
        { id: 'creationBoundary-1-1', label: '作る途中', detail: 'Name・Age へ保存' },
      ],
      [
        { id: 'creationBoundary-2-0', label: 'あとから値を入れる', detail: '入れ忘れに注意', tone: 'warning' },
        { id: 'creationBoundary-2-1', label: '作成が終わる', detail: 'Ann ／ 20 がそろう', tone: 'success' },
      ],
      [
        { id: 'creationBoundary-3-0', label: '使い始める', detail: '値を入れたか確認' },
        { id: 'creationBoundary-3-1', label: '使い始める', detail: 'Introduce() が値を読める' },
      ],
    ],
    edges: [
      ['creationBoundary-0-0', 'creationBoundary-1-0'],
      ['creationBoundary-0-1', 'creationBoundary-1-1'],
      ['creationBoundary-1-0', 'creationBoundary-2-0'],
      ['creationBoundary-1-1', 'creationBoundary-2-1'],
      ['creationBoundary-2-0', 'creationBoundary-3-0'],
      ['creationBoundary-2-1', 'creationBoundary-3-1'],
    ],
  },
  ticketCount: {
    summary: 'チケットの演習では別々の 3 枚を作っても増やす先は同じ Issued で、最後にクラス名からその合計を読みます。',
    rows: [
      [
        { id: 'ticketCount-0-0', label: '作る前の共有値', detail: 'Ticket.Issued = 0', tone: 'value' },
      ],
      [
        { id: 'ticketCount-1-0', label: 'first を作る', detail: 'Issued: 0 → 1' },
      ],
      [
        { id: 'ticketCount-2-0', label: 'second を作る', detail: '同じ Issued: 1 → 2' },
      ],
      [
        { id: 'ticketCount-3-0', label: 'third を作る', detail: '同じ Issued: 2 → 3' },
      ],
      [
        { id: 'ticketCount-4-0', label: 'Ticket.Issued を読む', detail: '発行数: 3', tone: 'success' },
      ],
    ],
    edges: [
      ['ticketCount-0-0', 'ticketCount-1-0'],
      ['ticketCount-1-0', 'ticketCount-2-0'],
      ['ticketCount-2-0', 'ticketCount-3-0'],
      ['ticketCount-3-0', 'ticketCount-4-0'],
    ],
  },
  orderTiming: {
    summary: '最初の注文では写してから増やすと Id は 1001 になり、逆にすると 1002 を写してしまいます。',
    rows: [
      [
        { id: 'orderTiming-0-0', label: '開始時', detail: 'nextId = 1001' },
      ],
      [
        { id: 'orderTiming-1-0', label: '先に Id へ写す', detail: 'Id = 1001', tone: 'reference' },
        { id: 'orderTiming-1-1', label: '先に nextId を増やす', detail: 'nextId = 1002', tone: 'warning' },
      ],
      [
        { id: 'orderTiming-2-0', label: 'その後で増やす', detail: 'nextId = 1002' },
        { id: 'orderTiming-2-1', label: 'その後で Id へ写す', detail: 'Id = 1002', tone: 'warning' },
      ],
      [
        { id: 'orderTiming-3-0', label: '最初の注文', detail: '1001', tone: 'success' },
        { id: 'orderTiming-3-1', label: '最初の注文', detail: '1002 になってしまう', tone: 'warning' },
      ],
    ],
    edges: [
      ['orderTiming-0-0', 'orderTiming-1-0'],
      ['orderTiming-0-0', 'orderTiming-1-1'],
      ['orderTiming-1-0', 'orderTiming-2-0'],
      ['orderTiming-1-1', 'orderTiming-2-1'],
      ['orderTiming-2-0', 'orderTiming-3-0'],
      ['orderTiming-2-1', 'orderTiming-3-1'],
    ],
  },
  missingDice: {
    summary: 'static の Compare には this がないため Sides だけでは対象が決まらず、x と y を付けると読むサイコロが定まります。',
    rows: [
      [
        { id: 'missingDice-0-0', label: 'Compare の中', detail: 'this はない' },
      ],
      [
        { id: 'missingDice-1-0', label: 'Sides だけで読む', detail: '誰の Sides？', tone: 'warning' },
        { id: 'missingDice-1-1', label: 'x.Sides・y.Sides で読む', detail: '引数で受け取った相手' },
      ],
      [
        { id: 'missingDice-2-0', label: '対象が決まらない', detail: 'd1 と d2 のどちら？', tone: 'warning' },
        { id: 'missingDice-2-1', label: '対象が決まる', detail: 'x → d1 ／ y → d2', tone: 'reference' },
      ],
      [
        { id: 'missingDice-3-0', label: 'コンパイル結果', detail: 'CS0120', tone: 'warning' },
        { id: 'missingDice-3-1', label: '使う値', detail: '6 と 20', tone: 'value' },
      ],
    ],
    edges: [
      ['missingDice-0-0', 'missingDice-1-0'],
      ['missingDice-0-0', 'missingDice-1-1'],
      ['missingDice-1-0', 'missingDice-2-0'],
      ['missingDice-1-1', 'missingDice-2-1'],
      ['missingDice-2-0', 'missingDice-3-0'],
      ['missingDice-2-1', 'missingDice-3-1'],
    ],
  },
  propertyGate: {
    summary: 'Ids.Last の読み取りは外に開いていて、書き込みは private set を通って Ids の中だけから届きます。',
    rows: [
      [
        { id: 'propertyGate-0-0', label: '外の呼び出し元', detail: 'Last を読む' },
        { id: 'propertyGate-0-1', label: 'Ids.Next の中', detail: 'Last へ代入' },
      ],
      [
        { id: 'propertyGate-1-0', label: 'public の get', detail: '読み取りの入り口' },
        { id: 'propertyGate-1-1', label: 'private の set', detail: 'Ids の中の書き込み口' },
      ],
      [
        { id: 'propertyGate-2-0', label: '共有する Last', detail: 'Next が保存した番号', tone: 'reference' },
      ],
      [
        { id: 'propertyGate-3-0', label: '外から Last へ代入', detail: 'private set なので使えない', tone: 'warning' },
      ],
    ],
    edges: [
      ['propertyGate-0-0', 'propertyGate-1-0'],
      ['propertyGate-0-1', 'propertyGate-1-1'],
      ['propertyGate-1-0', 'propertyGate-2-0'],
      ['propertyGate-1-1', 'propertyGate-2-0'],
    ],
  },
  sharedMutation: {
    summary: 'public の Visitor.Total にはコンストラクターと外の呼び出し元の両方から書き込めるため、共有値を変えた場所を両方確認する必要があります。',
    rows: [
      [
        { id: 'sharedMutation-0-0', label: 'コンストラクター', detail: 'Total++' },
        { id: 'sharedMutation-0-1', label: 'クラスの外', detail: 'Visitor.Total への代入' },
      ],
      [
        { id: 'sharedMutation-1-0', label: 'クラスに 1 つの保存先', detail: 'public static の Total', tone: 'reference' },
      ],
      [
        { id: 'sharedMutation-2-0', label: '同じ Total を読む', detail: 'Visitor.Total' },
      ],
      [
        { id: 'sharedMutation-3-0', label: '値が変わったときに確認', detail: '作成時の処理 ／ 外からの代入' },
      ],
    ],
    edges: [
      ['sharedMutation-0-0', 'sharedMutation-1-0'],
      ['sharedMutation-0-1', 'sharedMutation-1-0'],
      ['sharedMutation-1-0', 'sharedMutation-2-0'],
      ['sharedMutation-2-0', 'sharedMutation-3-0'],
    ],
  },
  healExercise: {
    summary: '体力回復の演習では基底から引き継いだ hp に 30 を足し、2 回目は 110 を上限の 100 に抑えます。',
    rows: [
      [
        { id: 'healExercise-0-0', label: 'new Hero に渡す', detail: '50' },
      ],
      [
        { id: 'healExercise-1-0', label: '基底部分に保存', detail: 'hp = 50 ／ MaxHp = 100', tone: 'reference' },
      ],
      [
        { id: 'healExercise-2-0', label: '1 回目の Heal(30)', detail: '50 + 30 = 80' },
      ],
      [
        { id: 'healExercise-3-0', label: '上限と比べて保存', detail: '80 < 100 → hp = 80', tone: 'reference' },
      ],
      [
        { id: 'healExercise-4-0', label: '2 回目の Heal(30)', detail: '80 + 30 = 110' },
      ],
      [
        { id: 'healExercise-5-0', label: '上限と比べて保存', detail: '110 > 100 → hp = 100', tone: 'warning' },
      ],
      [
        { id: 'healExercise-6-0', label: '最後の Show()', detail: 'HP: 100', tone: 'success' },
      ],
    ],
    edges: [
      ['healExercise-0-0', 'healExercise-1-0'],
      ['healExercise-1-0', 'healExercise-2-0'],
      ['healExercise-2-0', 'healExercise-3-0'],
      ['healExercise-3-0', 'healExercise-4-0'],
      ['healExercise-4-0', 'healExercise-5-0'],
      ['healExercise-5-0', 'healExercise-6-0'],
    ],
  },
  missingBase: {
    summary: '基底に引数なしがないと、base の指定なしでは呼べるコンストラクターが見つからず、必要な値を渡す指定が必要です。',
    rows: [
      [
        { id: 'missingBase-0-0', label: '派生のコンストラクター', detail: 'base の指定なし' },
      ],
      [
        { id: 'missingBase-1-0', label: '自動で呼ぼうとする', detail: '基底の引数なし' },
      ],
      [
        { id: 'missingBase-2-0', label: '基底にあるもの', detail: '引数 x を必要とする B(int)', tone: 'warning' },
      ],
      [
        { id: 'missingBase-3-0', label: '引数が足りない', detail: 'CS7036', tone: 'warning' },
      ],
      [
        { id: 'missingBase-4-0', label: '確かめる場所', detail: '基底の引数 → base(...) の指定' },
      ],
    ],
    edges: [
      ['missingBase-0-0', 'missingBase-1-0'],
      ['missingBase-1-0', 'missingBase-2-0'],
      ['missingBase-2-0', 'missingBase-3-0'],
      ['missingBase-3-0', 'missingBase-4-0'],
    ],
  },
  catExercise: {
    summary: '猫の演習では Animal から引き継いだ同じ Name を Introduce と Meow の両方で読み、タマの紹介と鳴き声を表示します。',
    rows: [
      [
        { id: 'catExercise-0-0', label: 'tama を作る', detail: 'Cat のインスタンス' },
      ],
      [
        { id: 'catExercise-1-0', label: '引き継いだ Name へ代入', detail: 'タマ', tone: 'reference' },
      ],
      [
        { id: 'catExercise-2-0', label: 'tama.Introduce()', detail: 'Animal に書いた処理' },
      ],
      [
        { id: 'catExercise-3-0', label: '表示', detail: 'わたしはタマです', tone: 'success' },
      ],
      [
        { id: 'catExercise-4-0', label: 'tama.Meow()', detail: 'Cat に書く処理' },
      ],
      [
        { id: 'catExercise-5-0', label: '表示', detail: 'タマ: ニャー', tone: 'success' },
      ],
    ],
    edges: [
      ['catExercise-0-0', 'catExercise-1-0'],
      ['catExercise-1-0', 'catExercise-2-0'],
      ['catExercise-2-0', 'catExercise-3-0'],
      ['catExercise-3-0', 'catExercise-4-0'],
      ['catExercise-4-0', 'catExercise-5-0'],
    ],
  },
  oneCar: {
    summary: 'car が指す一台には Vehicle から引き継いだ Id と Car で足した Doors の両方が保存されます。',
    rows: [
      [
        { id: 'oneCar-0-0', label: 'car が指すもの', detail: '1 台の Car', tone: 'reference' },
      ],
      [
        { id: 'oneCar-1-0', label: '引き継いだ部分', detail: 'Vehicle の Id' },
        { id: 'oneCar-1-1', label: '足した部分', detail: 'Car の Doors' },
      ],
      [
        { id: 'oneCar-2-0', label: '保存された Id', detail: 'N-1', tone: 'value' },
        { id: 'oneCar-2-1', label: '保存された Doors', detail: '4', tone: 'value' },
      ],
      [
        { id: 'oneCar-3-0', label: '同じ car から読む', detail: 'car.Id ／ car.Doors' },
      ],
    ],
    edges: [
      ['oneCar-0-0', 'oneCar-1-0'],
      ['oneCar-0-0', 'oneCar-1-1'],
      ['oneCar-1-0', 'oneCar-2-0'],
      ['oneCar-1-1', 'oneCar-2-1'],
      ['oneCar-2-0', 'oneCar-3-0'],
      ['oneCar-2-1', 'oneCar-3-0'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
