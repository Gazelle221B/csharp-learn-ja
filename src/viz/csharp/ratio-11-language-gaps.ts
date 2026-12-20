import type { ConceptDiagram } from '../reference/concept-diagram';

export const varianceDiagrams = {
  listStops: {
    summary: '犬のリストを動物のリストとして扱えると、猫を足せてしまいます。元の犬のリストに猫が混ざるので、コンパイラが代入を止めます。',
    rows: [
      [{ id: 'dogs', label: '犬だけのリスト', detail: 'ポチ ／ ハナ', tone: 'reference' }],
      [{ id: 'assign', label: 'もし代入できたら', detail: '動物のリストに見える' }],
      [{ id: 'add', label: '猫のタマを足す', detail: '猫も動物なので通る' }],
      [{ id: 'mixed', label: '元の犬のリスト', detail: 'ポチ ／ ハナ ／ 猫のタマ', tone: 'danger' }],
      [{ id: 'stop', label: 'だから代入で止める', detail: 'エラー CS0029', tone: 'success' }],
    ],
    edges: [['dogs', 'assign'], ['assign', 'add'], ['add', 'mixed'], ['mixed', 'stop']],
  },
  outBox: {
    summary: 'Read で出てくるのは犬だけです。犬は動物の一種なので、動物が出てくる箱として使っても約束は守られます。',
    rows: [
      [{ id: 'box', label: '犬の箱', detail: 'IReadBox<Dog>', code: true, tone: 'reference' }],
      [{ id: 'read', label: 'できるのは取り出すだけ', detail: 'T Read()', code: true }],
      [{ id: 'dog', label: '出てくるもの', detail: '犬のクロ', tone: 'value' }],
      [{ id: 'is', label: '犬は動物の一種', detail: '動物の変数に入る' }],
      [{ id: 'animal', label: '動物の箱として使える', detail: 'IReadBox<Animal>', code: true, tone: 'success' }],
    ],
    edges: [['box', 'read'], ['read', 'dog'], ['dog', 'is'], ['is', 'animal']],
  },
  readOnlyList: {
    summary: '同じ犬のリストでも、足せる List<Animal> には入らず、読むだけの IReadOnlyList<Animal> には入ります。',
    rows: [
      [{ id: 'dogs', label: '犬のリスト', detail: 'List<Dog>', code: true, tone: 'reference' }],
      [{ id: 'list', label: '入れたい変数', detail: 'List<Animal>', code: true }, { id: 'read', label: '入れたい変数', detail: 'IReadOnlyList<Animal>', code: true }],
      [{ id: 'canAdd', label: 'Add がある', detail: '猫も足せてしまう' }, { id: 'noAdd', label: 'Add がない', detail: '読むだけ' }],
      [{ id: 'mixed', label: '起きること', detail: '犬の中に猫が混ざる' }, { id: 'safe', label: '起きること', detail: '犬を動物として読む' }],
      [{ id: 'ng', label: '代入できない', tone: 'danger' }, { id: 'ok', label: '代入できる', tone: 'success' }],
    ],
    edges: [['dogs', 'list'], ['dogs', 'read'], ['list', 'canAdd'], ['read', 'noAdd'], ['canAdd', 'mixed'], ['noAdd', 'safe'], ['mixed', 'ng'], ['safe', 'ok']],
  },
  inPrinter: {
    summary: 'どんな動物でも受け取れる係は、犬だけを渡されても困りません。だから、動物の係を犬の係として使えます。',
    rows: [
      [{ id: 'animal', label: '動物の名札を書く係', detail: 'IPrinter<Animal>', code: true, tone: 'reference' }],
      [{ id: 'assign', label: '犬の係として置く', detail: 'IPrinter<Dog>', code: true }],
      [{ id: 'give', label: '渡されるのは犬だけ', detail: '犬のシロ', tone: 'value' }],
      [{ id: 'take', label: '係は動物として受け取る', detail: 'Name を読む' }],
      [{ id: 'print', label: '表示', detail: '名札: シロ', tone: 'success' }],
    ],
    edges: [['animal', 'assign'], ['assign', 'give'], ['give', 'take'], ['take', 'print']],
  },
  directions: {
    summary: 'out を付けた箱は、犬から動物へ同じ向きに代入できます。in を付けた係は、動物から犬へ逆の向きに代入できます。',
    rows: [
      [{ id: 'base', label: 'もとの関係', detail: '犬 → 動物' }],
      [{ id: 'out', label: 'out T', detail: '取り出すだけ' }, { id: 'in', label: 'in T', detail: '受け取るだけ' }],
      [{ id: 'outFrom', label: '右辺', detail: '犬の箱', tone: 'reference' }, { id: 'inFrom', label: '右辺', detail: '動物の係', tone: 'reference' }],
      [{ id: 'outTo', label: '左辺の変数', detail: '動物の箱' }, { id: 'inTo', label: '左辺の変数', detail: '犬の係' }],
      [{ id: 'co', label: '同じ向き', detail: '共変性', tone: 'success' }, { id: 'contra', label: '逆の向き', detail: '反変性', tone: 'success' }],
    ],
    edges: [['base', 'out'], ['base', 'in'], ['out', 'outFrom'], ['in', 'inFrom'], ['outFrom', 'outTo'], ['inFrom', 'inTo'], ['outTo', 'co'], ['inTo', 'contra']],
  },
  brokenPromise: {
    summary: '例のメソッドでは、out を付けた T を戻り値の型に使えます。引数の型にそのまま使うと、約束に反するのでエラーになります。',
    rows: [
      [{ id: 'type', label: '取り出すだけの約束', detail: 'IReadBox<out T>', code: true }],
      [{ id: 'read', label: '戻り値の型に使う', detail: 'T Read()', code: true }, { id: 'put', label: '引数の型に使う', detail: 'void Put(T item)', code: true }],
      [{ id: 'leave', label: 'T の向き', detail: '出ていく' }, { id: 'enter', label: 'T の向き', detail: '入ってくる' }],
      [{ id: 'ok', label: '約束どおり', tone: 'success' }, { id: 'ng', label: 'エラー CS1961', tone: 'danger' }],
    ],
    edges: [['type', 'read'], ['type', 'put'], ['read', 'leave'], ['put', 'enter'], ['leave', 'ok'], ['enter', 'ng']],
  },
} satisfies Record<string, ConceptDiagram>;

export const defensiveCopyDiagrams = {
  hiddenCopy: {
    summary: 'AddStep には readonly の印がないので、C# は c の写しを作って、その上で動かします。101 になるのは写しだけです。',
    rows: [
      [{ id: 'counter', label: '呼び出し元の counter', detail: 'Steps = 100', tone: 'value' }],
      [{ id: 'borrow', label: 'in で借りた c', detail: '見るだけの約束' }],
      [{ id: 'call', label: 'c.AddStep() を呼ぶ', detail: 'readonly の印がない' }],
      [{ id: 'copy', label: '隠れたコピー', detail: 'Steps = 100 → 101', tone: 'danger' }, { id: 'keep', label: '元の counter', detail: 'Steps = 100' }],
      [{ id: 'answer', label: '戻り値', detail: '101' }, { id: 'after', label: '戻った後', detail: '100 のまま', tone: 'success' }],
    ],
    edges: [['counter', 'borrow'], ['borrow', 'call'], ['call', 'copy'], ['call', 'keep'], ['copy', 'answer'], ['keep', 'after']],
  },
  eachCall: {
    summary: 'AddStep を呼ぶたびに、100 の写しが新しく作られます。前の写しは捨てられるので、2 回目の答えも 101 です。',
    rows: [
      [{ id: 'c', label: '元の値', detail: 'Steps = 100', tone: 'value' }],
      [{ id: 'one', label: '1 回目の写し', detail: '100' }, { id: 'two', label: '2 回目の写し', detail: '100' }],
      [{ id: 'oneAdd', label: '写しに 1 を足す', detail: '101' }, { id: 'twoAdd', label: '写しに 1 を足す', detail: '101' }],
      [{ id: 'oneOut', label: '1 回目の答え', detail: '101 歩' }, { id: 'twoOut', label: '2 回目の答え', detail: '101 歩' }],
      [{ id: 'drop', label: '使い終わった写し', detail: 'どちらも捨てる' }],
      [{ id: 'same', label: '元の値', detail: 'Steps = 100', tone: 'success' }],
    ],
    edges: [['c', 'one'], ['c', 'two'], ['one', 'oneAdd'], ['two', 'twoAdd'], ['oneAdd', 'oneOut'], ['twoAdd', 'twoOut'], ['oneOut', 'drop'], ['twoOut', 'drop'], ['drop', 'same']],
  },
  directCall: {
    summary: 'in を通さずに counter.AddStep() を呼ぶと、写しは作られず、counter 自身の Steps が 100 から 101 になります。',
    rows: [
      [{ id: 'before', label: '自分の変数 counter', detail: 'Steps = 100', tone: 'value' }],
      [{ id: 'call', label: 'counter.AddStep()', detail: '変えてもよい変数' }],
      [{ id: 'change', label: 'counter そのもの', detail: '100 → 101' }],
      [{ id: 'read', label: '直接呼んだ後', detail: '101 歩', tone: 'success' }],
    ],
    edges: [['before', 'call'], ['call', 'change'], ['change', 'read']],
  },
  readonlyCheck: {
    summary: 'StepCounter を in で受け取った場合です。印のある Describe は元の値で動き、印のない AddStep は隠れたコピーで動きます。',
    rows: [
      [{ id: 'call', label: 'StepCounter のメソッドを呼ぶ', detail: 'c は in で受け取った' }],
      [{ id: 'check', label: 'readonly の印はある？' }],
      [{ id: 'yes', label: 'ある', detail: 'Describe' }, { id: 'no', label: 'ない', detail: 'AddStep' }],
      [{ id: 'direct', label: '元の値を使う', detail: 'コピーなし' }, { id: 'copy', label: '写しを作る', detail: 'コピーあり' }],
      [{ id: 'fast', label: '100 歩と読める', tone: 'success' }, { id: 'lost', label: '足した分は消える', tone: 'danger' }],
    ],
    edges: [['call', 'check'], ['check', 'yes'], ['check', 'no'], ['yes', 'direct'], ['no', 'copy'], ['direct', 'fast'], ['copy', 'lost']],
  },
  fixChoice: {
    summary: '中身を変えるメソッドがある型では、変えないものにだけ readonly を付けます。どれも変えない型なら、型ごと readonly struct にします。',
    rows: [
      [{ id: 'ask', label: '中身を変えるメソッドは？' }],
      [{ id: 'yes', label: 'ある', detail: '歩数計の AddStep' }, { id: 'no', label: '1 つもない', detail: '温度や座標' }],
      [{ id: 'member', label: '変えないものに付ける', detail: 'readonly string Describe()', code: true }, { id: 'type', label: '型ごと付ける', detail: 'readonly struct', code: true }],
      [{ id: 'some', label: '印を付けたメソッド', detail: 'コピーなし', tone: 'success' }, { id: 'all', label: 'すべてのメソッド', detail: 'コピーなし', tone: 'success' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'member'], ['no', 'type'], ['member', 'some'], ['type', 'all']],
  },
  readonlyField: {
    summary: 'StepCounter を readonly のフィールドに入れた場合です。印のない AddStep は写しの上で動き、フィールドの値は変わりません。',
    rows: [
      [{ id: 'field', label: 'readonly のフィールド', detail: 'StepCounter\nSteps = 100', tone: 'value' }],
      [{ id: 'call', label: 'AddStep() を呼ぶ', detail: 'readonly の印がない' }],
      [{ id: 'copy', label: '隠れたコピー', detail: '100 → 101' }],
      [{ id: 'keep', label: 'フィールドの値', detail: '100 のまま', tone: 'success' }],
    ],
    edges: [['field', 'call'], ['call', 'copy'], ['copy', 'keep']],
  },
  structOrClass: {
    summary: '小さくて、作った後に変えないまとまりなら readonly struct が向いています。大きいものや、共有して変えたいものは class にします。',
    rows: [
      [{ id: 'data', label: 'まとめたいデータ' }],
      [{ id: 'small', label: '小さくて変えない', detail: '座標 ／ 温度 ／ 色' }, { id: 'shared', label: '大きい・共有して変える', detail: '名簿 ／ ゲームの盤面' }],
      [{ id: 'copy', label: '値渡しするとき', detail: '中身を写す' }, { id: 'ref', label: '値渡しするとき', detail: '同じ 1 つを指す' }],
      [{ id: 'struct', label: '選ぶ型', detail: 'readonly struct', code: true, tone: 'value' }, { id: 'class', label: '選ぶ型', detail: 'class', code: true, tone: 'reference' }],
    ],
    edges: [['data', 'small'], ['data', 'shared'], ['small', 'copy'], ['shared', 'ref'], ['copy', 'struct'], ['ref', 'class']],
  },
} satisfies Record<string, ConceptDiagram>;

export const nullFlowDiagrams = {
  withoutMark: {
    summary: '印がないと、true が返ったことと place に値があることのつながりが伝わりません。見つかった後でも警告が出ます。',
    rows: [
      [{ id: 'call', label: 'TryFindPlace を呼ぶ', detail: 'true が返った' }],
      [{ id: 'sign', label: '宣言から分かること', detail: 'out string? place', code: true }],
      [{ id: 'unknown', label: 'コンパイラの判断', detail: 'true でも null かも' }],
      [{ id: 'use', label: 'place[0] を読む', detail: '警告 CS8602', tone: 'danger' }],
    ],
    edges: [['call', 'sign'], ['sign', 'unknown'], ['unknown', 'use']],
  },
  withMark: {
    summary: '[NotNullWhen(true)] があると、true の側では null でないと分かります。false の側では、null かもしれないままです。',
    rows: [
      [{ id: 'mark', label: '宣言に付けた印', detail: '[NotNullWhen(true)]', code: true }],
      [{ id: 'yes', label: '戻り値が true', detail: 'if の中' }, { id: 'no', label: '戻り値が false', detail: 'else の中' }],
      [{ id: 'value', label: 'place の見方', detail: 'null ではない' }, { id: 'maybe', label: 'place の見方', detail: 'null かもしれない' }],
      [{ id: 'use', label: 'place[0] を読む', detail: '警告なし', tone: 'success' }, { id: 'warn', label: 'place[0] を読む', detail: '警告が出る', tone: 'danger' }],
    ],
    edges: [['mark', 'yes'], ['mark', 'no'], ['yes', 'value'], ['no', 'maybe'], ['value', 'use'], ['maybe', 'warn']],
  },
  bookSearch: {
    summary: '星の地図は C-03 と true が返り、棚の名前を表示します。料理の本は null と false が返り、見つからないと表示します。',
    rows: [
      [{ id: 'star', label: '探す本', detail: '星の地図' }, { id: 'cook', label: '探す本', detail: '料理の本' }],
      [{ id: 'starPlace', label: 'place に入る値', detail: '"C-03"', tone: 'value' }, { id: 'cookPlace', label: 'place に入る値', detail: 'null' }],
      [{ id: 'starResult', label: '戻り値', detail: 'true' }, { id: 'cookResult', label: '戻り値', detail: 'false' }],
      [{ id: 'starOut', label: '表示', detail: 'C の棚 (C-03)', tone: 'success' }, { id: 'cookOut', label: '表示', detail: '見つかりません', tone: 'success' }],
    ],
    edges: [['star', 'starPlace'], ['cook', 'cookPlace'], ['starPlace', 'starResult'], ['cookPlace', 'cookResult'], ['starResult', 'starOut'], ['cookResult', 'cookOut']],
  },
  brokenPromise: {
    summary: '印は約束なので、null を入れたまま true を返すと作る側に警告が出ます。放っておくと、呼ぶ側が警告なしで例外に出会います。',
    rows: [
      [{ id: 'wrong', label: '作り方の間違い', detail: 'null のまま true を返す', tone: 'danger' }],
      [{ id: 'maker', label: '作る側', detail: '警告 CS8762 が出る' }, { id: 'user', label: '呼ぶ側', detail: '約束を信じる' }],
      [{ id: 'fix', label: 'ここで直す', detail: 'null なら false を返す', tone: 'success' }, { id: 'crash', label: '直さないと', detail: '警告なしで例外になる', tone: 'danger' }],
    ],
    edges: [['wrong', 'maker'], ['wrong', 'user'], ['maker', 'fix'], ['user', 'crash']],
  },
  settings: {
    summary: 'プロジェクトの設定が全ファイルの既定です。#nullable disable warnings を書くと、その行から下だけ null の警告を止めます。',
    rows: [
      [{ id: 'project', label: 'プロジェクト全体の既定', detail: '<Nullable>enable</Nullable>', code: true }],
      [{ id: 'normal', label: '何も書かないファイル' }, { id: 'old', label: '古いファイルの先頭', detail: '#nullable disable warnings', code: true }],
      [{ id: 'on', label: 'null の警告', detail: '出る', tone: 'success' }, { id: 'off', label: 'null の警告', detail: '出ない' }],
      [{ id: 'keep', label: 'そのまま使う' }, { id: 'again', label: '直した所から下', detail: '#nullable enable warnings', code: true }],
    ],
    edges: [['project', 'normal'], ['project', 'old'], ['normal', 'on'], ['old', 'off'], ['on', 'keep'], ['off', 'again']],
  },
  chooseTool: {
    summary: '?? は null なら右辺、値があれば左辺です。name?.Length は name が null なら null、そうでなければ name.Length です。is null は null のときだけ if に入ります。',
    rows: [
      [{ id: 'value', label: 'null かもしれない値' }],
      [{ id: 'fallback', label: '代わりの値がある' }, { id: 'member', label: '中の項目を読む' }, { id: 'branch', label: '処理を分けたい' }],
      [{ id: 'coalesce', label: '??', detail: 'name ?? "なし"', code: true }, { id: 'conditional', label: '?.', detail: 'name?.Length', code: true }, { id: 'is', label: 'is null', detail: 'if (name is null)', code: true }],
      [{ id: 'one', label: 'null なら右辺', detail: '値があれば左辺', tone: 'success' }, { id: 'two', label: 'null なら null', detail: '値があれば Length', tone: 'success' }, { id: 'three', label: 'null のときだけ', detail: 'if に入る', tone: 'success' }],
    ],
    edges: [['value', 'fallback'], ['value', 'member'], ['value', 'branch'], ['fallback', 'coalesce'], ['member', 'conditional'], ['branch', 'is'], ['coalesce', 'one'], ['conditional', 'two'], ['is', 'three']],
  },
} satisfies Record<string, ConceptDiagram>;

export const genericMathDiagrams = {
  needsPlus: {
    summary: 'T には足し算のある型もない型も入ります。条件を付けないと、コンパイラは a + b を認めません。',
    rows: [
      [{ id: 'method', label: '条件のない T', detail: 'a + b', code: true }],
      [{ id: 'int', label: 'T が int なら' }, { id: 'bool', label: 'T が bool なら' }],
      [{ id: 'plus', label: '足し算', detail: 'ある' }, { id: 'none', label: '足し算', detail: 'ない' }],
      [{ id: 'stop', label: '足せるとは限らない', detail: 'エラー CS0019', tone: 'danger' }],
      [{ id: 'limit', label: '+ のある型に限る', detail: 'where で条件を付ける', tone: 'success' }],
    ],
    edges: [['method', 'int'], ['method', 'bool'], ['int', 'plus'], ['bool', 'none'], ['plus', 'stop'], ['none', 'stop'], ['stop', 'limit']],
  },
  twoPromises: {
    summary: 'ふつうの約束は、作ったオブジェクトに頼みます。static abstract の約束は、型そのものに頼みます。',
    rows: [
      [{ id: 'interface', label: 'インターフェースの約束' }],
      [{ id: 'normal', label: 'ふつうのメソッド', detail: 'int CompareTo(T other)', code: true }, { id: 'static', label: 'static abstract', detail: 'T operator +(T a, T b)', code: true }],
      [{ id: 'object', label: '頼む相手', detail: 'a というオブジェクト', tone: 'reference' }, { id: 'type', label: '頼む相手', detail: 'T という型', tone: 'reference' }],
      [{ id: 'callObject', label: '使い方', detail: 'a.CompareTo(b)', code: true, tone: 'success' }, { id: 'callType', label: '使い方', detail: 'a + b', code: true, tone: 'success' }],
    ],
    edges: [['interface', 'normal'], ['interface', 'static'], ['normal', 'object'], ['static', 'type'], ['object', 'callObject'], ['type', 'callType']],
  },
  stampAdd: {
    summary: 'Stamp は IAddable の約束どおり + を定義しています。AddTwo はその + を使い、3 個と 5 個から 8 個の Stamp を作ります。',
    rows: [
      [{ id: 'promise', label: 'IAddable の約束', detail: '+ を用意すること' }],
      [{ id: 'stamp', label: 'Stamp が約束を守る', detail: '個数どうしを足す', tone: 'reference' }],
      [{ id: 'a', label: 'a', detail: '3 個', tone: 'value' }, { id: 'b', label: 'b', detail: '5 個', tone: 'value' }],
      [{ id: 'add', label: 'AddTwo の a + b', detail: 'Stamp の + を使う' }],
      [{ id: 'result', label: '新しい Stamp', detail: '8 個', tone: 'success' }],
    ],
    edges: [['promise', 'stamp'], ['stamp', 'a'], ['stamp', 'b'], ['a', 'add'], ['b', 'add'], ['add', 'result']],
  },
  oneTotal: {
    summary: '1 つの Total に int、double、decimal の配列を渡すと、それぞれの型のまま合計が返ります。',
    rows: [
      [{ id: 'total', label: '1 つの Total<T>', detail: 'T は INumber<T> を守る型' }],
      [{ id: 'int', label: 'T = int', detail: '歩数' }, { id: 'double', label: 'T = double', detail: '距離' }, { id: 'decimal', label: 'T = decimal', detail: '重さ' }],
      [{ id: 'ints', label: '中身', detail: '3200\n4100\n5000', tone: 'value' }, { id: 'doubles', label: '中身', detail: '1.5\n2.25', tone: 'value' }, { id: 'decimals', label: '中身', detail: '0.50\n1.20', tone: 'value' }],
      [{ id: 'intSum', label: '合計', detail: '12300', tone: 'success' }, { id: 'doubleSum', label: '合計', detail: '3.75', tone: 'success' }, { id: 'decimalSum', label: '合計', detail: '1.70', tone: 'success' }],
    ],
    edges: [['total', 'int'], ['total', 'double'], ['total', 'decimal'], ['int', 'ints'], ['double', 'doubles'], ['decimal', 'decimals'], ['ints', 'intSum'], ['doubles', 'doubleSum'], ['decimals', 'decimalSum']],
  },
  totalSteps: {
    summary: 'Total は T.Zero から始め、配列の値を 1 つずつ足します。歩数の配列なら、0 から 12300 まで増えます。',
    rows: [
      [{ id: 'zero', label: 'T.Zero から始める', detail: '0', tone: 'value' }],
      [{ id: 'one', label: '3200 を足す', detail: '0 → 3200' }],
      [{ id: 'two', label: '4100 を足す', detail: '3200 → 7300' }],
      [{ id: 'three', label: '5000 を足す', detail: '7300 → 12300' }],
      [{ id: 'end', label: 'return total', detail: '12300', tone: 'success' }],
    ],
    edges: [['zero', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'end']],
  },
  numberGate: {
    summary: 'INumber<T> の約束を守る数の型だけが Total に入れます。string は数ではないので、実行前にエラーになります。',
    rows: [
      [{ id: 'array', label: 'Total に渡す配列' }],
      [{ id: 'number', label: 'decimal の配列', detail: '0.50 ／ 1.20', tone: 'value' }, { id: 'text', label: 'string の配列', detail: '"春" ／ "夏"', tone: 'reference' }],
      [{ id: 'check', label: 'INumber<T> を守る型？' }],
      [{ id: 'yes', label: '守っている', detail: '合計を計算' }, { id: 'no', label: '守っていない', detail: 'エラー CS0311', tone: 'danger' }],
      [{ id: 'sum', label: '1.70 が返る', tone: 'success' }, { id: 'early', label: '実行前に気づける', tone: 'success' }],
    ],
    edges: [['array', 'number'], ['array', 'text'], ['number', 'check'], ['text', 'check'], ['check', 'yes'], ['check', 'no'], ['yes', 'sum'], ['no', 'early']],
  },
  conversionChoice: {
    summary: '必ず成功して何も失われない変換は implicit にします。何かが失われたり失敗したりする変換は explicit にし、使う側にキャストを書いてもらいます。',
    rows: [
      [{ id: 'ask', label: '情報が失われる、または変換に失敗することがある？' }],
      [{ id: 'no', label: 'どちらもない', detail: '必ず成功する' }, { id: 'yes', label: 'どちらかがある', detail: '失われる ／ 失敗する' }],
      [{ id: 'implicit', label: '選ぶ書き方', detail: 'implicit', code: true }, { id: 'explicit', label: '選ぶ書き方', detail: 'explicit', code: true }],
      [{ id: 'auto', label: '使う側', detail: '代入するだけ', tone: 'success' }, { id: 'cast', label: '使う側', detail: '(型名) を書く', tone: 'success' }],
    ],
    edges: [['ask', 'no'], ['ask', 'yes'], ['no', 'implicit'], ['yes', 'explicit'], ['implicit', 'auto'], ['explicit', 'cast']],
  },
  operatorPairs: {
    summary: '== と !=、< と >、<= と >= は、2 つで 1 組です。片方だけを定義すると、コンパイルエラーになります。',
    rows: [
      [{ id: 'equal', label: '==' }, { id: 'less', label: '<' }, { id: 'lessEqual', label: '<=' }],
      [{ id: 'notEqual', label: '!=' }, { id: 'greater', label: '>' }, { id: 'greaterEqual', label: '>=' }],
      [{ id: 'both', label: '両方そろえる', detail: '使える', tone: 'success' }, { id: 'single', label: '片方だけ', detail: 'コンパイルエラー', tone: 'danger' }],
    ],
    edges: [['equal', 'notEqual'], ['less', 'greater'], ['lessEqual', 'greaterEqual']],
  },
} satisfies Record<string, ConceptDiagram>;
