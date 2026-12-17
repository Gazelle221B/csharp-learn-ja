import type { ConceptDiagram } from '../reference/concept-diagram';

export const valueReferenceDiagrams = {
  structCopy: {
    summary: 'p2 は p1 の X と Y をコピーして持つので、p2.X を100に変えても、p1.X は1のままです。',
    rows: [
      [{ id: 'source', label: 'p1 を作る', detail: 'X = 1 ／ Y = 2', tone: 'value' }],
      [{ id: 'first', label: '代入後の p1', detail: 'X = 1 ／ Y = 2' }, { id: 'copy', label: 'p2 = p1', detail: 'X = 1 ／ Y = 2' }],
      [{ id: 'keep', label: 'p1 の中身', detail: '変更しない' }, { id: 'change', label: 'p2.X = 100', detail: 'p2 だけを書き換える' }],
      [{ id: 'out1', label: 'p1.X', detail: '1', tone: 'success' }, { id: 'out2', label: 'p2.X', detail: '100', tone: 'success' }],
    ],
    edges: [['source', 'first'], ['source', 'copy'], ['first', 'keep'], ['copy', 'change'], ['keep', 'out1'], ['change', 'out2']],
  },
  classCopy: {
    summary: 'c1 と c2 は1つの PointRef を指し、c2.X から100を書き込むと c1.X からも100が見えます。',
    rows: [
      [{ id: 'c1', label: 'c1', detail: '作った実体を指す' }, { id: 'c2', label: 'c2 = c1', detail: '同じ実体を指す' }],
      [{ id: 'point', label: '1 つの PointRef', detail: 'X = 1 ／ Y = 2', tone: 'reference' }],
      [{ id: 'write', label: 'c2.X = 100', detail: 'この実体の X を変更' }],
      [{ id: 'read1', label: 'c1.X', detail: '100', tone: 'success' }, { id: 'read2', label: 'c2.X', detail: '100', tone: 'success' }],
      [{ id: 'same', label: 'ReferenceEquals(c1, c2)', detail: 'True', tone: 'success' }],
    ],
    edges: [['c1', 'point'], ['c2', 'point'], ['point', 'write'], ['write', 'read1'], ['write', 'read2'], ['read1', 'same'], ['read2', 'same']],
  },
  stringCopy: {
    summary: 's2 に感嘆符を足すと別の文字列へつなぎ替わり、s1 が指している元の文字列は変わりません。',
    rows: [
      [{ id: 's1', label: 's1', detail: '元の文字列を指す' }, { id: 's2', label: 's2 = s1', detail: '同じ文字列を指す' }],
      [{ id: 'original', label: '元の文字列', detail: '中身は書き換えられない', tone: 'reference' }],
      [{ id: 'add', label: 's2 += "!"', detail: '感嘆符付きの別の文字列を作る' }],
      [{ id: 'keep', label: '操作後の s1', detail: '元の文字列のまま' }, { id: 'new', label: '操作後の s2', detail: '感嘆符付きの文字列', tone: 'reference' }],
    ],
    edges: [['s1', 'original'], ['s2', 'original'], ['original', 'add'], ['add', 'keep'], ['add', 'new']],
  },
  moneyFields: {
    summary: 'Money のコピーでは Amount の値が別々になり、Currency は同じ書き換えられない文字列を指します。',
    rows: [
      [{ id: 'money', label: 'Money の値をコピー', detail: '2 つのフィールドを持つ' }],
      [{ id: 'amount', label: 'Amount', detail: 'decimal の値', tone: 'value' }, { id: 'currency', label: 'Currency', detail: 'string の参照', tone: 'reference' }],
      [{ id: 'values', label: 'コピー後の Amount', detail: 'それぞれが値を持つ' }, { id: 'refs', label: 'コピー後の Currency', detail: 'それぞれが同じ文字列を指す' }],
      [{ id: 'change', label: '片方の Amount を変更', detail: 'もう片方の値は変わらない' }, { id: 'shared', label: '参照先の文字列', detail: '1 つのまま' }],
    ],
    edges: [['money', 'amount'], ['money', 'currency'], ['amount', 'values'], ['currency', 'refs'], ['values', 'change'], ['refs', 'shared']],
  },
  temperature: {
    summary: 'Temperature は受け取った celsius を Celsius に保存し、Fahrenheit を読むとその値を使って9倍、5で割る、32を足す順に求めます。',
    rows: [
      [{ id: 'input', label: '受け取る celsius', detail: '摂氏の値' }],
      [{ id: 'save', label: 'Celsius に保存', detail: 'get で読み取る', tone: 'value' }],
      [{ id: 'multiply', label: 'Fahrenheit を読む', detail: 'Celsius × 9' }],
      [{ id: 'divide', label: '次に割る', detail: '÷ 5' }],
      [{ id: 'add', label: '最後に足す', detail: '+ 32 → 華氏の値', tone: 'success' }],
    ],
    edges: [['input', 'save'], ['save', 'multiply'], ['multiply', 'divide'], ['divide', 'add']],
  },
  valueArgument: {
    summary: 'AddOne は n の10をコピーした x を11にし、AddOneRef は呼び出し元の n 自体を10から11にします。',
    rows: [
      [{ id: 'n', label: '最初の n', detail: '10', tone: 'value' }],
      [{ id: 'call', label: 'AddOne(n)', detail: 'x に 10 をコピー' }],
      [{ id: 'local', label: 'メソッドの x++', detail: 'x は 11 ／ n は 10' }],
      [{ id: 'ref', label: 'AddOneRef(ref n)', detail: 'x として n そのものを使う' }],
      [{ id: 'result', label: 'メソッドの x++', detail: 'n が 10 → 11', tone: 'success' }],
    ],
    edges: [['n', 'call'], ['call', 'local'], ['local', 'ref'], ['ref', 'result']],
  },
  changeBox: {
    summary: 'ChangeBox に渡された b と呼び出し元の box は同じ Box を指すため、b.Value に99を書くと box.Value も99になります。',
    rows: [
      [{ id: 'box', label: '呼び出し元の box', detail: 'Box を指す' }, { id: 'b', label: 'ChangeBox の b', detail: '参照のコピー' }],
      [{ id: 'object', label: '共有する Box', detail: 'Value = 10', tone: 'reference' }],
      [{ id: 'write', label: 'b.Value = 99', detail: '実体の中身を書き換える' }],
      [{ id: 'objectAfter', label: '同じ Box', detail: 'Value = 99', tone: 'reference' }],
      [{ id: 'print', label: '呼び出し元で読む', detail: 'box.Value → 99', tone: 'success' }],
    ],
    edges: [['box', 'object'], ['b', 'object'], ['object', 'write'], ['write', 'objectAfter'], ['objectAfter', 'print']],
  },
  replaceBox: {
    summary: 'ReplaceBox の b だけを新しい Box へ向けても、呼び出し元の box は Value が99の元の Box を指し続けます。',
    rows: [
      [{ id: 'box', label: '呼び出し元の box', detail: '元の Box を指す' }, { id: 'b', label: 'ReplaceBox の b', detail: '元の Box を指す' }],
      [{ id: 'keep', label: 'box の行き先', detail: '変更しない' }, { id: 'replace', label: 'b に new Box を代入', detail: 'b の行き先だけ変更' }],
      [{ id: 'old', label: '元の Box', detail: 'Value = 99', tone: 'reference' }, { id: 'new', label: '新しい Box', detail: 'Value = -1', tone: 'reference' }],
      [{ id: 'print', label: '呼び出し元で読む', detail: 'box.Value → 99', tone: 'success' }],
    ],
    edges: [['box', 'keep'], ['b', 'replace'], ['keep', 'old'], ['replace', 'new'], ['old', 'print']],
  },
  divideSuccess: {
    summary: 'TryDivide(17, 5) は商3と余り2を別々の out 引数へ書き込み、true を返すので呼び出し元が両方を表示できます。',
    rows: [
      [{ id: 'call', label: 'TryDivide(17, 5, …)', detail: 'a = 17 ／ b = 5' }],
      [{ id: 'quotient', label: 'a / b', detail: '17 ÷ 5 → 3' }, { id: 'remainder', label: 'a % b', detail: '17 を 5 で割った余り → 2' }],
      [{ id: 'q', label: 'out q → quotient', detail: '3', tone: 'value' }, { id: 'r', label: 'out r → remainder', detail: '2', tone: 'value' }],
      [{ id: 'return', label: '戻り値', detail: 'true' }],
      [{ id: 'print', label: 'if の中で表示', detail: '17 / 5 = 3 あまり 2', tone: 'success' }],
    ],
    edges: [['call', 'quotient'], ['call', 'remainder'], ['quotient', 'q'], ['remainder', 'r'], ['q', 'return'], ['r', 'return'], ['return', 'print']],
  },
  divideFailure: {
    summary: 'TryDivide(1, 0) は割り算へ進まず q と r に0を入れて false を返し、呼び出し元は out の値を捨てて失敗を表示します。',
    rows: [
      [{ id: 'call', label: 'TryDivide(1, 0, …)', detail: 'b == 0 → true' }],
      [{ id: 'assign', label: '戻る前に両方へ代入', detail: 'q = 0 ／ r = 0', tone: 'value' }],
      [{ id: 'return', label: 'メソッドから戻る', detail: 'false' }],
      [{ id: 'discard', label: 'out _ ／ out _', detail: 'q と r の値を捨てる' }],
      [{ id: 'print', label: '!false の枝へ進む', detail: '0 では割れません', tone: 'warning' }],
    ],
    edges: [['call', 'assign'], ['assign', 'return'], ['return', 'discard'], ['discard', 'print']],
  },
  lengthIn: {
    summary: 'Length は in big から3・4・12を読み、平方の和169の平方根13を返し、big の中身は変えません。',
    rows: [
      [{ id: 'big', label: 'big の中身', detail: 'X = 3 ／ Y = 4 ／ Z = 12', tone: 'value' }],
      [{ id: 'read', label: 'Length(in big)', detail: 'v から読み取る' }],
      [{ id: 'square', label: 'それぞれを2回掛ける', detail: '9 + 16 + 144' }],
      [{ id: 'root', label: 'Math.Sqrt(169)', detail: '13', tone: 'success' }],
      [{ id: 'after', label: '呼び出し後の big', detail: '3 ／ 4 ／ 12 のまま', tone: 'value' }],
    ],
    edges: [['big', 'read'], ['read', 'square'], ['square', 'root'], ['root', 'after']],
  },
  cellDefaults: {
    summary: 'default(Cell) はコンストラクターを呼ばず Row と Col を0、Label を null にし、表示時だけ Label の代わりに (null) を使います。',
    rows: [
      [{ id: 'default', label: 'default(Cell)', detail: '各フィールドの既定値を使う' }],
      [{ id: 'coordinates', label: 'Row ／ Col', detail: '0 ／ 0', tone: 'value' }, { id: 'label', label: 'Label', detail: 'null', tone: 'reference' }],
      [{ id: 'read', label: '座標を読み取る', detail: 'Row=0, Col=0' }, { id: 'check', label: 'cell.Label != null', detail: 'false' }],
      [{ id: 'print', label: '表示する内容', detail: 'Cell: Row=0, Col=0, Label=(null)', tone: 'success' }],
    ],
    edges: [['default', 'coordinates'], ['default', 'label'], ['coordinates', 'read'], ['label', 'check'], ['read', 'print'], ['check', 'print']],
  },
  arrayDefaults: {
    summary: 'new Cell[3] は3つの Cell の各フィールドを既定値にし、new string?[2] は2つの要素を null にします。',
    rows: [
      [{ id: 'cells', label: 'new Cell[3]', detail: '3 つの要素を用意' }, { id: 'names', label: 'new string?[2]', detail: '2 つの要素を用意' }],
      [{ id: 'cellValues', label: 'cells[0]・[1]・[2]', detail: '各 Row = 0 ／ Col = 0\n各 Label = null', tone: 'value' }, { id: 'nameValues', label: 'names[0]・[1]', detail: 'どちらも null', tone: 'reference' }],
      [{ id: 'read', label: 'cells[0].Row', detail: '先頭の Row を読む' }, { id: 'check', label: 'names[0] is null', detail: '先頭が null か調べる' }],
      [{ id: 'zero', label: '表示', detail: '0', tone: 'success' }, { id: 'true', label: '表示', detail: 'True', tone: 'success' }],
    ],
    edges: [['cells', 'cellValues'], ['names', 'nameValues'], ['cellValues', 'read'], ['nameValues', 'check'], ['read', 'zero'], ['check', 'true']],
  },
  scalarDefaults: {
    summary: 'default で作った i・b・d・s を表示すると、数値は0、bool は False、s が null かの判定は True になります。',
    rows: [
      [{ id: 'numeric', label: 'i と d に default', detail: 'int ／ double' }, { id: 'other', label: 'b と s に default', detail: 'bool ／ string?' }],
      [{ id: 'zeros', label: 'それぞれの中身', detail: 'i = 0 ／ d = 0', tone: 'value' }, { id: 'values', label: 'それぞれの中身', detail: 'b = false ／ s = null' }],
      [{ id: 'read', label: '数値を表示へ渡す', detail: '0 ／ 0' }, { id: 'check', label: 'b と s is null', detail: 'false ／ true' }],
      [{ id: 'out', label: '表示される文字', detail: 'int=0, bool=False, double=0\nstring は null か: True', tone: 'success' }],
    ],
    edges: [['numeric', 'zeros'], ['other', 'values'], ['zeros', 'read'], ['values', 'check'], ['read', 'out'], ['check', 'out']],
  },
  signOutputs: {
    summary: 'TrySign は7なら正、-4なら負を label に入れて true を返し、0なら空文字列を入れて false を返すため、すべての経路で out に値が届きます。',
    rows: [
      [{ id: 'positive', label: 'TrySign(7)', detail: 'n = 7' }, { id: 'negative', label: 'TrySign(-4)', detail: 'n = -4' }, { id: 'zero', label: 'TrySign(0)', detail: 'n = 0' }],
      [{ id: 'plusCheck', label: 'n > 0', detail: 'true' }, { id: 'minusCheck', label: 'n > 0 → n < 0', detail: 'false → true' }, { id: 'zeroCheck', label: 'n > 0 → n < 0', detail: 'false → false' }],
      [{ id: 'plusLabel', label: 'out label に代入', detail: '正', tone: 'value' }, { id: 'minusLabel', label: 'out label に代入', detail: '負', tone: 'value' }, { id: 'zeroLabel', label: 'out label に代入', detail: '空文字列', tone: 'value' }],
      [{ id: 'plusReturn', label: '戻り値', detail: 'true' }, { id: 'minusReturn', label: '戻り値', detail: 'true' }, { id: 'zeroReturn', label: '戻り値', detail: 'false' }],
      [{ id: 'plusOut', label: '表示', detail: '7: True [正]\nnull か: False', tone: 'success' }, { id: 'minusOut', label: '表示', detail: '-4: True [負]\nnull か: False', tone: 'success' }, { id: 'zeroOut', label: '表示', detail: '0: False []\nnull か: False', tone: 'success' }],
    ],
    edges: [['positive', 'plusCheck'], ['negative', 'minusCheck'], ['zero', 'zeroCheck'], ['plusCheck', 'plusLabel'], ['minusCheck', 'minusLabel'], ['zeroCheck', 'zeroLabel'], ['plusLabel', 'plusReturn'], ['minusLabel', 'minusReturn'], ['zeroLabel', 'zeroReturn'], ['plusReturn', 'plusOut'], ['minusReturn', 'minusOut'], ['zeroReturn', 'zeroOut']],
  },
  swap: {
    summary: 'Swap は x の3を temp に残してから x に8、y に退避した3を入れるので、元の3を失わずに入れ替えられます。',
    rows: [
      [{ id: 'start', label: '呼び出す前', detail: 'x = 3 ／ y = 8' }],
      [{ id: 'save', label: 'temp に a を退避', detail: 'temp = 3' }],
      [{ id: 'first', label: 'a = b', detail: 'x = 8 ／ y = 8' }],
      [{ id: 'second', label: 'b = temp', detail: 'x = 8 ／ y = 3' }],
      [{ id: 'out', label: 'ref で元の変数に届く', detail: 'x=8, y=3', tone: 'success' }],
    ],
    edges: [['start', 'save'], ['save', 'first'], ['first', 'second'], ['second', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const nullableDiagrams = {
  missingName: {
    summary: 'name が null のまま Length を読もうとすると、文字列へたどれず NullReferenceException が起き、表示まで進めません。',
    rows: [
      [{ id: 'name', label: 'name に代入', detail: 'null' }],
      [{ id: 'target', label: 'name が指す文字列', detail: '存在しない', tone: 'reference' }],
      [{ id: 'read', label: 'name.Length', detail: '読む先がない' }],
      [{ id: 'fail', label: 'ここで例外', detail: 'NullReferenceException', tone: 'warning' }],
      [{ id: 'print', label: 'Console.WriteLine', detail: '文字数の表示まで進まない' }],
    ],
    edges: [['name', 'target'], ['target', 'read'], ['read', 'fail'], ['fail', 'print']],
  },
  scoreStates: {
    summary: 'score は最初は値なしで HasValue が False、80を代入した後は HasValue が True になり Value から80を読めます。',
    rows: [
      [{ id: 'none', label: '最初の score', detail: 'null' }, { id: 'score', label: '代入後の score', detail: '80', tone: 'value' }],
      [{ id: 'hasNone', label: 'HasValue', detail: 'False' }, { id: 'hasScore', label: 'HasValue', detail: 'True' }],
      [{ id: 'printNone', label: '角括弧で囲んで表示', detail: '[]' }, { id: 'value', label: 'Value を読む', detail: '80' }],
      [{ id: 'meaningNone', label: '最初の状態', detail: '点数はまだない' }, { id: 'meaningValue', label: '代入後の状態', detail: '点数 80 を持つ', tone: 'success' }],
    ],
    edges: [['none', 'hasNone'], ['score', 'hasScore'], ['hasNone', 'printNone'], ['hasScore', 'value'], ['printNone', 'meaningNone'], ['value', 'meaningValue']],
  },
  fallbackValue: {
    summary: '同じ none = null でも、Value を直接読むと例外になり、?? -1 は -1、GetValueOrDefault() は0を返します。',
    rows: [
      [{ id: 'none', label: 'none の中身', detail: 'null' }],
      [{ id: 'direct', label: 'none.Value', detail: '中の整数を読む' }, { id: 'safe', label: '代わりの値を選ぶ', detail: '値がない場合を決める' }],
      [{ id: 'error', label: '読む整数がない', detail: 'InvalidOperationException', tone: 'warning' }, { id: 'fallback', label: 'none ?? -1', detail: '-1', tone: 'success' }],
      [{ id: 'catch', label: 'catch へ進む', detail: '例外の名前を表示' }, { id: 'default', label: 'GetValueOrDefault()', detail: '0', tone: 'success' }],
    ],
    edges: [['none', 'direct'], ['none', 'safe'], ['direct', 'error'], ['safe', 'fallback'], ['error', 'catch'], ['fallback', 'default']],
  },
  nullCalculation: {
    summary: 'a = 5 と b = null を足すと値なしが伝わり、同じ2つを > で比較した結果は False になります。',
    rows: [
      [{ id: 'a', label: 'a', detail: '5', tone: 'value' }, { id: 'b', label: 'b', detail: 'null' }],
      [{ id: 'sum', label: 'a + b', detail: '片方に値がない' }, { id: 'compare', label: 'a > b', detail: '片方に値がない' }],
      [{ id: 'null', label: '足し算の結果', detail: 'null' }, { id: 'false', label: '比較の結果', detail: 'false' }],
      [{ id: 'empty', label: '角括弧の中に表示', detail: '5 + null = []' }, { id: 'print', label: '表示', detail: '5 > null = False' }],
    ],
    edges: [['a', 'sum'], ['b', 'sum'], ['a', 'compare'], ['b', 'compare'], ['sum', 'null'], ['compare', 'false'], ['null', 'empty'], ['false', 'print']],
  },
  warning: {
    summary: 's.Length への警告を無視して実行すると、s は null のままなので文字数を読めず例外になります。',
    rows: [
      [{ id: 'source', label: 'string? s = null', detail: 'null の可能性を伝える' }],
      [{ id: 'compile', label: 's.Length を確認', detail: 'コンパイラが CS8602 を警告', tone: 'warning' }],
      [{ id: 'run', label: 'そのまま実行', detail: 's は null のまま' }],
      [{ id: 'access', label: 'Length を読む', detail: '文字列が存在しない' }],
      [{ id: 'error', label: '実行時の結果', detail: 'NullReferenceException', tone: 'warning' }],
    ],
    edges: [['source', 'compile'], ['compile', 'run'], ['run', 'access'], ['access', 'error']],
  },
  optionalLength: {
    summary: 'name?.Length は name が null のときは読み取りを止め、Taro を入れた後は4文字を数えます。',
    rows: [
      [{ id: 'null', label: '最初の name', detail: 'null' }, { id: 'taro', label: '代入後の name', detail: 'Taro', tone: 'reference' }],
      [{ id: 'check1', label: 'name?.Length', detail: '文字列がない' }, { id: 'check2', label: 'name?.Length', detail: '文字列がある' }],
      [{ id: 'stop', label: 'Length を読まない', detail: '結果は null' }, { id: 'count', label: 'Length を読む', detail: 'T・a・r・o → 4' }],
      [{ id: 'out1', label: '表示', detail: '長さ(null): []' }, { id: 'out2', label: '表示', detail: '長さ: [4]', tone: 'success' }],
    ],
    edges: [['null', 'check1'], ['taro', 'check2'], ['check1', 'stop'], ['check2', 'count'], ['stop', 'out1'], ['count', 'out2']],
  },
  nickname: {
    summary: 'nickname ?? "(なし)" は表示の代わりを選ぶだけで、最初の ??= がタローを保存し、2回目の ??= はその値を残します。',
    rows: [
      [{ id: 'null', label: '最初の nickname', detail: 'null' }],
      [{ id: 'fallback', label: '?? "(なし)"', detail: '呼び名: (なし) と表示' }],
      [{ id: 'stillNull', label: '表示後の nickname', detail: 'null のまま' }],
      [{ id: 'first', label: '??= "タロー"', detail: 'null なのでタローを保存' }],
      [{ id: 'second', label: '??= "ジロー"', detail: '値があるので代入しない' }],
      [{ id: 'out', label: '最後の表示', detail: '呼び名: タロー', tone: 'success' }],
    ],
    edges: [['null', 'fallback'], ['fallback', 'stillNull'], ['stillNull', 'first'], ['first', 'second'], ['second', 'out']],
  },
  city: {
    summary: 'person の Address は null なので City を読まず不明を選び、person2 では Address の City までたどって Osaka を表示します。',
    rows: [
      [{ id: 'person', label: 'person', detail: 'new Person(null)' }, { id: 'person2', label: 'person2', detail: '住所を持つ Person' }],
      [{ id: 'address1', label: 'Address', detail: 'null' }, { id: 'address2', label: 'Address', detail: 'Address("Osaka")', tone: 'reference' }],
      [{ id: 'stop', label: '?.City', detail: 'City を読まず null' }, { id: 'read', label: '?.City', detail: 'Osaka を読む' }],
      [{ id: 'fallback', label: '?? "不明"', detail: '右の不明を選ぶ' }, { id: 'keep', label: '?? "不明"', detail: '左の Osaka を使う' }],
      [{ id: 'out1', label: '表示する都市', detail: '不明' }, { id: 'out2', label: '表示する都市', detail: 'Osaka', tone: 'success' }],
    ],
    edges: [['person', 'address1'], ['person2', 'address2'], ['address1', 'stop'], ['address2', 'read'], ['stop', 'fallback'], ['read', 'keep'], ['fallback', 'out1'], ['keep', 'out2']],
  },
  arrayAccess: {
    summary: 'numbers が null のとき、numbers?[0] は先頭要素を読まず null を返し、表示の角括弧の中は空になります。',
    rows: [
      [{ id: 'numbers', label: 'numbers', detail: 'null' }],
      [{ id: 'check', label: 'numbers?[0]', detail: '配列があるか確認' }],
      [{ id: 'stop', label: '配列がない', detail: '添字 0 の要素を読まない' }],
      [{ id: 'result', label: '結果', detail: 'null' }],
      [{ id: 'out', label: '表示', detail: '先頭: []', tone: 'success' }],
    ],
    edges: [['numbers', 'check'], ['check', 'stop'], ['stop', 'result'], ['result', 'out']],
  },
  checks: {
    summary: 'GetText(false) の結果は null の枝へ進み、GetText(true) の結果は null でない枝で hello の長さ5を読みます。',
    rows: [
      [{ id: 'false', label: 'GetText(false)', detail: 'null を返す' }, { id: 'true', label: 'GetText(true)', detail: 'hello を返す' }],
      [{ id: 'null', label: 'text is null', detail: 'true' }, { id: 'notNull', label: 'text is not null', detail: 'true' }],
      [{ id: 'noRead', label: '文字数を読まない枝', detail: 'text は null と表示' }, { id: 'read', label: '文字数を読める枝', detail: 'text.Length → 5' }],
      [{ id: 'out1', label: '最初の表示', detail: 'text は null' }, { id: 'out2', label: '次の表示', detail: '長さ: 5', tone: 'success' }],
    ],
    edges: [['false', 'null'], ['true', 'notNull'], ['null', 'noRead'], ['notNull', 'read'], ['noRead', 'out1'], ['read', 'out2']],
  },
  nullForgiving: {
    summary: 'maybe! を書いても GetText(false) が返した null は変わらず、Length を読むと例外になって catch へ進みます。',
    rows: [
      [{ id: 'get', label: 'GetText(false)', detail: 'null を返す' }],
      [{ id: 'maybe', label: 'maybe の中身', detail: 'null' }],
      [{ id: 'bang', label: 'maybe!', detail: '警告を消す ／ 値は null' }],
      [{ id: 'length', label: 'Length を読む', detail: 'NullReferenceException', tone: 'warning' }],
      [{ id: 'catch', label: 'catch で表示', detail: 'NullReferenceException が発生' }],
    ],
    edges: [['get', 'maybe'], ['maybe', 'bang'], ['bang', 'length'], ['length', 'catch']],
  },
  wordTotal: {
    summary: 'words の apple と kiwi は5文字と4文字、fig は3文字を足します。null と空文字列は0を足すので、total は12になります。missing が増えるのは null の2回だけで、空文字列では増えません。',
    rows: [
      [{ id: 'start', label: '最初の total', detail: '0' }],
      [{ id: 'apple', label: 'apple の Length', detail: '5 を足す → total = 5' }],
      [{ id: 'null1', label: '次の null', detail: '読まずに 0 → total = 5\nmissing = 1' }],
      [{ id: 'kiwi', label: 'kiwi の Length', detail: '4 を足す → total = 9' }],
      [{ id: 'empty', label: '空文字列の Length', detail: '0 を足す → total = 9\nmissing は 1 のまま' }],
      [{ id: 'null2', label: '2 つ目の null', detail: '読まずに 0 → total = 9\nmissing = 2' }],
      [{ id: 'fig', label: 'fig の Length', detail: '3 を足す → total = 12' }],
      [{ id: 'out', label: '表示', detail: '合計文字数: 12\nnull の個数: 2', tone: 'success' }],
    ],
    edges: [['start', 'apple'], ['apple', 'null1'], ['null1', 'kiwi'], ['kiwi', 'empty'], ['empty', 'null2'], ['null2', 'fig'], ['fig', 'out']],
  },
  scores: {
    summary: 'scores の90・0・75は文字列にして表示し、2つの null は ToString を呼ばず欠席に置き換えて表示します。0点は値があるので、欠席にはなりません。',
    rows: [
      [{ id: 'source', label: 'scores を順に読む', detail: '90 ／ null ／ 0 ／ 75 ／ null' }],
      [{ id: 'value', label: '値がある要素', detail: '90 ／ 0 ／ 75' }, { id: 'null', label: '値がない要素', detail: '2 つの null' }],
      [{ id: 'convert', label: '?.ToString()', detail: '90 ／ 0 ／ 75 を文字にする' }, { id: 'skip', label: '?.ToString()', detail: '呼ばずに null' }],
      [{ id: 'keep', label: '?? "欠席"', detail: '数の文字を使う' }, { id: 'fallback', label: '?? "欠席"', detail: '欠席を使う' }],
      [{ id: 'out', label: '元の順に表示', detail: '90 → 欠席 → 0 → 75 → 欠席', tone: 'success' }],
    ],
    edges: [['source', 'value'], ['source', 'null'], ['value', 'convert'], ['null', 'skip'], ['convert', 'keep'], ['skip', 'fallback'], ['keep', 'out'], ['fallback', 'out']],
  },
  parseResults: {
    summary: 'ParseOrNull は12・0・-5・30・0・0を数値として返して合計37へ足し、abc と空文字列は null を返して失敗を2回数えます。0 や負の数は変換できた数なので、失敗には数えません。',
    rows: [
      [{ id: 'inputs', label: 'inputs を順に読む', detail: '12 ／ abc ／ 0 ／ -5 ／ 空文字列 ／ 30 ／ 0 ／ 0' }],
      [{ id: 'numbers', label: '変換できる入力', detail: '12 ／ 0 ／ -5 ／ 30 ／ 0 ／ 0' }, { id: 'invalid', label: '変換できない入力', detail: 'abc ／ 空文字列' }],
      [{ id: 'values', label: 'ParseOrNull の戻り値', detail: '12 ／ 0 ／ -5 ／ 30 ／ 0 ／ 0', tone: 'value' }, { id: 'nulls', label: 'ParseOrNull の戻り値', detail: 'null ／ null' }],
      [{ id: 'sum', label: 'sum に足す', detail: '12 + 0 - 5 + 30 + 0 + 0 → 37' }, { id: 'failed', label: 'failed を増やす', detail: '0 → 1 → 2' }],
      [{ id: 'out', label: '表示', detail: '合計: 37, 失敗: 2', tone: 'success' }],
    ],
    edges: [['inputs', 'numbers'], ['inputs', 'invalid'], ['numbers', 'values'], ['invalid', 'nulls'], ['values', 'sum'], ['nulls', 'failed'], ['sum', 'out'], ['failed', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
