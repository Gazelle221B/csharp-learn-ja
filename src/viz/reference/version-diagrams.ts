import type { ConceptDiagram } from './concept-diagram';

export const versionDiagrams: Record<string, ConceptDiagram[]> = {
  '1.0': [
    {
      summary: '一つの切符の設計図から作った二枚の切符が、それぞれ別の番号を持ちます。',
      rows: [
        [{ id: 'plan', label: '切符の設計図', detail: 'class Ticket', code: true }],
        [{ id: 'a', label: '切符 A を作る', detail: 'new Ticket()', code: true }, { id: 'b', label: '切符 B を作る', detail: 'new Ticket()', code: true }],
        [{ id: 'av', label: 'A の番号', detail: '12', tone: 'value' }, { id: 'bv', label: 'B の番号', detail: '27', tone: 'value' }],
        [{ id: 'change', label: 'A だけ変更', detail: 'A は 13、B は 27 のまま', tone: 'success' }],
      ],
      edges: [['plan', 'a'], ['plan', 'b'], ['a', 'av'], ['b', 'bv'], ['av', 'change']],
    },
    {
      summary: '同じ測る処理の呼び出し口に、文字数を数える処理を入れると、その処理へ文字が渡って数が戻ります。',
      rows: [
        [{ id: 'input', label: '渡す文字', detail: '「北口」', tone: 'value' }],
        [{ id: 'slot', label: '処理を入れる場所', detail: 'Measure 型の変数', tone: 'reference' }],
        [{ id: 'measure', label: '入れた処理へ進む', detail: '文字を一つずつ数える' }],
        [{ id: 'result', label: '戻ってくる数', detail: '2', tone: 'success' }],
      ],
      edges: [['input', 'slot'], ['slot', 'measure'], ['measure', 'result']],
    },
  ],
  '2.0': [
    {
      summary: '入れる型を整数に決めたリストには整数だけが入り、文字を渡す経路はコンパイル時に止まります。',
      rows: [
        [{ id: 'int', label: '整数 70', tone: 'value' }, { id: 'text', label: '文字「70」', tone: 'reference' }],
        [{ id: 'check', label: '入れる前に型を確認', detail: 'List<int>', code: true }],
        [{ id: 'pass', label: '整数なら通る', detail: '70 を追加', tone: 'success' }, { id: 'stop', label: '文字なら止まる', detail: 'コンパイルエラー', tone: 'danger' }],
        [{ id: 'list', label: 'リストの中身', detail: '40 ｜ 70', tone: 'value' }],
      ],
      edges: [['int', 'check'], ['text', 'check'], ['check', 'pass'], ['check', 'stop'], ['pass', 'list']],
    },
    {
      summary: 'yield return は呼び出し側が次の値を求めたときに一つ渡し、次の要求まで処理を止めます。',
      rows: [
        [{ id: 'ask1', label: '一つ目を要求' }],
        [{ id: 'send1', label: '12 を渡して停止', detail: 'yield return 12', code: true, tone: 'value' }],
        [{ id: 'ask2', label: '次を要求', detail: '停止した続きへ進む' }],
        [{ id: 'send2', label: '24 を渡して停止', detail: 'yield return 24', code: true, tone: 'success' }],
      ],
      edges: [['ask1', 'send1'], ['send1', 'ask2'], ['ask2', 'send2']],
    },
  ],
  '3.0': [
    {
      summary: 'ラムダ式に渡した数が同じ計算を通り、入力ごとに三倍の数が戻ります。',
      rows: [
        [{ id: 'a', label: '入力 2', tone: 'value' }, { id: 'b', label: '入力 5', tone: 'value' }],
        [{ id: 'rule', label: 'その場で渡す計算', detail: 'n => n * 3', code: true }],
        [{ id: 'ra', label: '2 × 3', detail: '6', tone: 'success' }, { id: 'rb', label: '5 × 3', detail: '15', tone: 'success' }],
      ],
      edges: [['a', 'rule'], ['b', 'rule'], ['rule', 'ra'], ['rule', 'rb']],
    },
    {
      summary: 'クエリ式の条件をくぐる数と外れる数を分け、選ばれた数だけが結果へ流れます。',
      rows: [
        [{ id: 'input', label: '元の点数', detail: '40 ｜ 70 ｜ 90', tone: 'value' }],
        [{ id: 'filter', label: '60 以上？', detail: 'where n >= 60', code: true }],
        [{ id: 'reject', label: '40 は外れる', tone: 'danger' }, { id: 'keep', label: '70 と 90 は通る', tone: 'success' }],
        [{ id: 'output', label: '選んだ結果', detail: '70 ｜ 90', tone: 'value' }],
      ],
      edges: [['input', 'filter'], ['filter', 'reject'], ['filter', 'keep'], ['keep', 'output']],
    },
  ],
  '4.0': [
    {
      summary: '引数を省いた呼び出しには既定の二回が入り、名前を付けた呼び出しには指定した三回が入ります。',
      rows: [
        [{ id: 'omit', label: '回数を省略', detail: 'Ring()', code: true }, { id: 'named', label: '名前で指定', detail: 'Ring(times: 3)', code: true }],
        [{ id: 'default', label: '既定の値', detail: 'times = 2', tone: 'value' }, { id: 'chosen', label: '渡された値', detail: 'times = 3', tone: 'value' }],
        [{ id: 'ring2', label: '鳴らす回数', detail: '● ●', tone: 'success' }, { id: 'ring3', label: '鳴らす回数', detail: '● ● ●', tone: 'success' }],
      ],
      edges: [['omit', 'default'], ['named', 'chosen'], ['default', 'ring2'], ['chosen', 'ring3']],
    },
    {
      summary: 'dynamic では呼び出せる処理かどうかの確認が実行時へ移り、実際に入っている値で成否が分かれます。',
      rows: [
        [{ id: 'code', label: 'dynamic の変数', detail: 'item.Length', code: true }],
        [{ id: 'run', label: '実行時に中身を確認' }],
        [{ id: 'text', label: '中身が「南口」', tone: 'reference' }, { id: 'number', label: '中身が整数 3', tone: 'value' }],
        [{ id: 'ok', label: 'Length がある', detail: '2 が返る', tone: 'success' }, { id: 'bad', label: 'Length がない', detail: '実行時エラー', tone: 'danger' }],
      ],
      edges: [['code', 'run'], ['run', 'text'], ['run', 'number'], ['text', 'ok'], ['number', 'bad']],
    },
  ],
  '5.0': [
    {
      summary: 'await の時点で処理がまだ終わっていなければ呼び出し元へ戻り、終わると await の次から再開します。',
      rows: [
        [{ id: 'start', label: '待つ処理を始める' }],
        [{ id: 'wait', label: 'await で待つ', tone: 'reference' }, { id: 'caller', label: '未完了なら呼び出し元へ戻る', detail: '別の操作ができる' }],
        [{ id: 'done', label: '結果が届く', tone: 'success' }],
        [{ id: 'resume', label: 'await の次へ再開' }],
      ],
      edges: [['start', 'wait'], ['start', 'caller'], ['wait', 'done'], ['done', 'resume']],
    },
    {
      summary: '呼び出し元情報を受け取る引数を省くと、コードを書く人の代わりにコンパイラが呼び出し元の名前を渡します。',
      rows: [
        [{ id: 'caller', label: 'Save から呼ぶ', detail: 'Trace()', code: true }],
        [{ id: 'compiler', label: 'コンパイラが補う', detail: '呼んだ場所の名前' }],
        [{ id: 'argument', label: '自動で渡す文字', detail: '「Save」', tone: 'value' }],
        [{ id: 'trace', label: 'Trace 側が受け取る', detail: 'caller に「Save」', tone: 'success' }],
      ],
      edges: [['caller', 'compiler'], ['compiler', 'argument'], ['argument', 'trace']],
    },
  ],
  '6.0': [
    {
      summary: '以前の文字列の連結と C# 6 の文字列補間は、count の値を文の中へ入れて同じ表示を作れます。',
      rows: [
        [{ id: 'value', label: 'count の値', detail: '3', tone: 'value' }],
        [{ id: 'old', label: '以前の連結', detail: '"残り " + count + " 枚"', code: true }, { id: 'new', label: 'C# 6 の補間', detail: '$"残り {count} 枚"', code: true }],
        [{ id: 'left', label: '残り' }, { id: 'middle', label: '3', tone: 'value' }, { id: 'right', label: '枚' }],
        [{ id: 'result', label: 'できた文字列', detail: '残り 3 枚', tone: 'success' }],
      ],
      edges: [['value', 'old'], ['value', 'new'], ['old', 'left'], ['old', 'middle'], ['old', 'right'], ['new', 'left'], ['new', 'middle'], ['new', 'right'], ['left', 'result'], ['middle', 'result'], ['right', 'result']],
    },
    {
      summary: 'null 条件アクセスは相手がある経路だけを読み、相手がない経路では読み取りを飛ばして null を返します。',
      rows: [
        [{ id: 'check', label: 'label はある？', detail: 'label?.Length', code: true }],
        [{ id: 'yes', label: '「北口」がある', tone: 'reference' }, { id: 'no', label: 'null', tone: 'neutral' }],
        [{ id: 'read', label: '長さを読む', detail: '2', tone: 'value' }, { id: 'skip', label: '読み取りを飛ばす' }],
        [{ id: 'result', label: '結果は 2', tone: 'success' }, { id: 'null', label: '結果は null' }],
      ],
      edges: [['check', 'yes'], ['check', 'no'], ['yes', 'read'], ['no', 'skip'], ['read', 'result'], ['skip', 'null']],
    },
  ],
  '7.0': [
    {
      summary: '一組のタプルから左と右の位置に対応する値を取り出し、row と column に別々に入れます。',
      rows: [
        [{ id: 'pair', label: '一組にまとめた値', detail: '(2, 5)', tone: 'value' }],
        [{ id: 'left', label: '左の位置', detail: '2', tone: 'value' }, { id: 'right', label: '右の位置', detail: '5', tone: 'value' }],
        [{ id: 'row', label: 'row に入る', detail: '2' }, { id: 'column', label: 'column に入る', detail: '5' }],
      ],
      edges: [['pair', 'left'], ['pair', 'right'], ['left', 'row'], ['right', 'column']],
    },
    {
      summary: '以前は先に作っていた out の受け取り先を、C# 7 では呼び出しの中で作れ、変換した数は同じ場所へ入ります。',
      rows: [
        [{ id: 'old', label: '以前は先に宣言', detail: 'int count;', code: true }, { id: 'new', label: 'C# 7 は呼ぶ中で宣言', detail: 'out int count', code: true }],
        [{ id: 'argument', label: '作った場所を渡す', detail: 'out count', code: true }, { id: 'inline', label: '作るのと渡すのが一緒' }],
        [{ id: 'parse', label: '「64」を整数へ変換', detail: 'TryParse', code: true }],
        [{ id: 'flag', label: '戻り値', detail: 'true', tone: 'success' }, { id: 'out', label: 'out で渡す数', detail: '64', tone: 'value' }],
        [{ id: 'branch', label: '成功した道へ進む' }, { id: 'count', label: 'その場で作る変数', detail: 'count = 64' }],
      ],
      edges: [['old', 'argument'], ['new', 'inline'], ['argument', 'parse'], ['inline', 'parse'], ['parse', 'flag'], ['parse', 'out'], ['flag', 'branch'], ['out', 'count']],
    },
  ],
  '7.1': [
    {
      summary: '以前の default(int) と C# 7.1 の default は、整数へ入れると同じ 0 になり、型の指定場所を移せます。',
      rows: [
        [{ id: 'old', label: '以前は型を繰り返す', detail: 'default(int)', code: true }, { id: 'new', label: 'C# 7.1 で省略', detail: 'default', code: true }],
        [{ id: 'int', label: 'int の変数へ', detail: '整数の型が決まる' }],
        [{ id: 'zero', label: '入る初期値', detail: '0', tone: 'value' }],
      ],
      edges: [['old', 'int'], ['new', 'int'], ['int', 'zero']],
    },
    {
      summary: 'タプルを作るときに使った変数の名前が、その位置の要素名として引き継がれます。',
      rows: [
        [{ id: 'r', label: '変数 row', detail: '2', tone: 'value' }, { id: 'c', label: '変数 column', detail: '5', tone: 'value' }],
        [{ id: 'pair', label: '一組にする', detail: '(row, column)', code: true }],
        [{ id: 'pr', label: 'place.row', detail: '2', tone: 'success' }, { id: 'pc', label: 'place.column', detail: '5', tone: 'success' }],
      ],
      edges: [['r', 'pair'], ['c', 'pair'], ['pair', 'pr'], ['pair', 'pc']],
    },
  ],
  '7.2': [
    {
      summary: 'in で渡された値は呼び出し先から読めますが、呼び出し先がその値を書き換える経路は止まります。',
      rows: [
        [{ id: 'point', label: '呼び出し元の座標', detail: 'X = 2、Y = 5', tone: 'value' }],
        [{ id: 'argument', label: '読み取り用に渡す', detail: 'in point', code: true }],
        [{ id: 'read', label: '座標を読む', tone: 'success' }, { id: 'write', label: '座標を書き換える', tone: 'danger' }],
        [{ id: 'value', label: '2 と 5 が読める' }, { id: 'stop', label: 'コンパイルで止まる' }],
      ],
      edges: [['point', 'argument'], ['argument', 'read'], ['argument', 'write'], ['read', 'value'], ['write', 'stop']],
    },
    {
      summary: 'private protected の公開先は、同じまとまりの中にあり、かつ継承しているクラスだけです。',
      rows: [
        [{ id: 'member', label: '公開範囲を絞る', detail: 'private protected', code: true }],
        [{ id: 'same', label: '同じまとまり？' }],
        [{ id: 'derived', label: 'はい、継承している？' }, { id: 'outside', label: 'いいえ', detail: '外からは使えない', tone: 'danger' }],
        [{ id: 'yes', label: '継承先なら使える', tone: 'success' }, { id: 'no', label: '無関係なら使えない', tone: 'danger' }],
      ],
      edges: [['member', 'same'], ['same', 'derived'], ['same', 'outside'], ['derived', 'yes'], ['derived', 'no']],
    },
  ],
  '7.3': [
    {
      summary: 'タプル同士の等値比較は同じ位置の値を比べ、一か所でも違えば全体の結果が false になります。',
      rows: [
        [{ id: 'left', label: '左の組', detail: '(2, 5)', tone: 'value' }, { id: 'right', label: '右の組', detail: '(2, 7)', tone: 'value' }],
        [{ id: 'first', label: '一つ目を比較', detail: '2 == 2' }, { id: 'second', label: '二つ目を比較', detail: '5 == 7' }],
        [{ id: 'same', label: '同じ', tone: 'success' }, { id: 'different', label: '違う', tone: 'danger' }],
        [{ id: 'result', label: '組全体の結果', detail: 'false' }],
      ],
      edges: [['left', 'first'], ['right', 'first'], ['left', 'second'], ['right', 'second'], ['first', 'same'], ['second', 'different'], ['same', 'result'], ['different', 'result']],
    },
    {
      summary: 'ref の再代入で、slot がこれから読み書きする保存場所が a から b へ切り替わります。',
      rows: [
        [{ id: 'slot', label: 'slot が指す先', detail: '最初は a', tone: 'reference' }],
        [{ id: 'a', label: '保存場所 a', detail: '10', tone: 'value' }, { id: 'b', label: '保存場所 b', detail: '20', tone: 'value' }],
        [{ id: 'redirect', label: '指す先を b へ変更', detail: 'slot = ref b', code: true }],
        [{ id: 'keep', label: 'a は 10 のまま' }, { id: 'write', label: 'slot 経由で b を変更', detail: 'b が 21 になる', tone: 'success' }],
      ],
      edges: [['slot', 'a'], ['b', 'redirect'], ['redirect', 'write']],
    },
  ],
  '8.0': [
    {
      summary: 'ABCDE から BCD を切り出す場合、以前は開始位置と長さを渡し、C# 8 では開始と終了の境界を指定できます。',
      rows: [
        [{ id: 'source', label: 'text の文字の並び', detail: 'A ｜ B ｜ C ｜ D ｜ E', tone: 'value' }],
        [{ id: 'old', label: '以前の切り出し', detail: 'text.Substring(1, 3)', code: true }, { id: 'new', label: 'C# 8 の範囲', detail: 'text[1..^1]', code: true }],
        [{ id: 'length', label: '位置 1 から三文字', detail: 'B、C、D' }, { id: 'boundary', label: '位置 1 から ^1 の手前', detail: 'E の位置は含まない' }],
        [{ id: 'result', label: '得られる文字列', detail: 'BCD', tone: 'success' }],
      ],
      edges: [['source', 'old'], ['source', 'new'], ['old', 'length'], ['new', 'boundary'], ['length', 'result'], ['boundary', 'result']],
    },
    {
      summary: 'switch 式は入力を条件の枝へ分け、選ばれた一つの枝の値を結果として返します。',
      rows: [
        [{ id: 'count', label: '残りの数', detail: 'count', code: true }],
        [{ id: 'zero', label: '0 の枝' }, { id: 'other', label: 'それ以外の枝', detail: '_' }],
        [{ id: 'none', label: '「なし」', tone: 'value' }, { id: 'some', label: '「あり」', tone: 'value' }],
        [{ id: 'result', label: '選んだ文字を返す', tone: 'success' }],
      ],
      edges: [['count', 'zero'], ['count', 'other'], ['zero', 'none'], ['other', 'some'], ['none', 'result'], ['some', 'result']],
    },
  ],
  '9.0': [
    {
      summary: '別々に作った二つのレコードでも、同じ型で中身が等しければ等値比較は true になります。',
      rows: [
        [{ id: 'a', label: 'Stop を一つ作る' }, { id: 'b', label: 'Stop をもう一つ作る' }],
        [{ id: 'av', label: 'a の Name', detail: '「北口」', tone: 'value' }, { id: 'bv', label: 'b の Name', detail: '「北口」', tone: 'value' }],
        [{ id: 'compare', label: '中身を比べる', detail: 'a == b', code: true }],
        [{ id: 'result', label: '等しい', detail: 'true', tone: 'success' }],
      ],
      edges: [['a', 'av'], ['b', 'bv'], ['av', 'compare'], ['bv', 'compare'], ['compare', 'result']],
    },
    {
      summary: 'init を付けた値は作るときの設定を通せますが、作り終えた後に設定する経路はコンパイルで止まります。',
      rows: [
        [{ id: 'create', label: '作るとき' }, { id: 'later', label: '作った後' }],
        [{ id: 'set', label: 'Number を設定', detail: '12', tone: 'value' }, { id: 'reset', label: 'Number を再設定', detail: '27', tone: 'value' }],
        [{ id: 'init', label: '設定期間内', detail: '作るときだけ開く' }, { id: 'closed', label: '設定期間外', detail: '作るときが過ぎた' }],
        [{ id: 'ok', label: '12 を持って完成', tone: 'success' }, { id: 'stop', label: '再設定は止まる', tone: 'danger' }],
      ],
      edges: [['create', 'set'], ['later', 'reset'], ['set', 'init'], ['reset', 'closed'], ['init', 'ok'], ['closed', 'stop']],
    },
  ],
  '10': [
    {
      summary: '以前は各ファイルに書いていた using を、C# 10 の global using で一か所から同じプロジェクト全体へ届けられます。',
      rows: [
        [{ id: 'old', label: '以前は各ファイルで指定', detail: 'using System.Text;', code: true }, { id: 'new', label: 'C# 10 は一か所で指定', detail: 'global using System.Text;', code: true }],
        [{ id: 'local', label: '書いたファイルへ届く' }, { id: 'scope', label: '同じプロジェクトへ届く' }],
        [{ id: 'a', label: 'ファイル A' }, { id: 'b', label: 'ファイル B' }, { id: 'c', label: 'ファイル C' }],
        [{ id: 'use', label: '指定が届いた所で省略', detail: 'StringBuilder', code: true, tone: 'success' }],
      ],
      edges: [['old', 'local'], ['new', 'scope'], ['local', 'a'], ['scope', 'a'], ['scope', 'b'], ['scope', 'c'], ['a', 'use'], ['b', 'use'], ['c', 'use']],
    },
    {
      summary: 'record struct を代入すると中身がコピーされ、コピー先の座席を変更しても元の座席は変わりません。',
      rows: [
        [{ id: 'a', label: '元の座席 a', detail: '行 2、列 5', tone: 'value' }],
        [{ id: 'copy', label: 'b = a', detail: '中身をコピー', code: true }],
        [{ id: 'keep', label: 'a の中身', detail: '行 2、列 5', tone: 'value' }, { id: 'b', label: 'b の中身', detail: '行 2、列 5', tone: 'value' }],
        [{ id: 'changed', label: 'b の列だけ 7 へ', detail: 'a の列は 5 のまま', tone: 'success' }],
      ],
      edges: [['a', 'copy'], ['copy', 'keep'], ['copy', 'b'], ['b', 'changed']],
    },
  ],
  '11': [
    {
      summary: '先頭が 100 というリストパターンは最初の位置を確認し、それ以降の要素はいくつあっても受け入れます。',
      rows: [
        [{ id: 'a', label: '100 ｜ 70 ｜ 40', tone: 'value' }, { id: 'b', label: '70 ｜ 100', tone: 'value' }],
        [{ id: 'pattern', label: '先頭だけ確認', detail: '[100, ..]', code: true }],
        [{ id: 'head', label: '先頭が 100', tone: 'success' }, { id: 'wrong', label: '先頭が 70', tone: 'danger' }],
        [{ id: 'yes', label: '一致する', detail: '残りの値は問わない' }, { id: 'no', label: '一致しない' }],
      ],
      edges: [['a', 'pattern'], ['b', 'pattern'], ['pattern', 'head'], ['pattern', 'wrong'], ['head', 'yes'], ['wrong', 'no']],
    },
    {
      summary: 'required で設定必須にした値は、作る側が設定すれば完成し、設定を忘れるとコンパイルで止まります。',
      rows: [
        [{ id: 'type', label: 'Label は設定必須', detail: 'required', code: true }],
        [{ id: 'fill', label: '「北口」を設定する' }, { id: 'empty', label: '設定を忘れる' }],
        [{ id: 'complete', label: '値がある状態で完成', tone: 'success' }, { id: 'stop', label: 'コンパイルで止まる', tone: 'danger' }],
      ],
      edges: [['type', 'fill'], ['type', 'empty'], ['fill', 'complete'], ['empty', 'stop']],
    },
  ],
  '12': [
    {
      summary: 'スプレッド要素は元の並びの中から要素を一つずつ取り出し、新しい並びへ順番に取り込みます。',
      rows: [
        [{ id: 'first', label: '先に置く値', detail: '10', tone: 'value' }, { id: 'scores', label: 'scores の中身', detail: '40 ｜ 70', tone: 'value' }],
        [{ id: 'spread', label: '要素を取り込む', detail: '[10, ..scores]', code: true }],
        [{ id: 'a', label: '位置 0', detail: '10' }, { id: 'b', label: '位置 1', detail: '40' }, { id: 'c', label: '位置 2', detail: '70' }],
        [{ id: 'result', label: '新しくできた並び', detail: '10 ｜ 40 ｜ 70', tone: 'success' }],
      ],
      edges: [['first', 'spread'], ['scores', 'spread'], ['spread', 'a'], ['spread', 'b'], ['spread', 'c'], ['a', 'result'], ['b', 'result'], ['c', 'result']],
    },
    {
      summary: '普通のクラスのプライマリコンストラクターは作るときの値を受け取りますが、公開する値は別途自分で用意します。',
      rows: [
        [{ id: 'call', label: '作る側', detail: 'new Booth(12)', code: true }],
        [{ id: 'argument', label: '型名の後ろで受け取る', detail: 'number = 12', tone: 'value' }],
        [{ id: 'inside', label: 'クラス内で値を使う' }, { id: 'public', label: '外にも公開したい？' }],
        [{ id: 'own', label: '公開用の値を自分で定義', detail: 'Number を用意', tone: 'success' }],
      ],
      edges: [['call', 'argument'], ['argument', 'inside'], ['argument', 'public'], ['public', 'own']],
    },
  ],
  '13': [
    {
      summary: '個数を自由に渡した引数が、C# 13 では配列以外の List の引数にも集められます。',
      rows: [
        [{ id: 'a', label: '40', tone: 'value' }, { id: 'b', label: '70', tone: 'value' }, { id: 'c', label: '90', tone: 'value' }],
        [{ id: 'call', label: '個数を自由に渡す', detail: 'Record(40, 70, 90)', code: true }],
        [{ id: 'collect', label: 'List に集めて受け取る', detail: 'params List<int>', code: true }],
        [{ id: 'result', label: '処理側の scores', detail: '40 ｜ 70 ｜ 90', tone: 'success' }],
      ],
      edges: [['a', 'call'], ['b', 'call'], ['c', 'call'], ['call', 'collect'], ['collect', 'result']],
    },
    {
      summary: '同じ Lock を使う二つの処理では、一つが中身を変更している間、もう一つは入口で待ちます。',
      rows: [
        [{ id: 'a', label: '処理 A' }, { id: 'b', label: '処理 B' }],
        [{ id: 'gate', label: '同じ Lock の入口', detail: 'lock (gate)', code: true }],
        [{ id: 'work', label: 'A が変更中', detail: 'count を 1 増やす', tone: 'value' }, { id: 'wait', label: 'B は待つ', tone: 'reference' }],
        [{ id: 'next', label: 'A が出たら B が入る', detail: '変更する時間が重ならない', tone: 'success' }],
      ],
      edges: [['a', 'gate'], ['b', 'gate'], ['gate', 'work'], ['gate', 'wait'], ['work', 'next'], ['wait', 'next']],
    },
  ],
  '14': [
    {
      summary: '以前の if による確認と C# 14 の null 条件付き代入は、相手がある場合だけ右辺を計算して設定します。',
      rows: [
        [{ id: 'old', label: '以前は if で囲む', detail: 'if (ticket != null)', code: true }, { id: 'new', label: 'C# 14 は代入に印', detail: 'ticket?.Label = Name()', code: true }],
        [{ id: 'check', label: 'ticket はある？' }],
        [{ id: 'yes', label: 'ある', tone: 'reference' }, { id: 'no', label: 'null' }],
        [{ id: 'calculate', label: '右辺を計算する', detail: '新しい名前を用意' }, { id: 'skip', label: '右辺も飛ばす' }],
        [{ id: 'set', label: 'Label に設定', tone: 'success' }, { id: 'leave', label: 'そのまま先へ進む' }],
      ],
      edges: [['old', 'check'], ['new', 'check'], ['check', 'yes'], ['check', 'no'], ['yes', 'calculate'], ['no', 'skip'], ['calculate', 'set'], ['skip', 'leave']],
    },
    {
      summary: 'field を使う設定処理は渡された負の数を 0 に直してから、自動で用意された保存場所へ入れます。',
      rows: [
        [{ id: 'input', label: '設定する値', detail: '−3', tone: 'value' }],
        [{ id: 'set', label: 'set の中で確認', detail: 'Math.Max(0, value)', code: true }],
        [{ id: 'field', label: '自動の保存場所', detail: 'field に 0', tone: 'value' }],
        [{ id: 'read', label: 'Count を読む', detail: '0 が返る', tone: 'success' }],
      ],
      edges: [['input', 'set'], ['set', 'field'], ['field', 'read']],
    },
  ],
};
