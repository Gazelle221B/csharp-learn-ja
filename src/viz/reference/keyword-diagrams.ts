import type { ConceptDiagram } from './concept-diagram';

// Each diagram follows a concrete value, call or boundary through the keyword's effect.
export const keywordDiagrams = {
  values: [
    {
      summary: 'byte の最大値255に1を足した256は、0〜255のbyteの箱の範囲を越え、intの箱には収まる様子です。',
      rows: [
        [{ id: 'start', label: 'byte', detail: '255' }],
        [{ id: 'add', label: '＋ 1', detail: '256' }],
        [{ id: 'small', label: 'byte の範囲', detail: '0〜255 を越える', tone: 'danger' }, { id: 'large', label: 'int へ', detail: '入る ✓', tone: 'value' }],
      ],
      edges: [['start', 'add'], ['add', 'small'], ['add', 'large']],
    },
    {
      summary: 'boolの箱にはtrueとfalseの二つの状態が入り、同じ入口から進む先が変わります。',
      rows: [
        [{ id: 'gate', label: 'bool open' }],
        [{ id: 'yes', label: 'true', detail: '開いている' }, { id: 'no', label: 'false', detail: '閉まっている' }],
        [{ id: 'enter', label: '入る', tone: 'success' }, { id: 'wait', label: '待つ' }],
      ],
      edges: [['gate', 'yes'], ['gate', 'no'], ['yes', 'enter'], ['no', 'wait']],
    },
    {
      summary: '文字列「森の本」の各位置に文字が入り、charがそのうちの一文字を表す様子です。',
      rows: [
        [{ id: 'string', label: 'string', detail: '「森の本」' }],
        [{ id: 'zero', label: '0 番', detail: '森' }, { id: 'one', label: '1 番', detail: 'の' }, { id: 'two', label: '2 番', detail: '本' }],
        [{ id: 'char', label: 'char', detail: '「森」1 個分', tone: 'value' }],
      ],
      edges: [['string', 'zero'], ['string', 'one'], ['string', 'two'], ['zero', 'char']],
    },
    {
      summary: '文字列を指す変数とnullの変数を並べ、nullでは矢印の先の文字列が存在しないことを示します。',
      rows: [
        [{ id: 'named', label: 'label', detail: '文字列を指す', tone: 'reference' }, { id: 'empty', label: 'note', detail: 'null', tone: 'reference' }],
        [{ id: 'text', label: '文字列', detail: '「本棚」', tone: 'value' }, { id: 'none', label: '相手なし', detail: '×' }],
        [{ id: 'length', label: '文字数を読める', detail: '2' }, { id: 'stop', label: '先に確かめる', detail: 'null か？' }],
      ],
      edges: [['named', 'text'], ['text', 'length'], ['empty', 'none'], ['none', 'stop']],
    },
  ],
  control: [
    {
      summary: 'ifの条件を分岐点として、空席がある場合とない場合で通る処理が分かれる様子です。',
      rows: [
        [{ id: 'condition', label: 'if', detail: 'seats > 0 ?' }],
        [{ id: 'yes', label: 'はい', detail: 'Enter()' }, { id: 'no', label: 'いいえ・else', detail: 'Wait()' }],
        [{ id: 'next', label: '分岐の後へ' }],
      ],
      edges: [['condition', 'yes'], ['condition', 'no'], ['yes', 'next'], ['no', 'next']],
    },
    {
      summary: 'forの準備、条件、本体、更新の順に番号を付け、次の回では準備をせず条件へ戻ることを示します。',
      rows: [
        [{ id: 'prepare', label: '① int i = 0', detail: '最初だけ' }],
        [{ id: 'condition', label: '② i < 4 ?', detail: 'はい ↓ ／ いいえ → 終了' }],
        [{ id: 'body', label: '③ 本体', detail: 'Print(i)' }],
        [{ id: 'update', label: '④ i++', detail: '② へ戻る' }],
      ],
      edges: [['prepare', 'condition'], ['condition', 'body'], ['body', 'update']],
    },
    {
      summary: 'continueは次の回へ進み、breakは繰り返し全体の外へ出るため、飛び先が異なることを示します。',
      rows: [
        [{ id: 'loop', label: '繰り返しの途中' }],
        [{ id: 'continue', label: 'continue', detail: '今回の残りを飛ばす' }, { id: 'break', label: 'break', detail: '繰り返しを抜ける' }],
        [{ id: 'again', label: '次の回へ', detail: '↻', tone: 'accent' }, { id: 'after', label: '繰り返しの後へ', detail: '↓', tone: 'success' }],
      ],
      edges: [['loop', 'continue'], ['loop', 'break'], ['continue', 'again'], ['break', 'after']],
    },
    {
      summary: 'switchに値2を入れるとcase 2だけが選ばれ、どのcaseにも合わない値はdefaultに流れます。',
      rows: [
        [{ id: 'input', label: 'switch', detail: '入力 2' }],
        [{ id: 'one', label: 'case 1', detail: '通らない' }, { id: 'two', label: 'case 2', detail: '選ばれる ✓', tone: 'accent' }],
        [{ id: 'other', label: 'どれにも合わない入力' }],
        [{ id: 'default', label: 'default', detail: '残りを受け持つ' }],
      ],
      edges: [['input', 'two'], ['other', 'default']],
    },
    {
      summary: 'countが最初から0のとき、whileは本体を通らず、doは一度減らしてから条件を調べるので結果が異なります。',
      rows: [
        [{ id: 'while-start', label: 'while の開始', detail: 'count = 0' }, { id: 'do-start', label: 'do の開始', detail: 'count = 0' }],
        [{ id: 'while-test', label: '先に条件', detail: '0 > 0 は false' }, { id: 'do-body', label: '先に本体', detail: 'count-- → −1' }],
        [{ id: 'while-end', label: '本体を通らず終了', detail: 'count = 0' }, { id: 'do-test', label: '条件を調べて終了', detail: '−1 > 0 は false', tone: 'value' }],
      ],
      edges: [['while-start', 'while-test'], ['do-start', 'do-body'], ['while-test', 'while-end'], ['do-body', 'do-test']],
    },
    {
      summary: 'foreachは本の並びから一冊ずつ取り出し、その回のbookに入れて本体へ渡し、次の要素へ進みます。',
      rows: [
        [{ id: 'books', label: 'books', detail: '「海」・「空」' }],
        [{ id: 'first', label: '1 回目の book', detail: '「海」→ Print' }],
        [{ id: 'second', label: '2 回目の book', detail: '「空」→ Print' }],
        [{ id: 'end', label: '次の要素なし', detail: '繰り返しを終了', tone: 'success' }],
      ],
      edges: [['books', 'first'], ['first', 'second'], ['second', 'end']],
    },
  ],
  design: [
    {
      summary: '一つのclassからnewで二つの本棚を作り、それぞれのthisが自分の本棚を指すことを示します。',
      rows: [
        [{ id: 'class', label: 'class Shelf', detail: '設計図' }],
        [{ id: 'new-a', label: 'new', detail: '本棚 A を作る' }, { id: 'new-b', label: 'new', detail: '本棚 B を作る' }],
        [{ id: 'a', label: '本棚 A', detail: 'this → A', tone: 'reference' }, { id: 'b', label: '本棚 B', detail: 'this → B', tone: 'reference' }],
      ],
      edges: [['class', 'new-a'], ['class', 'new-b'], ['new-a', 'a'], ['new-b', 'b']],
    },
    {
      summary: 'privateの値はクラス内の窓口を通して外から読み、publicの窓口が境界を越える入口になることを示します。',
      rows: [
        [{ id: 'outside', label: 'クラスの外', detail: '利用する側' }],
        [{ id: 'public', label: 'public', detail: 'Count の窓口', tone: 'success' }, { id: 'blocked', label: '直接の操作', detail: '×', tone: 'danger' }],
        [{ id: 'inside', label: 'クラスの内側', detail: 'private stock = 8', tone: 'value' }],
      ],
      edges: [['outside', 'public'], ['outside', 'blocked'], ['public', 'inside']],
    },
    {
      summary: 'virtualの呼び出しでは実際に作られた型へ進み、overrideで差し替えた子の処理が選ばれることを示します。',
      rows: [
        [{ id: 'call', label: 'Fee() を呼ぶ' }],
        [{ id: 'base', label: 'virtual', detail: '親の標準 400' }, { id: 'child', label: 'override', detail: '子の料金 200' }],
        [{ id: 'actual', label: '実物が子なら', detail: '200 を返す', tone: 'success' }],
      ],
      edges: [['call', 'base'], ['call', 'child'], ['child', 'actual']],
    },
    {
      summary: 'staticの合計は型に一つだけあり、二つの本棚の個別の在庫と別の場所に属することを示します。',
      rows: [
        [{ id: 'type', label: 'Shelf 型', detail: 'static Count = 2' }],
        [{ id: 'a', label: '本棚 A', detail: 'stock = 8' }, { id: 'b', label: '本棚 B', detail: 'stock = 5' }],
        [{ id: 'shared', label: 'A から見る Count', detail: '2' }, { id: 'shared-b', label: 'B から見る Count', detail: '2' }],
      ],
      edges: [['type', 'a'], ['type', 'b'], ['a', 'shared'], ['b', 'shared-b']],
    },
    {
      summary: 'structを代入した後でコピー側の幅を変えても、元の幅は変わらないことを二本の列で示します。',
      rows: [
        [{ id: 'original', label: 'struct の元', detail: 'Width = 10', tone: 'value' }],
        [{ id: 'a', label: '元の箱', detail: '10' }, { id: 'b', label: 'コピーの箱', detail: '10' }],
        [{ id: 'a-after', label: 'そのまま', detail: '10' }, { id: 'b-after', label: 'コピーを変更', detail: '20', tone: 'accent' }],
      ],
      edges: [['original', 'a'], ['original', 'b'], ['a', 'a-after'], ['b', 'b-after']],
    },
    {
      summary: 'interfaceの印刷という約束を別々の型が満たすことで、同じ窓口から異なる印刷処理へ進めることを示します。',
      rows: [
        [{ id: 'contract', label: 'interface', detail: 'Print() ができる' }],
        [{ id: 'receipt', label: '領収書', detail: 'Print()' }, { id: 'ticket', label: '入場券', detail: 'Print()' }],
        [{ id: 'receipt-out', label: '金額を印刷' }, { id: 'ticket-out', label: '席番号を印刷' }],
      ],
      edges: [['contract', 'receipt'], ['contract', 'ticket'], ['receipt', 'receipt-out'], ['ticket', 'ticket-out']],
    },
    {
      summary: 'readonlyの整数フィールドは各インスタンスのコンストラクターで別の値にでき、作成後のメソッドから再代入することはできません。',
      rows: [
        [{ id: 'a-ctor', label: 'A の初期準備', detail: 'capacity = 12' }, { id: 'b-ctor', label: 'B の初期準備', detail: 'capacity = 18' }],
        [{ id: 'a', label: '作成した A', detail: '12', tone: 'value' }, { id: 'b', label: '作成した B', detail: '18', tone: 'value' }],
        [{ id: 'a-write', label: '後で 24 を代入', detail: 'コンパイルエラー ×', tone: 'danger' }, { id: 'b-read', label: '後で読み取る', detail: '18 を使える ✓', tone: 'success' }],
      ],
      edges: [['a-ctor', 'a'], ['b-ctor', 'b'], ['a', 'a-write'], ['b', 'b-read']],
    },
    {
      summary: 'enumで名前を付けた選択肢のうちSummerを選ぶと、対応する値1が変数に入り、Summerの場合の処理へ進みます。',
      rows: [
        [{ id: 'spring', label: 'Spring', detail: '値 0' }, { id: 'summer', label: 'Summer', detail: '値 1', tone: 'accent' }],
        [{ id: 'season', label: 'Season の変数', detail: 'Summer を選ぶ' }],
        [{ id: 'value', label: '入っている値', detail: '1', tone: 'value' }],
        [{ id: 'case', label: 'case Season.Summer', detail: '夏の案内へ' }],
      ],
      edges: [['summer', 'season'], ['season', 'value'], ['value', 'case']],
    },
  ],
  methods: [
    {
      summary: 'returnは呼び出し元へ値を届け、voidは処理が終わったことだけを返す様子を並べています。',
      rows: [
        [{ id: 'count', label: 'Count() を呼ぶ' }, { id: 'ring', label: 'Ring() を呼ぶ' }],
        [{ id: 'return', label: 'return 8', detail: '数を返す' }, { id: 'void', label: 'void', detail: '音を鳴らす' }],
        [{ id: 'value', label: '呼び出し元', detail: '8 を受け取る', tone: 'value' }, { id: 'done', label: '呼び出し元', detail: '次の処理へ' }],
      ],
      edges: [['count', 'return'], ['ring', 'void'], ['return', 'value'], ['void', 'done']],
    },
    {
      summary: 'refで呼び出し元とメソッドが同じ変数を指し、メソッド内の加算が元の数を変えることを示します。',
      rows: [
        [{ id: 'caller', label: '呼び出し元', detail: 'count' }, { id: 'method', label: 'メソッド内', detail: 'ref n' }],
        [{ id: 'place', label: '同じ置き場所', detail: '3', tone: 'reference' }],
        [{ id: 'after', label: 'n++ の後', detail: 'count も 4', tone: 'value' }],
      ],
      edges: [['caller', 'place'], ['method', 'place'], ['place', 'after']],
    },
    {
      summary: 'TryParseは成功したかどうかを戻り値で返し、読めた整数をoutの別の通り道で渡すことを示します。',
      rows: [
        [{ id: 'text', label: '入力', detail: '「18」' }],
        [{ id: 'parse', label: 'TryParse', detail: '整数として読める？' }],
        [{ id: 'result', label: '戻り値', detail: 'true', tone: 'success' }, { id: 'out', label: 'out count', detail: '18', tone: 'value' }],
      ],
      edges: [['text', 'parse'], ['parse', 'result'], ['parse', 'out']],
    },
    {
      summary: '同じ文字列の判定でisは真偽を返し、asは文字列として使う相手を返す違いを示します。',
      rows: [
        [{ id: 'item', label: 'object item', detail: '「棚」を指す' }],
        [{ id: 'is', label: 'is string', detail: '型が合う？' }, { id: 'as', label: 'as string', detail: '文字列として扱う' }],
        [{ id: 'bool', label: '判定の結果', detail: 'true' }, { id: 'text', label: '使える相手', detail: '「棚」', tone: 'reference' }],
      ],
      edges: [['item', 'is'], ['item', 'as'], ['is', 'bool'], ['as', 'text']],
    },
    {
      summary: 'paramsは呼び出し側が並べた三つの引数を一つの配列として受け取り、その要素を処理へ渡します。',
      rows: [
        [{ id: 'one', label: '2' }, { id: 'two', label: '5' }, { id: 'three', label: '8' }],
        [{ id: 'params', label: 'params int[]', detail: 'まとめて受け取る' }],
        [{ id: 'zero', label: '[0]', detail: '2' }, { id: 'first', label: '[1]', detail: '5' }, { id: 'second', label: '[2]', detail: '8' }],
        [{ id: 'sum', label: '合計', detail: '15' }],
      ],
      edges: [['one', 'params'], ['two', 'params'], ['three', 'params'], ['params', 'zero'], ['params', 'first'], ['params', 'second'], ['zero', 'sum'], ['first', 'sum'], ['second', 'sum']],
    },
    {
      summary: 'delegate型の変数feeに入れる処理を替えると、同じ引数10で呼んでも、選ばれた処理に応じて戻り値が変わります。',
      rows: [
        [{ id: 'before', label: 'fee へ登録', detail: '子ども料金の処理' }, { id: 'after', label: 'fee を入れ替え', detail: '一律料金の処理' }],
        [{ id: 'call-before', label: 'fee(10)', detail: '年齢 10 を渡す' }, { id: 'call-after', label: 'fee(10)', detail: '年齢 10 を渡す' }],
        [{ id: 'child', label: '子ども料金', detail: '0 を返す', tone: 'value' }, { id: 'flat', label: '一律料金', detail: '400 を返す', tone: 'value' }],
      ],
      edges: [['before', 'call-before'], ['after', 'call-after'], ['call-before', 'child'], ['call-after', 'flat']],
    },
    {
      summary: 'intからPriceへのimplicit変換とPriceからintへのexplicit変換を定義した場合、戻す方向では型名を明記する必要があります。',
      rows: [
        [{ id: 'integer', label: 'int の値', detail: '18' }],
        [{ id: 'price', label: 'implicit → Price', detail: 'Yen = 18' }],
        [{ id: 'automatic', label: 'そのまま int へ', detail: '変換できない ×', tone: 'danger' }, { id: 'cast', label: '(int) を明記', detail: 'explicit を使う' }],
        [{ id: 'result', label: 'int の結果', detail: '18', tone: 'value' }],
      ],
      edges: [['integer', 'price'], ['price', 'automatic'], ['price', 'cast'], ['cast', 'result']],
    },
  ],
  cleanup: [
    {
      summary: 'tryの成功時とthrowによる失敗時で別れた経路が、最後にfinallyの後片付けへ集まります。',
      rows: [
        [{ id: 'try', label: 'try', detail: '読み取り' }],
        [{ id: 'ok', label: '成功' }, { id: 'throw', label: 'throw', detail: '失敗を知らせる', tone: 'danger' }],
        [{ id: 'next', label: '処理を続ける' }, { id: 'catch', label: 'catch', detail: '失敗を受け取る' }],
        [{ id: 'finally', label: 'finally', detail: '後片付け', tone: 'success' }],
      ],
      edges: [['try', 'ok'], ['try', 'throw'], ['ok', 'next'], ['throw', 'catch'], ['next', 'finally'], ['catch', 'finally']],
    },
    {
      summary: 'usingで開いた読み取りの道具が、使う範囲を抜けると自動的にDisposeへ進むことを示します。',
      rows: [
        [{ id: 'open', label: 'using', detail: '道具を用意' }],
        [{ id: 'read', label: '使う範囲', detail: '読む → 調べる' }],
        [{ id: 'leave', label: '範囲を抜ける' }],
        [{ id: 'dispose', label: 'Dispose()', detail: '自動で片付ける', tone: 'success' }],
      ],
      edges: [['open', 'read'], ['read', 'leave'], ['leave', 'dispose']],
    },
    {
      summary: 'intの最大値に1を足す同じ計算が、checkedでは例外となりuncheckedでは最小値になる違いを示します。',
      rows: [
        [{ id: 'max', label: 'int.MaxValue', detail: '2,147,483,647' }],
        [{ id: 'checked', label: 'checked', detail: '＋ 1' }, { id: 'unchecked', label: 'unchecked', detail: '＋ 1' }],
        [{ id: 'error', label: '例外', detail: '範囲を超えた', tone: 'danger' }, { id: 'wrap', label: 'int.MinValue', detail: '−2,147,483,648', tone: 'value' }],
      ],
      edges: [['max', 'checked'], ['max', 'unchecked'], ['checked', 'error'], ['unchecked', 'wrap']],
    },
  ],
  memory: [
    {
      summary: '同じ鍵を使う二つの係のうち一つだけがlockの内側に入り、交代後に次の係が入ることを示します。',
      rows: [
        [{ id: 'a', label: '係 A', detail: '鍵を取る' }, { id: 'b', label: '係 B', detail: '同じ鍵を待つ' }],
        [{ id: 'inside', label: 'lock の内側', detail: 'A が count++' }, { id: 'wait', label: '外で待機', detail: 'B はまだ入れない' }],
        [{ id: 'release', label: 'A が鍵を返す' }],
        [{ id: 'next', label: 'B が鍵を取る', detail: '次に count++' }],
      ],
      edges: [['a', 'inside'], ['b', 'wait'], ['inside', 'release'], ['release', 'next']],
    },
    {
      summary: 'fixedの範囲でだけ対象の移動を止め、ポインターが同じ位置を指し続けられることを概念図で示します。',
      rows: [
        [{ id: 'pointer', label: 'ポインター p', detail: '位置を指す', tone: 'reference' }],
        [{ id: 'fixed', label: 'fixed の範囲', detail: '対象を固定 ⊣' }],
        [{ id: 'data', label: '対象の値', detail: '位置を保つ', tone: 'value' }],
        [{ id: 'end', label: '範囲の終了', detail: '固定を解除' }],
      ],
      edges: [['pointer', 'fixed'], ['fixed', 'data'], ['data', 'end']],
    },
    {
      summary: 'externの宣言には本体がなく、呼び出しがプログラムの境界を越えて外部の本体へ届くことを示します。',
      rows: [
        [{ id: 'caller', label: 'C# 側', detail: 'Read() を呼ぶ' }],
        [{ id: 'declaration', label: 'extern Read', detail: '呼び方の宣言' }],
        [{ id: 'native', label: '外部の本体', detail: '読み取る処理' }],
        [{ id: 'result', label: 'C# 側へ戻る', detail: '読み取った値' }],
      ],
      edges: [['caller', 'declaration'], ['declaration', 'native'], ['native', 'result']],
    },
  ],
  names: [
    {
      summary: 'varは初期値18からintを決め、その後も同じ型を保つことを箱の前後で示します。',
      rows: [
        [{ id: 'value', label: '右辺の値', detail: '18 は int' }],
        [{ id: 'var', label: 'var count = 18', detail: '型を決定' }],
        [{ id: 'box', label: 'count の箱', detail: 'int のまま', tone: 'value' }],
        [{ id: 'ok', label: '20 を入れる', detail: '✓' }, { id: 'ng', label: '「棚」を入れる', detail: '×', tone: 'danger' }],
      ],
      edges: [['value', 'var'], ['var', 'box'], ['box', 'ok'], ['box', 'ng']],
    },
    {
      summary: 'withで席番号だけ変えたコピーを作ると、元のrecordはA1のままで新しいrecordだけB4になる様子です。',
      rows: [
        [{ id: 'original', label: '元の ticket', detail: 'Seat = A1' }],
        [{ id: 'keep', label: '元を保つ', detail: 'A1' }, { id: 'with', label: 'with', detail: 'Seat = B4' }],
        [{ id: 'old', label: 'ticket', detail: 'A1' }, { id: 'next', label: 'next', detail: 'B4', tone: 'value' }],
      ],
      edges: [['original', 'keep'], ['original', 'with'], ['keep', 'old'], ['with', 'next']],
    },
    {
      summary: 'partialの二つのファイルから一つの型ができる一方、fileの型は宣言したファイルの外から見えません。',
      rows: [
        [{ id: 'a', label: 'Shelf.A.cs', detail: 'partial Shelf' }, { id: 'b', label: 'Shelf.B.cs', detail: 'partial Shelf' }],
        [{ id: 'type', label: '一つの Shelf 型', detail: '両方を合わせる' }],
        [{ id: 'file', label: 'file Helper', detail: 'A.cs だけの型' }],
        [{ id: 'visible', label: 'A.cs から', detail: '見える ✓' }, { id: 'hidden', label: 'B.cs から', detail: '見えない ×' }],
      ],
      edges: [['a', 'type'], ['b', 'type'], ['file', 'visible'], ['file', 'hidden']],
    },
    {
      summary: 'nameofは変数countの中身18を取り出す道と分かれ、名前そのものの文字列countを得ることを示します。',
      rows: [
        [{ id: 'variable', label: '変数 count', detail: '中身は 18' }],
        [{ id: 'read', label: 'count', detail: '値を読む' }, { id: 'nameof', label: 'nameof(count)', detail: '名前を読む' }],
        [{ id: 'number', label: '整数', detail: '18', tone: 'value' }, { id: 'name', label: '文字列', detail: '「count」' }],
      ],
      edges: [['variable', 'read'], ['variable', 'nameof'], ['read', 'number'], ['nameof', 'name']],
    },
    {
      summary: 'dynamicの相手への呼び出しは実行時に調べられ、文字列にあるToUpperは動き、存在しないFlyはその時点で失敗します。',
      rows: [
        [{ id: 'item', label: 'dynamic item', detail: '文字列「book」' }],
        [{ id: 'upper', label: 'ToUpper()', detail: '呼び出す' }, { id: 'fly', label: 'Fly()', detail: '呼び出す' }],
        [{ id: 'found', label: '実行時に見つかる', detail: '文字列の処理 ✓' }, { id: 'missing', label: '実行時に見つからない', detail: '呼び出し失敗 ×', tone: 'danger' }],
        [{ id: 'result', label: '処理の結果', detail: '「BOOK」', tone: 'value' }],
      ],
      edges: [['item', 'upper'], ['item', 'fly'], ['upper', 'found'], ['fly', 'missing'], ['found', 'result']],
    },
  ],
  properties: [
    {
      summary: 'setへ渡したvalueがfieldに保存され、getで同じ保存場所から値を取り出す往復を示します。',
      rows: [
        [{ id: 'write', label: 'Name =「森」', detail: '書き込み' }],
        [{ id: 'set', label: 'set', detail: 'value =「森」' }],
        [{ id: 'field', label: 'field', detail: '「森」を保存', tone: 'value' }],
        [{ id: 'get', label: 'get', detail: 'Name →「森」' }],
      ],
      edges: [['write', 'set'], ['set', 'field'], ['field', 'get']],
    },
    {
      summary: 'requiredが作成時の設定を求め、initが設定できる時期を作成時に限定する別々の役割を示します。',
      rows: [
        [{ id: 'create', label: '新しく作る', detail: 'required Name' }],
        [{ id: 'yes', label: '名前を設定', detail: '作れる ✓' }, { id: 'no', label: '設定を忘れる', detail: 'エラー ×', tone: 'danger' }],
        [{ id: 'init', label: 'init', detail: '作成時の設定を終了' }],
        [{ id: 'after', label: '作成後の変更', detail: 'できない ×' }],
      ],
      edges: [['create', 'yes'], ['create', 'no'], ['yes', 'init'], ['init', 'after']],
    },
    {
      summary: 'addで登録した受信者に通知が届き、removeで解除した受信者には次の通知が届かなくなります。',
      rows: [
        [{ id: 'add', label: 'add', detail: 'A と B を登録' }],
        [{ id: 'sender', label: '通知を出す側' }],
        [{ id: 'a', label: '受信者 A', detail: '通知が届く ✓' }, { id: 'b', label: 'remove B', detail: '登録を外す' }],
        [{ id: 'a-next', label: '次も A へ', detail: '✓' }, { id: 'b-next', label: '次は B へ届かない', detail: '×' }],
      ],
      edges: [['add', 'sender'], ['sender', 'a'], ['sender', 'b'], ['a', 'a-next'], ['b', 'b-next']],
    },
  ],
  async: [
    {
      summary: 'andは二つの条件の重なる範囲を選び、12以上18未満のうち15が通る様子を示します。',
      rows: [
        [{ id: 'age', label: 'age = 15' }],
        [{ id: 'lower', label: '>= 12', detail: '通る ✓' }, { id: 'upper', label: '< 18', detail: '通る ✓' }],
        [{ id: 'and', label: 'and', detail: '両方とも通る？' }],
        [{ id: 'match', label: '12 ≦ age < 18', detail: '当てはまる ✓', tone: 'success' }],
      ],
      edges: [['age', 'lower'], ['age', 'upper'], ['lower', 'and'], ['upper', 'and'], ['and', 'match']],
    },
    {
      summary: 'asyncの処理はawaitで完了を待つ間に呼び出し元へ戻り、完了後に続きが再開されます。',
      rows: [
        [{ id: 'start', label: 'async の処理', detail: '読み取りを開始' }],
        [{ id: 'await', label: 'await', detail: '未完了なら待ち合わせ' }, { id: 'caller', label: '呼び出し元', detail: '進められる仕事へ' }],
        [{ id: 'done', label: '読み取り完了' }],
        [{ id: 'resume', label: 'await の続き', detail: '結果を使う' }],
      ],
      edges: [['start', 'await'], ['start', 'caller'], ['await', 'done'], ['done', 'resume']],
    },
    {
      summary: 'yield returnで一つの値を返すたびに止まり、次の値を求められると止まった続きから進むことを示します。',
      rows: [
        [{ id: 'first', label: '1 回目の要求' }],
        [{ id: 'yield', label: 'yield return 18', detail: '18 を渡して一旦停止' }],
        [{ id: 'next', label: '2 回目の要求' }],
        [{ id: 'resume', label: '続きから進む', detail: '次の値を用意' }],
      ],
      edges: [['first', 'yield'], ['yield', 'next'], ['next', 'resume']],
    },
  ],
  query: [
    {
      summary: 'fromで取り出した値からwhereで正の値だけを残し、selectで2倍にする際の実際のデータの変化です。',
      rows: [
        [{ id: 'source', label: 'from', detail: '−1 ・ 2 ・ 3' }],
        [{ id: 'where', label: 'where n > 0', detail: '2 ・ 3' }],
        [{ id: 'select', label: 'select n * 2', detail: '4 ・ 6', tone: 'value' }],
      ],
      edges: [['source', 'where'], ['where', 'select']],
    },
    {
      summary: '同じ3、1、2の並びがorderbyのascendingで1、2、3に、descendingで3、2、1に並び替わります。',
      rows: [
        [{ id: 'source', label: '元の順番', detail: '3 ・ 1 ・ 2' }],
        [{ id: 'asc', label: 'ascending', detail: '小さい順 ↑' }, { id: 'desc', label: 'descending', detail: '大きい順 ↓' }],
        [{ id: 'asc-result', label: '並べた結果', detail: '1 ・ 2 ・ 3' }, { id: 'desc-result', label: '並べた結果', detail: '3 ・ 2 ・ 1' }],
      ],
      edges: [['source', 'asc'], ['source', 'desc'], ['asc', 'asc-result'], ['desc', 'desc-result']],
    },
    {
      summary: 'groupとbyで偶数と奇数の二つに分け、intoで各グループを続けて数えると2件と2件になります。',
      rows: [
        [{ id: 'source', label: '元の値', detail: '1 ・ 2 ・ 3 ・ 4' }],
        [{ id: 'group', label: 'group n by n % 2', detail: '2 で割った余り' }],
        [{ id: 'odd', label: '余り 1', detail: '1 ・ 3' }, { id: 'even', label: '余り 0', detail: '2 ・ 4' }],
        [{ id: 'odd-count', label: 'into g → 件数', detail: '2' }, { id: 'even-count', label: 'into g → 件数', detail: '2' }],
      ],
      edges: [['source', 'group'], ['group', 'odd'], ['group', 'even'], ['odd', 'odd-count'], ['even', 'even-count']],
    },
    {
      summary: 'joinは本の番号が同じ貸出記録と書名を結び、番号の一致で一組にすることを示します。',
      rows: [
        [{ id: 'loan', label: '貸出記録 a', detail: 'BookId = 7' }, { id: 'book', label: '本 b', detail: 'Id = 7 ／ 森の本' }],
        [{ id: 'equals', label: 'on … equals …', detail: '7 = 7 ✓' }],
        [{ id: 'joined', label: 'join の結果', detail: '貸出記録 ＋ 森の本' }],
      ],
      edges: [['loan', 'equals'], ['book', 'equals'], ['equals', 'joined']],
    },
    {
      summary: 'letで各要素の計算結果twiceを覚えると、whereで選んだ後も、元のnとtwiceの組をselectで使えます。',
      rows: [
        [{ id: 'two', label: 'n = 2' }, { id: 'three', label: 'n = 3' }],
        [{ id: 'four', label: 'let twice = n * 2', detail: 'n = 2 ／ twice = 4' }, { id: 'six', label: 'let twice = n * 2', detail: 'n = 3 ／ twice = 6' }],
        [{ id: 'drop', label: 'where twice > 4', detail: '除外 ×' }, { id: 'keep', label: 'where twice > 4', detail: '残る ✓', tone: 'success' }],
        [{ id: 'result', label: 'select の結果', detail: 'n = 3 ／ twice = 6', tone: 'value' }],
      ],
      edges: [['two', 'four'], ['three', 'six'], ['four', 'drop'], ['six', 'keep'], ['keep', 'result']],
    },
  ],
  constraints: [
    {
      summary: 'notnullという型の条件にintとstring?を入れて比べると、nullを許すstring?の指定は警告になります。',
      rows: [
        [{ id: 'int', label: 'int' }, { id: 'nullable', label: 'string?' }],
        [{ id: 'condition', label: 'where T : notnull', detail: 'null を許す型？' }],
        [{ id: 'accepted', label: 'int を使う', detail: '条件に合う ✓' }, { id: 'warning', label: 'string? を使う', detail: '警告 △', tone: 'danger' }],
      ],
      edges: [['int', 'condition'], ['nullable', 'condition'], ['condition', 'accepted'], ['condition', 'warning']],
    },
    {
      summary: 'scopedで渡した参照はメソッド内で読めますが、その外へ返して持ち出す通り道は閉じています。',
      rows: [
        [{ id: 'caller', label: '呼び出し元の値', detail: 'Size', tone: 'value' }],
        [{ id: 'scoped', label: 'scoped in size', detail: '使える範囲の入口' }],
        [{ id: 'read', label: 'メソッド内で読む', detail: '✓' }, { id: 'escape', label: '参照を外へ返す', detail: '×', tone: 'danger' }],
      ],
      edges: [['caller', 'scoped'], ['scoped', 'read'], ['scoped', 'escape']],
    },
  ],
} satisfies Record<string, ConceptDiagram[]>;
