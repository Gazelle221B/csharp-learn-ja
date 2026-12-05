import type { ConceptDiagram } from './concept-diagram';

export const howtoDiagrams = {
  text: {
    summary: '文字を扱う目的から分かれ、入力したいなら読み取りへ、整えたいなら文字列へ、一部分を取りたいなら長さを確かめて切り出しへ進みます。',
    rows: [
      [{ id: 'goal', label: '文字を扱いたい', detail: '何を変えたい？' }],
      [{ id: 'input', label: '外から受け取る', detail: '入力を 1 行読む' }, { id: 'edit', label: '中身を整える', detail: '空白・文字・区切り' }],
      [{ id: 'read', label: 'Console.ReadLine', detail: '入力 → text' }, { id: 'string', label: '文字列の表へ', detail: 'Trim ／ Replace ／ Split' }],
      [{ id: 'none', label: '入力がない場合', detail: 'null の扱いへ' }, { id: 'slice', label: '先頭の 3 文字なら', detail: '長さ 3 以上を確かめる' }],
      [{ id: 'empty', label: '代わりを決める', detail: '?? ""' }, { id: 'range', label: '範囲を使う', detail: 'text[..3]' }],
    ],
    edges: [['goal', 'input'], ['goal', 'edit'], ['input', 'read'], ['edit', 'string'], ['read', 'none'], ['string', 'slice'], ['none', 'empty'], ['slice', 'range']],
  },
  number: {
    summary: '数値の目的を入力の確認と計算に分け、入力は TryParse の成功を確認し、割り算は欲しい結果が小数か余りかで進む先を選びます。',
    rows: [
      [{ id: 'goal', label: '数値を扱いたい' }],
      [{ id: 'input', label: '入力が整数か確認', detail: 'text から読み取る' }, { id: 'calc', label: '数値を計算', detail: 'n を 4 で割る' }],
      [{ id: 'parse', label: 'TryParse', detail: 'ok と count を受け取る' }, { id: 'want', label: '欲しい結果で選ぶ', detail: '小数 ／ 余り' }],
      [{ id: 'success', label: 'ok が true', detail: 'count を使う' }, { id: 'decimal', label: '小数まで求める', detail: '(double)n / 4' }, { id: 'rest', label: '余りを求める', detail: 'n % 4' }],
      [{ id: 'learn', label: '型変換のページへ' }, { id: 'operator', label: '演算子のページへ' }],
    ],
    edges: [['goal', 'input'], ['goal', 'calc'], ['input', 'parse'], ['calc', 'want'], ['parse', 'success'], ['want', 'decimal'], ['want', 'rest'], ['success', 'learn'], ['decimal', 'operator'], ['rest', 'operator']],
  },
  control: {
    summary: '処理の順番を変えたい目的を、条件で選ぶ場合、回数が決まった繰り返し、一覧を順に読む場合に分け、それぞれ if、for、foreach へ導きます。',
    rows: [
      [{ id: 'goal', label: '処理の順番を決める' }],
      [{ id: 'choose', label: 'どちらかを選ぶ', detail: '条件を確かめる' }, { id: 'repeat', label: '同じ処理を繰り返す', detail: '何を数える？' }],
      [{ id: 'if', label: 'if のページへ', detail: 'n > 0 で表示を選ぶ' }, { id: 'times', label: '回数が決まる', detail: '3 回' }, { id: 'items', label: '一覧を読む', detail: 'numbers の各値' }],
      [{ id: 'for', label: 'for', detail: 'i = 0 → 1 → 2' }, { id: 'each', label: 'foreach', detail: '先頭から 1 件ずつ' }],
      [{ id: 'loops', label: '繰り返しのページへ' }, { id: 'arrays', label: '配列のページへ' }],
    ],
    edges: [['goal', 'choose'], ['goal', 'repeat'], ['choose', 'if'], ['repeat', 'times'], ['repeat', 'items'], ['times', 'for'], ['items', 'each'], ['for', 'loops'], ['each', 'arrays']],
  },
  collection: {
    summary: '一覧を選ぶとき、長さを決めた整数なら配列、後から名前を増減するなら List、名前を手掛かりに数値を探すなら辞書へ分かれます。',
    rows: [
      [{ id: 'goal', label: 'いくつかの値を持つ', detail: '値の探し方と増減で選ぶ' }],
      [{ id: 'fixed', label: '個数を決める', detail: '整数の並び' }, { id: 'change', label: '後から増減', detail: '名前の並び' }, { id: 'key', label: '名前で探す', detail: '窓側 → 数値' }],
      [{ id: 'array', label: '配列', detail: '[6, 2, 9]' }, { id: 'list', label: 'List<string>', detail: '[青木, 森]' }, { id: 'dictionary', label: '辞書', detail: 'seats' }],
      [{ id: 'last', label: '最後を読む', detail: '^1 → 9' }, { id: 'add', label: '追加する', detail: 'Add("原")' }, { id: 'find', label: '有無を確認', detail: 'TryGetValue' }],
      [{ id: 'value', label: '読んだ値', detail: '9', tone: 'success' }, { id: 'names', label: '追加後', detail: '[青木, 森, 原]', tone: 'success' }, { id: 'found', label: '見つかったら', detail: 'count を使う', tone: 'success' }],
      [{ id: 'arrays', label: '配列へ' }, { id: 'collections', label: 'コレクションへ' }, { id: 'dictionaries', label: '辞書の説明へ' }],
    ],
    edges: [['goal', 'fixed'], ['goal', 'change'], ['goal', 'key'], ['fixed', 'array'], ['change', 'list'], ['key', 'dictionary'], ['array', 'last'], ['list', 'add'], ['dictionary', 'find'], ['last', 'value'], ['add', 'names'], ['find', 'found'], ['value', 'arrays'], ['names', 'collections'], ['found', 'dictionaries']],
  },
  linq: {
    summary: '一覧の6、2、9を目的別に流すと、Where は条件を満たす6と9を通し、Select は12、4、18を作り、Sum は17へまとめます。',
    rows: [
      [{ id: 'source', label: '元の numbers', detail: '[6, 2, 9]', tone: 'value' }],
      [{ id: 'pick', label: '必要な値を選ぶ', detail: '5 以上か？' }, { id: 'make', label: '各値から作る', detail: '2 倍にする' }, { id: 'total', label: '1 つにまとめる', detail: '合計を求める' }],
      [{ id: 'where', label: 'Where', detail: '6 ○　2 ×　9 ○' }, { id: 'select', label: 'Select', detail: '6→12　2→4　9→18' }, { id: 'sum', label: 'Sum', detail: '6 + 2 + 9' }],
      [{ id: 'selected', label: '選んだ結果', detail: '[6, 9]', tone: 'success' }, { id: 'doubled', label: '作った結果', detail: '[12, 4, 18]', tone: 'success' }, { id: 'summed', label: '合計', detail: '17', tone: 'success' }],
      [{ id: 'learn', label: 'LINQ の基本で仕組みを確認' }],
    ],
    edges: [['source', 'pick'], ['source', 'make'], ['source', 'total'], ['pick', 'where'], ['make', 'select'], ['total', 'sum'], ['where', 'selected'], ['select', 'doubled'], ['sum', 'summed'], ['selected', 'learn'], ['doubled', 'learn'], ['summed', 'learn']],
  },
  file: {
    summary: 'ファイルの読み取りと保存は実行した場所を基準に進み、ブラウザ内と端末では別々の保存先へ向かい、書き終えた StreamWriter は範囲を出ると閉じます。',
    rows: [
      [{ id: 'where', label: 'どこで実行した？' }],
      [{ id: 'browser', label: 'ブラウザ', detail: 'ブラウザの実行環境' }, { id: 'local', label: '端末', detail: '実行したフォルダー' }],
      [{ id: 'browserFile', label: 'ブラウザ内のファイル', detail: 'visitors.txt ／ result.txt' }, { id: 'localFile', label: '端末のファイル', detail: 'visitors.txt ／ result.txt' }],
      [{ id: 'read', label: '読みたい', detail: 'ReadAllLines → 行の一覧' }, { id: 'write', label: '保存したい', detail: 'WriteAllText → 中身を上書き' }],
      [{ id: 'writer', label: 'StreamWriter を使う場合', detail: 'using var → 書く → 範囲を出る' }],
      [{ id: 'close', label: '閉じる', detail: '後片付けのページへ', tone: 'success' }],
    ],
    edges: [['where', 'browser'], ['where', 'local'], ['browser', 'browserFile'], ['local', 'localFile'], ['browserFile', 'read'], ['browserFile', 'write'], ['localFile', 'read'], ['localFile', 'write'], ['write', 'writer'], ['writer', 'close']],
  },
  date: {
    summary: '6月15日から AddDays(1) で翌日を求めると、元の day は6月15日のまま残り、新しい値の6月16日を tomorrow に受け取ります。',
    rows: [
      [{ id: 'day', label: 'day', detail: '2026-06-15', tone: 'value' }],
      [{ id: 'call', label: '翌日を求める', detail: 'AddDays(1)' }],
      [{ id: 'keep', label: '元の day は残る', detail: '2026-06-15' }, { id: 'new', label: '新しい日付を返す', detail: '2026-06-16' }],
      [{ id: 'tomorrow', label: 'tomorrow に受け取る', detail: '2026-06-16', tone: 'success' }],
      [{ id: 'learn', label: '呼び出し方はメソッドへ', detail: '日付の機能は Microsoft Learn へ' }],
    ],
    edges: [['day', 'call'], ['call', 'keep'], ['call', 'new'], ['new', 'tomorrow'], ['tomorrow', 'learn']],
  },
  failure: {
    summary: '値がない場合は代わりを選び、入力の読み取り失敗が予想できる場合は TryParse で分け、処理を止めて知らせる場合は throw から catch へ伝えます。',
    rows: [
      [{ id: 'goal', label: '困った値を扱いたい' }],
      [{ id: 'none', label: '値がない', detail: 'optionalName は null' }, { id: 'bad', label: '入力を整数に直せない', detail: '失敗が予想できる' }],
      [{ id: 'fallback', label: '?? で代わりを選ぶ', detail: '未登録' }, { id: 'parse', label: 'TryParse へ', detail: '成功かどうかで分ける' }],
      [{ id: 'stop', label: '不正な値で止めたい', detail: 'throw' }],
      [{ id: 'catch', label: '対応する catch', detail: '入力し直すよう知らせる' }],
      [{ id: 'rethrow', label: '呼び出し元にも知らせたい', detail: 'catch の中で throw;' }],
    ],
    edges: [['goal', 'none'], ['goal', 'bad'], ['none', 'fallback'], ['bad', 'parse'], ['stop', 'catch'], ['catch', 'rethrow']],
  },
  async: {
    summary: '開始済みの2つの作業を待つとき、WhenAll は両方の終了まで待ち、WhenAny は先に終わった1つへ進んでからその結果を受け取り、もう一方は続きます。',
    rows: [
      [{ id: 'source', label: '開始済みの作業', detail: 'firstTask ／ secondTask' }],
      [{ id: 'all', label: 'すべてを待ちたい', detail: 'WhenAll' }, { id: 'any', label: '終わったものから受け取る', detail: 'WhenAny' }],
      [{ id: 'firstAll', label: '片方が終了', detail: 'もう片方も待つ' }, { id: 'firstAny', label: '片方が終了', detail: 'finished に受け取る' }],
      [{ id: 'endAll', label: '両方が終了', detail: 'await の次へ', tone: 'success' }, { id: 'awaitAny', label: 'await finished', detail: '終わった処理の結果へ', tone: 'success' }],
      [{ id: 'rest', label: 'WhenAny の残りの作業', detail: '終了するまで続く' }],
    ],
    edges: [['source', 'all'], ['source', 'any'], ['all', 'firstAll'], ['any', 'firstAny'], ['firstAll', 'endAll'], ['firstAny', 'awaitAny'], ['awaitAny', 'rest']],
  },
} satisfies Record<string, ConceptDiagram>;
