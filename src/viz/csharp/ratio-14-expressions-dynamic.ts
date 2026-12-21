import type { ConceptDiagram } from '../reference/concept-diagram';

export const expressionDiagrams = {
  pageSteps: {
    summary: 'このページの進み方です。ラムダ式を読める形にし、読み、組み立て、相手の言葉に直します。最後に、型の確かめを後回しにする dynamic を学びます。',
    rows: [
      [{ id: 'same', label: '同じラムダ式を 2 つの形にする', detail: '呼ぶ処理 と 読むデータ', tone: 'reference' }],
      [{ id: 'read', label: '中身を読む', tone: 'value' }, { id: 'build', label: '自分で組み立てる', tone: 'value' }],
      [{ id: 'ask', label: '相手の言葉に直して頼む', detail: 'IQueryable', code: true, tone: 'success' }],
      [{ id: 'dyn', label: '型の確かめを後回しにする', detail: 'dynamic', code: true, tone: 'warning' }],
    ],
    edges: [['same', 'read'], ['same', 'build'], ['read', 'ask'], ['build', 'ask'], ['ask', 'dyn']],
  },
  farWarehouse: {
    summary: '遠くの倉庫に果物が 1 万個あります。全部送ってもらって手元で選ぶと、運ぶ量が増えます。条件を伝えて倉庫で選んでもらえば、要る物だけが届きます。',
    rows: [
      [{ id: 'store', label: '遠くの倉庫', detail: '果物が 1 万個', tone: 'reference' }],
      [{ id: 'all', label: '全部送ってもらう', detail: '1 万個を運ぶ' }, { id: 'cond', label: '条件を伝える', detail: '「100 円より高い物」' }],
      [{ id: 'all1', label: '手元で 1 個ずつ調べる', tone: 'danger' }, { id: 'cond1', label: '倉庫で選ぶ', tone: 'success' }],
      [{ id: 'all2', label: '運ぶ量が多い', tone: 'danger' }, { id: 'cond2', label: '要る物だけ届く', tone: 'success' }],
    ],
    edges: [['store', 'all'], ['store', 'cond'], ['all', 'all1'], ['cond', 'cond1'], ['all1', 'all2'], ['cond1', 'cond2']],
  },
  sealedMethod: {
    summary: '条件をメソッドやデリゲートで渡すと、相手は呼ぶことしかできません。中で何を比べているかを読めないので、倉庫の言葉に直せません。',
    rows: [
      [{ id: 'func', label: 'デリゲートで渡した条件', detail: 'Func<Fruit, bool>', code: true }],
      [{ id: 'can', label: 'できること', detail: '果物を 1 個渡して呼ぶ' }, { id: 'cannot', label: 'できないこと', detail: '何を比べているか読む' }],
      [{ id: 'can1', label: '手元に全部あれば使える', tone: 'success' }, { id: 'cannot1', label: '倉庫の言葉に直せない', tone: 'danger' }],
    ],
    edges: [['func', 'can'], ['func', 'cannot'], ['can', 'can1'], ['cannot', 'cannot1']],
  },
  twoForms: {
    summary: 'この例のラムダ式は、両方に変換できます。Func の変数なら呼べる処理に、Expression の変数なら中身を読める式ツリーになります。',
    rows: [
      [{ id: 'lambda', label: '書いたラムダ式', detail: 'price => price > 100', code: true, tone: 'reference' }],
      [{ id: 'func', label: 'Func の変数に入れる', detail: 'Func<int, bool>', code: true }, { id: 'expr', label: 'Expression の変数に入れる', detail: 'Expression<\nFunc<int, bool>>', code: true }],
      [{ id: 'func1', label: 'できあがる物', detail: '呼べる処理', tone: 'value' }, { id: 'expr1', label: 'できあがる物', detail: '中身を表すデータ', tone: 'value' }],
      [{ id: 'func2', label: 'できること', detail: 'check(150) で呼ぶ', tone: 'success' }, { id: 'expr2', label: 'できること', detail: '中身を表示して読む', tone: 'success' }],
    ],
    edges: [['lambda', 'func'], ['lambda', 'expr'], ['func', 'func1'], ['expr', 'expr1'], ['func1', 'func2'], ['expr1', 'expr2']],
  },
  recipeCard: {
    summary: 'たとえると、Func は作り終えた料理、式ツリーはレシピのカードです。料理は食べられますが、材料は読めません。カードは読めて、書き写せて、作ることもできます。',
    rows: [
      [{ id: 'dish', label: '料理', detail: 'Func', code: true }, { id: 'card', label: 'レシピのカード', detail: 'Expression', code: true }],
      [{ id: 'd1', label: 'すぐ食べられる', detail: '呼べる', tone: 'success' }, { id: 'c1', label: '手順を読める', detail: '中身を調べる', tone: 'success' }],
      [{ id: 'd2', label: '材料は読めない', detail: '中身は調べられない', tone: 'danger' }, { id: 'c2', label: '別の言葉に書き写せる', detail: '相手の言葉に直す', tone: 'success' }],
      [{ id: 'd3', label: '—' }, { id: 'c3', label: '作れば料理になる', detail: 'Compile()', code: true, tone: 'value' }],
    ],
    edges: [['dish', 'd1'], ['card', 'c1'], ['d1', 'd2'], ['c1', 'c2'], ['d2', 'd3'], ['c2', 'c3']],
  },
  compileFlow: {
    summary: 'Compile は、式ツリーから呼べる処理を作ります。作った処理は変数に残し、何度でも呼べます。',
    rows: [
      [{ id: 'tree', label: '式ツリー', detail: 'price => (price > 100)', code: true, tone: 'reference' }],
      [{ id: 'compile', label: '呼べる処理を作る', detail: 'tree.Compile()', code: true, tone: 'value' }],
      [{ id: 'check', label: '変数に残す', detail: 'Func<int, bool> check', code: true }],
      [{ id: 'a', label: 'check(150)', detail: 'True', code: true, tone: 'success' }, { id: 'b', label: 'check(80)', detail: 'False', code: true, tone: 'success' }],
    ],
    edges: [['tree', 'compile'], ['compile', 'check'], ['check', 'a'], ['check', 'b']],
  },
  notTree: {
    summary: '上のコードの 4 つの書き方を比べます。左の 3 つは Expression<Func<int, bool>> に、?. の例は型の合う Expression<Func<string?, int?>> に入れます。式ツリーになるのは x => x > 3 だけです。{ } で文を並べた本体と ?. を使う本体は式ツリーにできず、作った後の Func の変数も入れられません。',
    rows: [
      [{ id: 'ask', label: 'ラムダ式を式ツリーにできる？' }],
      [{ id: 'intType', label: '入れる先', detail: 'Expression<\nFunc<int, bool>>', code: true, tone: 'reference' }, { id: 'textType', label: '入れる先', detail: 'Expression<Func<\nstring?, int?>>', code: true, tone: 'reference' }],
      [{ id: 'one', label: '式が\n1 つ', detail: 'x => x > 3', code: true }, { id: 'block', label: '{ } で\n文を並べた', detail: 'x => {\nreturn x > 3; }', code: true }, { id: 'func', label: '作った後の\nFunc', detail: 'check', code: true }, { id: 'null', label: '?. を\n使った', detail: 's => s?.Length', code: true }],
      [{ id: 'one1', label: '式ツリー\nになる', tone: 'success' }, { id: 'block1', label: 'CS0834', tone: 'danger' }, { id: 'func1', label: 'CS0029', tone: 'danger' }, { id: 'null1', label: 'CS8072', tone: 'danger' }],
    ],
    edges: [['ask', 'intType'], ['ask', 'textType'], ['intType', 'one'], ['intType', 'block'], ['intType', 'func'], ['textType', 'null'], ['one', 'one1'], ['block', 'block1'], ['func', 'func1'], ['null', 'null1']],
  },
  treeParts: {
    summary: 'price > 100 の式ツリーは、比べ方を持つ枝が 1 つと、左右の葉が 2 つです。左は引数の price、右は定数の 100 です。',
    rows: [
      [{ id: 'lambda', label: 'ラムダ式全体', detail: 'tree', code: true, tone: 'reference' }],
      [{ id: 'body', label: '中身 Body', detail: 'GreaterThan', code: true, tone: 'value' }],
      [{ id: 'left', label: '左 Left', detail: 'price\nParameter', code: true }, { id: 'right', label: '右 Right', detail: '100\nConstant', code: true }],
    ],
    edges: [['lambda', 'body'], ['body', 'left'], ['body', 'right']],
  },
  nodeKinds: {
    summary: 'この例に出る部品は 4 種類です。2 つをつなぐ部品は左右を持ちます。f.Price を表す部品には、読み取り先の f が入っています。引数と定数は、それ以上分かれません。',
    rows: [
      [{ id: 'bin', label: '2 つをつなぐ', detail: 'BinaryExpression', code: true, tone: 'value' }, { id: 'par', label: '引数', detail: 'ParameterExpression', code: true }],
      [{ id: 'bin1', label: '例', detail: '> < == &&', code: true }, { id: 'par1', label: '例', detail: 'f', code: true }],
      [{ id: 'mem', label: '項目を読む', detail: 'MemberExpression', code: true }, { id: 'con', label: '決まった値', detail: 'ConstantExpression', code: true }],
      [{ id: 'mem1', label: '例', detail: 'f.Price\n読み取り先は f', code: true }, { id: 'con1', label: '例', detail: '99', code: true }],
    ],
    edges: [['bin', 'bin1'], ['par', 'par1'], ['mem', 'mem1'], ['con', 'con1']],
  },
  buildOrder: {
    summary: '組み立てるときは、葉から作って上へつなぎます。引数と定数を作り、比べる枝でつなぎ、最後にラムダ式の形にします。',
    rows: [
      [{ id: 'p', label: '① 引数', detail: 'Expression.Parameter', code: true, tone: 'value' }, { id: 'c', label: '② 定数', detail: 'Expression.Constant', code: true, tone: 'value' }],
      [{ id: 'gt', label: '③ 比べる枝', detail: 'Expression.GreaterThan', code: true }],
      [{ id: 'lambda', label: '④ ラムダ式にする', detail: 'Expression.Lambda', code: true, tone: 'reference' }],
      [{ id: 'done', label: 'price => (price > 100)', code: true, tone: 'success' }],
    ],
    edges: [['p', 'gt'], ['c', 'gt'], ['gt', 'lambda'], ['lambda', 'done']],
  },
  paramTwice: {
    summary: 'Expression.Lambda には、中身と引数の両方を渡します。中身の中で使った引数と同じ物を渡すので、price の部品は 2 か所で使われます。',
    rows: [
      [{ id: 'price', label: '引数の部品', detail: 'price', code: true, tone: 'value' }],
      [{ id: 'body', label: '中身で使う', detail: 'GreaterThan(\nprice, limit)', code: true }, { id: 'args', label: '引数として並べる', detail: 'Lambda(\nbody, price)', code: true }],
      [{ id: 'same', label: '同じ部品を使うので、呼んだ値が中身に届く', tone: 'success' }],
    ],
    edges: [['price', 'body'], ['price', 'args'], ['body', 'same'], ['args', 'same']],
  },
  byName: {
    summary: '実行中に受け取った名前で、読み出す項目を選べます。小文字で始まる price でも Price が選ばれました。見つからない名前なら、ArgumentException が起きます。',
    rows: [
      [{ id: 'name', label: '受け取った名前', tone: 'reference' }],
      [{ id: 'a', label: '"Price"', code: true }, { id: 'b', label: '"price"', code: true }, { id: 'c', label: '"Prise"', code: true }],
      [{ id: 'a1', label: 'f => f.Price', code: true, tone: 'success' }, { id: 'b1', label: 'f => f.Price', detail: '大小が違っても選ばれる', code: true, tone: 'warning' }, { id: 'c1', label: 'ArgumentException', code: true, tone: 'danger' }],
      [{ id: 'a2', label: '120,300' }, { id: 'b2', label: '120,300' }, { id: 'c2', label: '見つからない' }],
    ],
    edges: [['name', 'a'], ['name', 'b'], ['name', 'c'], ['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']],
  },
  localOrRemote: {
    summary: '上の例を比べます。手元で調べると 5 個が届き、手元で 3 個を残します。条件を注文票にして倉庫に頼むと、3 個だけが届きます。',
    rows: [
      [{ id: 'local', label: '全部もらう', detail: 'TakeAll()', code: true }, { id: 'remote', label: '条件ごと頼む', detail: 'Ask(f => ...)', code: true }],
      [{ id: 'l1', label: '届く数', detail: '5 個', tone: 'danger' }, { id: 'r1', label: '送る物', detail: '注文票\nPrice > 99', code: true, tone: 'value' }],
      [{ id: 'l2', label: '手元で調べる', detail: '5 回比べて 3 個残す' }, { id: 'r2', label: '倉庫で選ぶ', detail: '模型は元の木を\nCompile して 3 個' }],
      [{ id: 'l3', label: '手元に残る数', detail: '3 個' }, { id: 'r3', label: '届く数', detail: '3 個', tone: 'success' }],
    ],
    edges: [['local', 'l1'], ['remote', 'r1'], ['l1', 'l2'], ['r1', 'r2'], ['l2', 'l3'], ['r2', 'r3']],
  },
  whichWhere: {
    summary: 'Where は 2 種類あります。IEnumerable の Where は Func を受け取り、IQueryable の Where は式ツリーを受け取ります。ラムダ式を直接渡すと、受け取る側の変数の型で選ばれる Where が変わります。',
    rows: [
      [{ id: 'code', label: '書いた形は同じ', detail: '.Where(f => f.Price > 99)', code: true, tone: 'reference' }],
      [{ id: 'e', label: 'IEnumerable<T> の変数', code: true }, { id: 'q', label: 'IQueryable<T> の変数', code: true }],
      [{ id: 'e1', label: '受け取る物', detail: 'Func<T, bool>', code: true }, { id: 'q1', label: '受け取る物', detail: 'Expression<\nFunc<T, bool>>', code: true }],
      [{ id: 'e2', label: '手元で 1 個ずつ呼ぶ', tone: 'value' }, { id: 'q2', label: '式ツリーを相手に渡す', tone: 'success' }],
    ],
    edges: [['code', 'e'], ['code', 'q'], ['e', 'e1'], ['q', 'q1'], ['e1', 'e2'], ['q1', 'q2']],
  },
  queryParts: {
    summary: 'IQueryable は、ためた式ツリーと、それを受け持つ相手を持っています。Where を付けるたびに式ツリーが育ち、結果を取り出すときに相手が式ツリーを読みます。',
    rows: [
      [{ id: 'q', label: 'IQueryable<Fruit>', code: true, tone: 'reference' }],
      [{ id: 'expr', label: 'ためた式ツリー', detail: 'Expression', code: true, tone: 'value' }, { id: 'prov', label: '受け持つ相手', detail: 'Provider', code: true, tone: 'value' }],
      [{ id: 'expr1', label: 'Where を付けると育つ' }, { id: 'prov1', label: '取り出すときに読む', detail: 'データベースの言葉に直すなど' }],
    ],
    edges: [['q', 'expr'], ['q', 'prov'], ['expr', 'expr1'], ['prov', 'prov1']],
  },
  lostQueryable: {
    summary: 'IQueryable の中身を IEnumerable の変数に入れると、その後の Where は Func を受け取る方になります。中身は同じでも、条件は相手に渡りません。',
    rows: [
      [{ id: 'query', label: 'IQueryable の変数', detail: 'query', code: true, tone: 'reference' }],
      [{ id: 'keep', label: 'そのまま Where', detail: 'query.Where(...)', code: true }, { id: 'plain', label: 'IEnumerable に入れて Where', detail: 'plain.Where(...)', code: true }],
      [{ id: 'keep1', label: '木で頼む', detail: 'True', code: true, tone: 'success' }, { id: 'plain1', label: '木で頼む', detail: 'False', code: true, tone: 'danger' }],
      [{ id: 'keep2', label: '相手が選ぶ' }, { id: 'plain2', label: '行を受け取りながら\n手元で調べる' }],
    ],
    edges: [['query', 'keep'], ['query', 'plain'], ['keep', 'keep1'], ['plain', 'plain1'], ['keep1', 'keep2'], ['plain1', 'plain2']],
  },
  mismatch: {
    summary: 'C# のオブジェクトの世界と、データベースの表の世界では、できることが違います。この翻訳役に訳し方を教えていない Shop.IsSale は、表の世界の言葉に直せません。',
    rows: [
      [{ id: 'obj', label: 'オブジェクトの世界', detail: 'C#', tone: 'value' }, { id: 'table', label: '表の世界', detail: 'データベース', tone: 'reference' }],
      [{ id: 'o1', label: '項目を読む', detail: 'f.Price', code: true }, { id: 't1', label: '列を読む', detail: 'Price', code: true }],
      [{ id: 'o2', label: '比べる', detail: 'f.Price > 99', code: true }, { id: 't2', label: '比べる', detail: 'Price > 99', code: true }],
      [{ id: 'o3', label: '自分のメソッド', detail: 'Shop.IsSale(f)', code: true }, { id: 't3', label: '対応する物がない', tone: 'danger' }],
    ],
    edges: [['obj', 'o1'], ['table', 't1'], ['o1', 'o2'], ['t1', 't2'], ['o2', 'o3'], ['t2', 't3']],
  },
  splitWork: {
    summary: '訳せる条件は倉庫に頼み、訳せない条件は届いた後に手元で調べます。先に倉庫で減らしておくので、手元で調べる数も減ります。',
    rows: [
      [{ id: 'all', label: '倉庫の 5 個', tone: 'reference' }],
      [{ id: 'ask', label: '訳せる条件を頼む', detail: 'Price > 99', code: true, tone: 'value' }],
      [{ id: 'got', label: '届いた 3 個', detail: '柿・桃・栗' }],
      [{ id: 'local', label: '訳せない条件を手元で', detail: 'Where(Shop.IsSale)', code: true, tone: 'value' }],
      [{ id: 'done', label: '特売は 栗', tone: 'success' }],
    ],
    edges: [['all', 'ask'], ['ask', 'got'], ['got', 'local'], ['local', 'done']],
  },
  whenChecked: {
    summary: '普通の変数は、書いた操作ができるかをコンパイルで確かめます。dynamic の変数は確かめを実行するときまで待つので、間違いも実行するまで見つかりません。',
    rows: [
      [{ id: 'typed', label: 'string の変数', detail: 'text.Lenght', code: true }, { id: 'dyn', label: 'dynamic の変数', detail: 'box.Lenght', code: true }],
      [{ id: 't1', label: 'コンパイル', detail: 'エラーで止まる', tone: 'success' }, { id: 'd1', label: 'コンパイル', detail: '通る', tone: 'warning' }],
      [{ id: 't2', label: '実行', detail: 'そもそも動かない' }, { id: 'd2', label: '実行', detail: 'その行で例外', tone: 'danger' }],
    ],
    edges: [['typed', 't1'], ['dyn', 'd1'], ['t1', 't2'], ['d1', 'd2']],
  },
  boxContents: {
    summary: '上の例の box の中身と、できる操作の移り変わりです。同じ box.Length でも、中身が文字列なら読め、int なら実行したときに失敗します。',
    rows: [
      [{ id: 's', label: '中身が "かき"', code: true }, { id: 'i', label: '中身が 120', code: true }],
      [{ id: 's1', label: 'box.Length', detail: '2', code: true, tone: 'success' }, { id: 'i1', label: 'box + 30', detail: '150', code: true, tone: 'success' }],
      [{ id: 's2', label: '—' }, { id: 'i2', label: 'box.Length', detail: 'RuntimeBinderException', code: true, tone: 'danger' }],
    ],
    edges: [['s', 's1'], ['i', 'i1'], ['s1', 's2'], ['i1', 'i2']],
  },
  dlr: {
    summary: 'dynamic の操作は、実行したときに DLR が受け持ちます。中身の型を見て呼ぶ先を決め、決めた方法を覚えておきます。次もその方法が使える条件なら、覚えた方法を使い回します。',
    rows: [
      [{ id: 'call', label: 'dynamic の操作', detail: 'Label.Kind(b)', code: true, tone: 'reference' }],
      [{ id: 'look', label: '中身の型を見る', detail: 'int', code: true }],
      [{ id: 'choose', label: '呼ぶ先を決める', detail: 'Kind(int value)', code: true, tone: 'value' }],
      [{ id: 'keep', label: '決めた方法を覚える', detail: '式ツリーで組み立てる' }],
      [{ id: 'again', label: '次もその方法が使える条件なら使い回す', tone: 'success' }],
    ],
    edges: [['call', 'look'], ['look', 'choose'], ['choose', 'keep'], ['keep', 'again']],
  },
  expandoDict: {
    summary: 'ExpandoObject は、名前と値の組を中に持つ入れ物です。項目を書くと組が増えます。辞書として読めば、ある項目かを例外なしで確かめられます。',
    rows: [
      [{ id: 'card', label: 'dynamic card', detail: 'ExpandoObject', code: true, tone: 'reference' }],
      [{ id: 'n', label: 'Name', detail: '"柿"', code: true, tone: 'value' }, { id: 'p', label: 'Price', detail: '120', code: true, tone: 'value' }, { id: 'o', label: 'Origin', detail: '"奈良"', code: true, tone: 'value' }],
      [{ id: 'none', label: 'Stock の組はない', tone: 'reference' }],
      [{ id: 'dot', label: 'card.Stock で読む', detail: 'RuntimeBinderException', code: true, tone: 'danger' }, { id: 'dict', label: '辞書で確かめる', detail: 'ContainsKey("Stock")\nFalse', code: true, tone: 'success' }],
    ],
    edges: [['card', 'n'], ['card', 'p'], ['card', 'o'], ['none', 'dot'], ['none', 'dict']],
  },
  whereDynamic: {
    summary: 'dynamic が役に立つのは、相手の形が実行するまで分からず、C# の型で書き表しにくい場面です。形が決まっている JSON なら、先に学んだ型に直す方法を使います。',
    rows: [
      [{ id: 'ask', label: '相手の形は、コンパイルの前に分かる？' }],
      [{ id: 'yes', label: '分かる', detail: '決まった形の JSON など' }, { id: 'no', label: '実行するまで分からない' }],
      [{ id: 'yes1', label: '型を作って直す', detail: 'JsonSerializer', code: true, tone: 'success' }, { id: 'no1', label: '例', detail: 'Office などの COM\nIronPython など' }],
      [{ id: 'yes2', label: '打ち間違いもコンパイルで見つかる' }, { id: 'no2', label: 'dynamic を考える', detail: '確かめは自分で書く', tone: 'warning' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'yes1'], ['no', 'no1'], ['yes1', 'yes2'], ['no1', 'no2']],
  },
  risks: {
    summary: 'dynamic を使うと失う物があります。打ち間違いがコンパイルで見つからず、入力の候補も出ません。結果も dynamic なので、確かめのない範囲が広がります。',
    rows: [
      [{ id: 'dyn', label: 'dynamic で失う物', tone: 'warning' }],
      [{ id: 'a', label: '打ち間違い', detail: 'card.Prise も\nコンパイルが通る' }, { id: 'b', label: '入力の候補', detail: '項目の名前が\n出ない' }, { id: 'c', label: '結果の型', detail: '結果も dynamic\nになりやすい' }],
      [{ id: 'fix', label: 'dynamic の範囲を小さくし、早めに普通の型の変数へ移す', tone: 'success' }],
    ],
    edges: [['dyn', 'a'], ['dyn', 'b'], ['dyn', 'c'], ['a', 'fix'], ['b', 'fix'], ['c', 'fix']],
  },
  choose: {
    summary: 'このページの道具の選び方です。条件を相手に渡すなら式ツリー、項目を実行中に選ぶなら組み立てた式ツリー、相手の形が分からないなら dynamic を考えます。',
    rows: [
      [{ id: 'ask', label: '何をしたい？' }],
      [{ id: 'a', label: '条件を相手に頼む' }, { id: 'b', label: '実行中に項目を選ぶ' }, { id: 'c', label: '形の分からない相手と話す' }],
      [{ id: 'a1', label: 'IQueryable', code: true, tone: 'value' }, { id: 'b1', label: 'Expression.\nLambda', code: true, tone: 'value' }, { id: 'c1', label: 'dynamic', code: true, tone: 'warning' }],
      [{ id: 'a2', label: '訳せる書き方か確かめる' }, { id: 'b2', label: 'Compile は使い回す' }, { id: 'c2', label: '範囲を小さくする' }],
    ],
    edges: [['ask', 'a'], ['ask', 'b'], ['ask', 'c'], ['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']],
  },
  readerCases: {
    summary: '演習 1 で確かめる名前です。int のプロパティで、名前が大文字と小文字まで全部同じときだけ式ツリーを作ります。それ以外は null を返します。',
    rows: [
      [{ id: 'name', label: '受け取った名前', tone: 'reference' }],
      [{ id: 'ok', label: 'int の\nプロパティ', detail: 'Price, Stock,\nSeat', code: true }, { id: 'type', label: 'int で\nない', detail: 'Name,\nNumber', code: true }, { id: 'case', label: '大小が\n違う', detail: 'price', code: true }, { id: 'none', label: 'ない', detail: 'Code, Prise,\nPri, rice,\n空, null', code: true }],
      [{ id: 'ok1', label: 'x => x.名前', tone: 'success' }, { id: 'type1', label: 'null', code: true }, { id: 'case1', label: 'null', code: true }, { id: 'none1', label: 'null', code: true }],
    ],
    edges: [['name', 'ok'], ['name', 'type'], ['name', 'case'], ['name', 'none'], ['ok', 'ok1'], ['type', 'type1'], ['case', 'case1'], ['none', 'none1']],
  },
  translateRules: {
    summary: '演習 2 の倉庫の言葉です。f の項目、int と文字列の定数、4 つのつなぎ方だけを訳します。1 か所でも訳せない部品があれば、条件全体を訳しません。',
    rows: [
      [{ id: 'leaf', label: '値を表す部品', tone: 'reference' }, { id: 'branch', label: 'つなぎ方', tone: 'reference' }],
      [{ id: 'm', label: 'f の項目', detail: 'f.Price → Price', code: true }, { id: 'b', label: '> と <', detail: 'そのまま', code: true }],
      [{ id: 'c', label: '定数', detail: '99 → 99\n"柿" → \'柿\'', code: true }, { id: 'e', label: '== と &&', detail: '= と AND', code: true }],
      [{ id: 'x', label: 'ほかの部品', detail: 'メソッド呼び出し、\n項目の項目、Shop.Limit、\nnull、true', tone: 'danger' }, { id: 'y', label: 'ほかのつなぎ方', detail: '|| >= != など', code: true, tone: 'danger' }],
      [{ id: 'none', label: '1 か所でもあれば、全体を「訳せない」', tone: 'danger' }],
    ],
    edges: [['leaf', 'm'], ['branch', 'b'], ['m', 'c'], ['b', 'e'], ['c', 'x'], ['e', 'y'], ['x', 'none'], ['y', 'none']],
  },
  andPropagation: {
    summary: '条件 13 では、&& の左は訳せますが、右のメソッド呼び出しは訳せません。片側だけを送ると条件が変わってしまうので、全体を訳せないとします。',
    rows: [
      [{ id: 'and', label: '&& の枝', detail: 'AndAlso', code: true, tone: 'reference' }],
      [{ id: 'left', label: '左', detail: 'f.Stock < 5', code: true }, { id: 'right', label: '右', detail: 'Shop.IsSale(f)', code: true }],
      [{ id: 'left1', label: 'Stock < 5', code: true, tone: 'success' }, { id: 'right1', label: 'null', code: true, tone: 'danger' }],
      [{ id: 'all', label: '全体は null', detail: '「Stock < 5 AND 」にしない', tone: 'danger' }],
    ],
    edges: [['and', 'left'], ['and', 'right'], ['left', 'left1'], ['right', 'right1'], ['left1', 'all'], ['right1', 'all']],
  },
  andChain: {
    summary: '演習 2 の条件 3 です。&& が 2 つ続くと、前の 2 つをつないだ && の枝が、上の && の左に入ります。下の枝から同じ決まりで訳して上でつなぐと、AND が 2 つ並んだ 1 つの文字列になります。確かめる側は、それを AND の前で 3 行に分けて表示します。',
    rows: [
      [{ id: 'top', label: '上の && の枝', detail: 'AndAlso', code: true, tone: 'reference' }],
      [{ id: 'inner', label: '左', detail: 'f.Price > 99\n&& f.Stock > 0', code: true }, { id: 'right', label: '右', detail: 'f.Stock < 5', code: true }],
      [{ id: 'inner1', label: '左を訳す', detail: 'Price > 99\nAND Stock > 0', code: true, tone: 'value' }, { id: 'right1', label: '右を訳す', detail: 'Stock < 5', code: true, tone: 'value' }],
      [{ id: 'line', label: 'Translate が返す 1 つの文字列', detail: 'Price > 99 AND Stock > 0 AND Stock < 5', code: true, tone: 'success' }],
      [{ id: 'shown', label: '表示', detail: 'Price > 99\nAND Stock > 0\nAND Stock < 5', code: true }],
    ],
    edges: [['top', 'inner'], ['top', 'right'], ['inner', 'inner1'], ['right', 'right1'], ['inner1', 'line'], ['right1', 'line'], ['line', 'shown']],
  },
  priceCases: {
    summary: '演習 3 の値段の分け方です。Price の項目がない、null、int、それ以外の 4 通りです。int なら、0 や -1 も円で表示します。文字列の "150"、long の 150、short の 18、byte の 8 は、int ではないので読めないとします。',
    rows: [
      [{ id: 'price', label: '届いた Price', tone: 'reference' }],
      [{ id: 'none', label: 'ない', detail: '梨' }, { id: 'null', label: 'null', detail: '桃', code: true }, { id: 'int', label: 'int', detail: '柿 120\n杏 0\n李 -1', code: true }, { id: 'other', label: 'ほか', detail: '"150"、90.5\n150L、(short)18\n(byte)8', code: true }],
      [{ id: 'none1', label: '値段なし', tone: 'value' }, { id: 'null1', label: '値段なし', tone: 'value' }, { id: 'int1', label: '〇 円', tone: 'success' }, { id: 'other1', label: '読めない', tone: 'danger' }],
    ],
    edges: [['price', 'none'], ['price', 'null'], ['price', 'int'], ['price', 'other'], ['none', 'none1'], ['null', 'null1'], ['int', 'int1'], ['other', 'other1']],
  },
  allowNames: {
    summary: '画面などから届いた名前は、使ってよい名前の一覧と先に比べます。一覧にある名前だけで式ツリーを組み立て、ない名前は断ります。',
    rows: [
      [{ id: 'got', label: '画面から届いた名前', detail: 'Price や Secret', tone: 'reference' }],
      [{ id: 'list', label: '使ってよい名前か', detail: '一覧は Price と Stock', tone: 'value' }],
      [{ id: 'yes', label: '一覧にある', detail: 'Price' }, { id: 'no', label: '一覧にない', detail: 'Secret' }],
      [{ id: 'build', label: '式ツリーを組み立てる', tone: 'success' }, { id: 'stop', label: '組み立てずに断る', tone: 'danger' }],
    ],
    edges: [['got', 'list'], ['list', 'yes'], ['list', 'no'], ['yes', 'build'], ['no', 'stop']],
  },
  dbTable: {
    summary: 'データベースは、記録を表の形でしまいます。1 行が果物 1 つ分で、列が名前・値段・在庫です。条件を受け取ると、合う行だけを選んで返します。',
    rows: [
      [{ id: 'db', label: 'データベースの表', detail: '1 行が果物 1 つ分', tone: 'reference' }],
      [{ id: 'name', label: '名前の列', detail: '柿\n桃\n梨', tone: 'value' }, { id: 'price', label: '値段の列', detail: '120\n300\n80', tone: 'value' }, { id: 'stock', label: '在庫の列', detail: '3\n0\n9', tone: 'value' }],
      [{ id: 'ask', label: '条件を受け取る', detail: '値段が 99 より大きい' }],
      [{ id: 'rows', label: '合う行だけを返す', detail: '柿と桃', tone: 'success' }],
    ],
    edges: [['db', 'name'], ['db', 'price'], ['db', 'stock'], ['name', 'ask'], ['price', 'ask'], ['stock', 'ask'], ['ask', 'rows']],
  },
  ormRole: {
    summary: 'ORM は、C# のオブジェクトと表の行を対応させ、問い合わせを表の言葉に書き直します。プロパティは列に対応します。この翻訳役に訳し方を教えていない Shop.IsSale には、対応する物がありません。',
    rows: [
      [{ id: 'obj', label: 'C# のオブジェクト', detail: 'Fruit の Name、Price', tone: 'reference' }],
      [{ id: 'orm', label: 'ORM が対応させる', detail: '問い合わせを書き直す', tone: 'value' }],
      [{ id: 'row', label: '表の行', detail: '名前の列、値段の列', tone: 'reference' }],
      [{ id: 'ok', label: 'Price > 99', detail: '列で比べられる', code: true, tone: 'success' }, { id: 'ng', label: 'Shop.IsSale(f)', detail: '訳し方を教えていない', code: true, tone: 'danger' }],
    ],
    edges: [['obj', 'orm'], ['orm', 'row'], ['row', 'ok'], ['row', 'ng']],
  },
  overloadPick: {
    summary: '上の例で、呼ぶ先が決まる時期の違いです。object の a は、コンパイルのときに Kind(object) に決まります。dynamic の b は、実行したときの中身を見て選ばれます。',
    rows: [
      [{ id: 'a', label: 'object a = 5', code: true }, { id: 'b', label: 'dynamic b = 5', code: true }],
      [{ id: 'a1', label: 'コンパイルのとき', detail: 'object としか\n分からない', tone: 'value' }, { id: 'b1', label: '実行したとき', detail: '中身は int', tone: 'value' }],
      [{ id: 'a2', label: 'Kind(object)', detail: '何か', code: true }, { id: 'b2', label: 'Kind(int)', detail: '数', code: true, tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2']],
  },
  jsonElement: {
    summary: 'この JSON オブジェクトを、JsonSerializer の既定の設定で object として読むと、中身は JsonElement です。dynamic で .Name と書いても、実行したときに失敗します。型を決めて読めば、Name をそのまま読めます。',
    rows: [
      [{ id: 'json', label: '届いた JSON', detail: '{"Name":"柿"}', code: true, tone: 'reference' }],
      [{ id: 'obj', label: 'object として読む', detail: '中身は JsonElement' }, { id: 'type', label: '型を決めて読む', detail: 'Fruit として読む' }],
      [{ id: 'dyn', label: 'dynamic で .Name', detail: 'RuntimeBinderException', tone: 'danger' }, { id: 'name', label: 'fruit.Name', detail: '柿', tone: 'success' }],
    ],
    edges: [['json', 'obj'], ['json', 'type'], ['obj', 'dyn'], ['type', 'name']],
  },
  narrowDynamic: {
    summary: 'dynamic を使う範囲を小さくする書き方です。値を読む 1 行だけを dynamic にし、すぐ int の変数へ移します。その後は、コンパイラがまた確かめてくれます。',
    rows: [
      [{ id: 'card', label: '形の分からない card', detail: 'dynamic', code: true, tone: 'reference' }],
      [{ id: 'read', label: '読む 1 行だけ dynamic', detail: 'int price = card.Price;', code: true, tone: 'warning' }],
      [{ id: 'fail', label: '読めないとき', detail: 'この行で例外', tone: 'danger' }, { id: 'pass', label: '読めたとき', detail: 'price は int', tone: 'value' }],
      [{ id: 'after', label: 'この後は普通の型', detail: '打ち間違いは\nコンパイルで見つかる', tone: 'success' }],
    ],
    edges: [['card', 'read'], ['read', 'fail'], ['read', 'pass'], ['pass', 'after']],
  },
  asQueryableLocal: {
    summary: 'この例のように、AsQueryable で配列から作った IQueryable の動き方です。式ツリーはためますが、読む相手は遠くにいません。最後に手元で Compile して調べるので、件数は IEnumerable と同じです。',
    rows: [
      [{ id: 'arr', label: '手元の配列', detail: '柿、桃、梨', tone: 'reference' }],
      [{ id: 'as', label: 'AsQueryable()', detail: '式ツリーをためる', code: true, tone: 'value' }],
      [{ id: 'who', label: '読む相手', detail: '遠くの倉庫はいない' }],
      [{ id: 'run', label: '手元で Compile して調べる', detail: '件数は 2', tone: 'success' }],
    ],
    edges: [['arr', 'as'], ['as', 'who'], ['who', 'run']],
  },
  buildWarning: {
    summary: '実行中に型の情報を使う 4 つと、手元の dotnet run --file で出た警告です。トリミングや配る設定のほか、1 ファイルの実行でも警告が出ます。手元の .NET SDK 10.0.405 では、1 ファイルの実行の既定で PublishAot と PublishTrimmed が true でした。このサイトのブラウザ実行では、このページの例は動きます。',
    rows: [
      [{ id: 'dyn', label: 'dynamic', detail: 'IL2026\nIL3050', code: true }, { id: 'as', label: 'AsQueryable()', detail: 'IL2026\nIL3050', code: true }, { id: 'prop', label: 'Expression.\nProperty', detail: '名前を渡す\nIL2026', code: true }, { id: 'props', label: 'typeof(T).\nGetProperties()', detail: '演習 1\nIL2090', code: true }],
      [{ id: 'use', label: '実行中に型の情報を使う', tone: 'reference' }],
      [{ id: 'trim', label: '配る設定に対する検査', detail: 'トリミングなどのビルド\n1 ファイルの dotnet run --file', tone: 'warning' }, { id: 'site', label: 'このサイトのブラウザ実行', detail: 'このページの例は動く', tone: 'success' }],
      [{ id: 'defaults', label: '1 ファイルの実行の既定', detail: 'PublishAot: true\nPublishTrimmed: true\n(SDK 10.0.405)', code: true, tone: 'warning' }, { id: 'check', label: '配る形で動くかを確かめる', tone: 'value' }],
    ],
    edges: [['dyn', 'use'], ['as', 'use'], ['prop', 'use'], ['props', 'use'], ['use', 'trim'], ['use', 'site'], ['trim', 'defaults'], ['trim', 'check']],
  },
  whenFails: {
    summary: '訳せない書き方を条件に入れたときに、失敗が見つかる時期です。ラムダ式は式ツリーになるので、コンパイルは通ります。相手が式ツリーを読む実行のときに、初めて失敗します。',
    rows: [
      [{ id: 'cond', label: '訳せない条件', detail: 'f => Shop.IsSale(f)', code: true, tone: 'reference' }],
      [{ id: 'build', label: 'コンパイルのとき', detail: '式ツリーになるので通る', tone: 'success' }],
      [{ id: 'run', label: '実行して相手が読むとき', detail: 'Call を訳せない', tone: 'danger' }],
      [{ id: 'test', label: '実際に動かして確かめる', detail: '相手ごとに訳せる範囲が違う', tone: 'value' }],
    ],
    edges: [['cond', 'build'], ['build', 'run'], ['run', 'test']],
  },
  expandoChange: {
    summary: '手元の .NET 10 で、同じ書き方の card.Price を 3 回読んだ結果です。項目があれば 1 が読めます。辞書として消すと例外になり、文字列 "x" を足し直すと "x" が読めます。',
    rows: [
      [{ id: 'read', label: '同じ書き方で読む', detail: 'card.Price', code: true, tone: 'reference' }],
      [{ id: 'one', label: '1 回目', detail: 'Price は 1' }, { id: 'two', label: '2 回目', detail: 'Remove("Price")\nの後', code: true }, { id: 'three', label: '3 回目', detail: '"x" を足した後' }],
      [{ id: 'one1', label: '1', code: true, tone: 'success' }, { id: 'two1', label: 'Runtime\nBinderException', tone: 'danger' }, { id: 'three1', label: '"x"', code: true, tone: 'value' }],
    ],
    edges: [['read', 'one'], ['read', 'two'], ['read', 'three'], ['one', 'one1'], ['two', 'two1'], ['three', 'three1']],
  },
  memberTarget: {
    summary: '項目を読む部品 MemberExpression の Expression を、2 つの例で比べます。f.Price を表す部品には、読み取り先の引数 f が入っています。f.Name.Length を表す部品には、項目を読む部品の f.Name が入っています。',
    rows: [
      [{ id: 'price', label: 'f.Price', detail: 'MemberExpression', code: true, tone: 'reference' }, { id: 'len', label: 'f.Name.Length', detail: 'MemberExpression', code: true, tone: 'reference' }],
      [{ id: 'price1', label: '読み取り先', detail: 'f\nParameterExpression', code: true, tone: 'success' }, { id: 'len1', label: '読み取り先', detail: 'f.Name\nMemberExpression', code: true, tone: 'warning' }],
      [{ id: 'price2', label: '引数 f の項目', detail: '演習 2 では訳せる' }, { id: 'len2', label: '項目の項目', detail: '演習 2 では訳せない' }],
    ],
    edges: [['price', 'price1'], ['len', 'len1'], ['price1', 'price2'], ['len1', 'len2']],
  },
} satisfies Record<string, ConceptDiagram>;
