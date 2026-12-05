export const referenceMap = {
  title: '分からないものから、調べる先を選ぶ',
  summary: 'コードの単語と説明の言葉を区別し、目的や使っていた言語に合う調べ先へたどります。',
  rows: [
    [{ id: 'question', label: '手元に何がありますか？', detail: '例：await ／ 値型 ／ 合計したい' }],
    [{ id: 'word', label: '見かけた言葉', detail: 'コードの中？ 説明の中？' }, { id: 'goal', label: 'やりたい処理', detail: '日本語で言える？ 他言語で書ける？' }],
    [
      { id: 'word-guide', label: '言葉の意味を調べる', detail: 'コードの単語 → キーワード一覧\n説明の言葉 → 用語集' },
      { id: 'goal-guide', label: '書き方を調べる', detail: '日本語の目的 → 逆引き\n慣れた言語 → 他言語の早見表' },
    ],
    [{ id: 'version', label: '書き方が使えないとき', detail: 'バージョンと新機能で、必要な C# の版を確認' }],
  ],
  edges: [['question', 'word'], ['question', 'goal'], ['word', 'word-guide'], ['goal', 'goal-guide'], ['word-guide', 'version'], ['goal-guide', 'version']],
  steps: [
    { note: 'コードに書かれた単語ならキーワード一覧、説明文の言葉なら用語集へ進みます。', active: ['question', 'word', 'word-guide'] },
    { note: 'したい処理を日本語で言えるなら逆引きへ進みます。他の言語で書けるなら、その言語の早見表で比べます。', active: ['question', 'goal', 'goal-guide'] },
    { note: '見つけた書き方を使えない場合は、バージョンと新機能で、必要な版を確かめます。', active: ['word-guide', 'goal-guide', 'version'] },
  ],
};

export const howtoRoute = {
  title: '入力と欲しい結果を分けて探す',
  summary: '「42」という入力を整数42にしたい場合と、数の一覧から合計を出したい場合で、探す表が分かれます。',
  rows: [
    [{ id: 'start', label: '何を、どう変えたい？', detail: '入力 → 欲しい結果を考える' }],
    [{ id: 'text', label: '文字「42」→ 数 42', detail: '文字を数に直したい' }, { id: 'list', label: '数の一覧 → 合計', detail: 'いくつもの数をまとめたい' }],
    [{ id: 'convert', label: '「数値と変換」の表へ', detail: '入力が整数か確かめたい' }, { id: 'sum', label: '「一覧の絞り込みと集計」の表へ', detail: '合計を求めたい' }],
    [{ id: 'check', label: '例を自分の値に当てはめる', detail: '条件や注意は「学ぶページ」で確かめる' }],
  ],
  edges: [['start', 'text'], ['start', 'list'], ['text', 'convert'], ['list', 'sum'], ['convert', 'check'], ['sum', 'check']],
  steps: [
    { note: '入力が文字で、結果を数にしたいなら「数値と変換」へ進みます。「入力が整数か確かめたい」の行で、変換できたかも調べられます。', active: ['start', 'text', 'convert'] },
    { note: '入力が数の一覧で、結果を一つの合計にしたいなら「一覧の絞り込みと集計」へ進みます。', active: ['start', 'list', 'sum'] },
    { note: '見つけた例の変数を自分の値に置き換えます。使える条件に迷ったら、同じ行の「学ぶページ」を開きます。', active: ['convert', 'sum', 'check'] },
  ],
};

export const keywordRoles = {
  title: 'コードの中の役割で、単語を分ける',
  summary: 'int count = 3 と if (count > 0) の中で、型を決めるint、名前のcount、分岐するifを区別します。',
  rows: [
    [{ id: 'code', label: '短いコードを読む', detail: 'int count = 3;\nif (count > 0) { count--; }', code: true }],
    [{ id: 'type', label: 'int', detail: '入れる値の種類を決める' }, { id: 'branch', label: 'if', detail: '条件に合う場合を選ぶ' }, { id: 'name', label: 'count', detail: '自分で付けた変数の名前' }],
    [{ id: 'reserved', label: '予約語', detail: 'int・if は役割が決まっている' }, { id: 'chosen', label: '名前', detail: 'count は残りの数を表す名前' }],
    [{ id: 'context', label: '場所で役割が変わる単語もある', detail: 'var count = 3; の var → 型を決めてもらう\nint var = 3; の var → 自分で付けた名前', code: true }],
  ],
  edges: [['code', 'type'], ['code', 'branch'], ['code', 'name'], ['type', 'reserved'], ['branch', 'reserved'], ['name', 'chosen'], ['reserved', 'context'], ['chosen', 'context']],
  steps: [
    { note: 'int は整数を入れる指定、if は条件に合う場合を選ぶ指定です。役割で分けると、どの表を読むか分かります。', active: ['code', 'type', 'branch'] },
    { note: 'int と if は予約語です。count はこのコードを書いた人が付けた名前なので、キーワードの表には載りません。', active: ['type', 'branch', 'reserved', 'name', 'chosen'] },
    { note: 'var は書く場所によって役割が変わる文脈キーワードです。単語だけで決めず、前後の書き方も確かめます。', active: ['context'] },
  ],
};
