import type { ConceptDiagram } from './concept-diagram';

export const cppMigrationDiagrams = {
  slice: {
    summary: 'shore の位置1から2文字を取ると、C++ の substr と C# の Substring はともに h と o を選び、元の shore を残して ho を返します。',
    rows: [
      [{ id: 'source', label: 'name の中身', detail: 'shore', tone: 'value' }],
      [{ id: 'cpp', label: 'C++ の substr(1, 2)', detail: '位置 1 から 2 文字' }, { id: 'cs', label: 'C# の Substring(1, 2)', detail: '位置 1 から 2 文字' }],
      [{ id: 'pickCpp', label: '選ぶ位置', detail: 's [h o] r e\n0  1 2  3 4' }, { id: 'pickCs', label: '選ぶ位置', detail: 's [h o] r e\n0  1 2  3 4' }],
      [{ id: 'outCpp', label: '取り出した文字列', detail: 'ho', tone: 'success' }, { id: 'outCs', label: '取り出した文字列', detail: 'ho', tone: 'success' }],
      [{ id: 'remain', label: 'どちらの name も残る', detail: 'shore', tone: 'value' }],
    ],
    edges: [['source', 'cpp'], ['source', 'cs'], ['cpp', 'pickCpp'], ['cs', 'pickCs'], ['pickCpp', 'outCpp'], ['pickCs', 'outCs'], ['outCpp', 'remain'], ['outCs', 'remain']],
  },
  append: {
    summary: '空の一覧に27を追加すると、C++ の push_back と C# の Add はともに最初の要素を作り、要素数が0から1へ変わります。',
    rows: [
      [{ id: 'cpp', label: 'C++ の scores', detail: '空の vector' }, { id: 'cs', label: 'C# の scores', detail: '空の List<int>' }],
      [{ id: 'beforeCpp', label: '追加前の要素数', detail: '0' }, { id: 'beforeCs', label: '追加前の要素数', detail: '0' }],
      [{ id: 'addCpp', label: 'push_back(27)', detail: '末尾へ 27' }, { id: 'addCs', label: 'Add(27)', detail: '末尾へ 27' }],
      [{ id: 'afterCpp', label: '追加後の中身', detail: '[27]', tone: 'value' }, { id: 'afterCs', label: '追加後の中身', detail: '[27]', tone: 'value' }],
      [{ id: 'sizeCpp', label: 'size() で読む', detail: '1', tone: 'success' }, { id: 'sizeCs', label: 'Count で読む', detail: '1', tone: 'success' }],
    ],
    edges: [['cpp', 'beforeCpp'], ['cs', 'beforeCs'], ['beforeCpp', 'addCpp'], ['beforeCs', 'addCs'], ['addCpp', 'afterCpp'], ['addCs', 'afterCs'], ['afterCpp', 'sizeCpp'], ['afterCs', 'sizeCs']],
  },
  twice: {
    summary: '表の twice と Twice に同じ27を渡すと、両方とも x が27を受け取り、2倍した54を呼び出した場所へ返します。',
    rows: [
      [{ id: 'cpp', label: 'C++ の twice(27)', detail: '27 を渡す' }, { id: 'cs', label: 'C# の Twice(27)', detail: '27 を渡す' }],
      [{ id: 'xCpp', label: '関数の x', detail: '27', tone: 'value' }, { id: 'xCs', label: 'メソッドの x', detail: '27', tone: 'value' }],
      [{ id: 'calcCpp', label: 'x * 2', detail: '27 × 2 → 54' }, { id: 'calcCs', label: 'x * 2', detail: '27 × 2 → 54' }],
      [{ id: 'returnCpp', label: 'return で戻す', detail: '54', tone: 'success' }, { id: 'returnCs', label: '=> の右辺を戻す', detail: '54', tone: 'success' }],
    ],
    edges: [['cpp', 'xCpp'], ['cs', 'xCs'], ['xCpp', 'calcCpp'], ['xCs', 'calcCs'], ['calcCpp', 'returnCpp'], ['calcCs', 'returnCs']],
  },
  dispatch: {
    summary: 'Lamp の置き換えた処理へ進むと、C++ の read と C# の Read はどちらも27を返し、呼び出し元で同じ結果を受け取ります。',
    rows: [
      [{ id: 'cpp', label: 'C++ の Lamp', detail: 'Device を継承' }, { id: 'cs', label: 'C# の Lamp', detail: 'Device を継承' }],
      [{ id: 'callCpp', label: '継承した処理を呼ぶ', detail: 'read()' }, { id: 'callCs', label: '継承した処理を呼ぶ', detail: 'Read()' }],
      [{ id: 'bodyCpp', label: 'override で置き換えた先', detail: 'return 27;' }, { id: 'bodyCs', label: 'override で置き換えた先', detail: '=> 27' }],
      [{ id: 'outCpp', label: '呼び出し元へ', detail: '27', tone: 'success' }, { id: 'outCs', label: '呼び出し元へ', detail: '27', tone: 'success' }],
    ],
    edges: [['cpp', 'callCpp'], ['cs', 'callCs'], ['callCpp', 'bodyCpp'], ['callCs', 'bodyCs'], ['bodyCpp', 'outCpp'], ['bodyCs', 'outCs']],
  },
  collection: {
    summary: 'C# のクラスのメモリは、最後の利用元がなくなったあとで GC の回収対象になり、変数の範囲を出た瞬間と回収の時刻は一致する保証がありません。',
    rows: [
      [{ id: 'used', label: '使っている間', detail: '変数 → オブジェクト', tone: 'reference' }],
      [{ id: 'unused', label: '最後の利用元がなくなる', detail: 'オブジェクトへ届く道がない' }],
      [{ id: 'candidate', label: 'GC の回収対象', detail: 'メモリはまだ残ることがある', tone: 'warning' }],
      [{ id: 'later', label: 'GC が回収する時刻', detail: 'プログラム側で決めない' }],
      [{ id: 'free', label: '回収後', detail: 'メモリを再び使える', tone: 'success' }],
    ],
    edges: [['used', 'unused'], ['unused', 'candidate'], ['candidate', 'later'], ['later', 'free']],
  },
  copy: {
    summary: 'Point の中身を代入したあと片方の X を変えると、C# の class は同じ物の変更を共有し、struct は別々の値を保ちます。',
    rows: [
      [{ id: 'class', label: 'C# の class', detail: 'a の X = 12' }, { id: 'struct', label: 'C# の struct', detail: 'a の X = 12' }],
      [{ id: 'classCopy', label: 'b に a を代入', detail: 'a ↘\n同じ物 [X = 12]\nb ↗', tone: 'reference' }, { id: 'structCopy', label: 'b に a を代入', detail: 'a → [X = 12]\nb → [X = 12]', tone: 'value' }],
      [{ id: 'classChange', label: 'b.X を 27 へ', detail: '共有する物を変更' }, { id: 'structChange', label: 'b.X を 27 へ', detail: 'b の中身だけ変更' }],
      [{ id: 'classResult', label: 'a からも見える値', detail: '27', tone: 'success' }, { id: 'structResult', label: 'a に残る値', detail: '12', tone: 'success' }],
    ],
    edges: [['class', 'classCopy'], ['struct', 'structCopy'], ['classCopy', 'classChange'], ['structCopy', 'structChange'], ['classChange', 'classResult'], ['structChange', 'structResult']],
  },
  ref: {
    summary: 'count が12のとき、C++ の int& と C# の ref int は呼び出し元の同じ変数を使い、1を足した13が戻ったあとも残ります。',
    rows: [
      [{ id: 'cpp', label: 'C++ の呼び出し元', detail: 'count = 12' }, { id: 'cs', label: 'C# の呼び出し元', detail: 'count = 12' }],
      [{ id: 'callCpp', label: 'add(count)', detail: 'int& x' }, { id: 'callCs', label: 'Add(ref count)', detail: 'ref int x' }],
      [{ id: 'sameCpp', label: 'x が使う変数', detail: '呼び出し元の count', tone: 'reference' }, { id: 'sameCs', label: 'x が使う変数', detail: '呼び出し元の count', tone: 'reference' }],
      [{ id: 'incCpp', label: '++x', detail: '12 → 13' }, { id: 'incCs', label: 'x++', detail: '12 → 13' }],
      [{ id: 'outCpp', label: '戻った後の count', detail: '13', tone: 'success' }, { id: 'outCs', label: '戻った後の count', detail: '13', tone: 'success' }],
    ],
    edges: [['cpp', 'callCpp'], ['cs', 'callCs'], ['callCpp', 'sameCpp'], ['callCs', 'sameCs'], ['sameCpp', 'incCpp'], ['sameCs', 'incCs'], ['incCpp', 'outCpp'], ['incCs', 'outCs']],
  },
  compilation: {
    summary: 'C# は同じプロジェクトの .cs ファイルをまとめてコンパイルし、using Seaside はその中の名前を短く書けるようにします。',
    rows: [
      [{ id: 'a', label: '同じプロジェクト', detail: '型を書いた .cs' }, { id: 'b', label: '同じプロジェクト', detail: 'その型を使う .cs' }],
      [{ id: 'compile', label: 'まとめてコンパイル', detail: '両方の型を確認' }],
      [{ id: 'long', label: '長い名前で型を指定', detail: 'Seaside の中の型' }],
      [{ id: 'using', label: 'using Seaside を指定', detail: '型の名前を短く書ける' }],
      [{ id: 'same', label: '使われる型', detail: '同じ型', tone: 'success' }],
    ],
    edges: [['a', 'compile'], ['b', 'compile'], ['compile', 'long'], ['long', 'using'], ['using', 'same']],
  },
  generic: {
    summary: 'C# の Box<T> は宣言するときに T の条件で処理を検査し、Box<int> や Box<string> を使う前に、条件に合わない処理を止めます。',
    rows: [
      [{ id: 'declaration', label: 'C# の Box<T> を宣言', detail: 'T に約束した条件' }],
      [{ id: 'check', label: '中の処理を検査', detail: 'その条件で使える処理か' }],
      [{ id: 'ok', label: '条件の範囲内', detail: '宣言を確認できる', tone: 'success' }, { id: 'error', label: '条件の範囲外', detail: 'この時点でエラー', tone: 'warning' }],
      [{ id: 'int', label: '確認済みの型を使う', detail: 'Box<int>' }, { id: 'string', label: '確認済みの型を使う', detail: 'Box<string>' }],
    ],
    edges: [['declaration', 'check'], ['check', 'ok'], ['check', 'error'], ['ok', 'int'], ['ok', 'string']],
  },
  condition: {
    summary: 'count が12なら、C++ の if(count) は条件が成立します。C# は count != 0 で true を作ってから分岐し、count を11へ減らします。',
    rows: [
      [{ id: 'cpp', label: 'C++ の count', detail: '12' }, { id: 'cs', label: 'C# の count', detail: '12' }],
      [{ id: 'conditionCpp', label: 'if (count)', detail: '0 以外なので成立' }, { id: 'conditionCs', label: 'if (count != 0)', detail: '12 != 0 → true' }],
      [{ id: 'branchCpp', label: '条件の中へ進む', detail: 'count--' }, { id: 'branchCs', label: '条件の中へ進む', detail: 'count--' }],
      [{ id: 'resultCpp', label: '分岐後の count', detail: '11', tone: 'success' }, { id: 'resultCs', label: '分岐後の count', detail: '11', tone: 'success' }],
    ],
    edges: [['cpp', 'conditionCpp'], ['cs', 'conditionCs'], ['conditionCpp', 'branchCpp'], ['conditionCs', 'branchCs'], ['branchCpp', 'resultCpp'], ['branchCs', 'resultCs']],
  },
  array: {
    summary: '12と27の配列で、単純な代入では scores と copy が同じ配列へつながり、ToArray では12と27を持つ別の配列が作られます。',
    rows: [
      [{ id: 'source', label: 'scores の配列', detail: '[12, 27]', tone: 'value' }],
      [{ id: 'assign', label: 'copy = scores', detail: '同じ配列を指す情報' }, { id: 'clone', label: 'scores.ToArray()', detail: '要素を別の配列へ' }],
      [{ id: 'shared', label: '代入後のつながり', detail: 'scores ↘\n[12, 27]\ncopy ↗', tone: 'reference' }, { id: 'separate', label: 'コピー後のつながり', detail: 'scores → [12, 27]\ncopy → [12, 27]', tone: 'value' }],
      [{ id: 'changeShared', label: 'copy[0] を 27 へ', detail: '共有の先頭が変わる' }, { id: 'changeCopy', label: 'copy[0] を 27 へ', detail: '別の配列の先頭が変わる' }],
      [{ id: 'resultShared', label: 'scores[0]', detail: '27', tone: 'success' }, { id: 'resultCopy', label: 'scores[0]', detail: '12', tone: 'success' }],
    ],
    edges: [['source', 'assign'], ['source', 'clone'], ['assign', 'shared'], ['clone', 'separate'], ['shared', 'changeShared'], ['separate', 'changeCopy'], ['changeShared', 'resultShared'], ['changeCopy', 'resultCopy']],
  },
  replacement: {
    summary: 'shore の先頭を大文字にすると、C++ は元の文字列を書き換えられます。C# は Replace が返した Shore を name へ入れ直します。',
    rows: [
      [{ id: 'cpp', label: 'C++ の name', detail: 'shore' }, { id: 'cs', label: 'C# の name', detail: 'shore' }],
      [{ id: 'edit', label: '先頭を書き換える', detail: "name[0] = 'S'" }, { id: 'replace', label: 'Replace で置き換える', detail: 's → S' }],
      [{ id: 'edited', label: '同じ文字列の中身', detail: 'Shore', tone: 'value' }, { id: 'new', label: '新しく得た文字列', detail: 'Shore', tone: 'value' }],
      [{ id: 'cppEnd', label: 'name から読む', detail: 'Shore', tone: 'success' }, { id: 'assign', label: '戻った文字列を代入', detail: 'name → Shore' }],
      [{ id: 'old', label: 'C# の元の文字列', detail: 'shore のまま' }],
    ],
    edges: [['cpp', 'edit'], ['cs', 'replace'], ['edit', 'edited'], ['replace', 'new'], ['edited', 'cppEnd'], ['new', 'assign'], ['assign', 'old']],
  },
  length: {
    summary: 'ASCII の shore は C++ の char でも C# の UTF-16 の単位でも5個に分かれ、両方の長さが5になります。',
    rows: [
      [{ id: 'source', label: '同じ ASCII の文字列', detail: 'shore' }],
      [{ id: 'cpp', label: 'C++ の std::string', detail: 'char の個数を数える' }, { id: 'cs', label: 'C# の string', detail: 'UTF-16 の単位を数える' }],
      [{ id: 'unitsCpp', label: 'この例の区切り', detail: '[s] [h] [o] [r] [e]' }, { id: 'unitsCs', label: 'この例の区切り', detail: '[s] [h] [o] [r] [e]' }],
      [{ id: 'resultCpp', label: 'size()', detail: '5', tone: 'success' }, { id: 'resultCs', label: 'Length', detail: '5', tone: 'success' }],
    ],
    edges: [['source', 'cpp'], ['source', 'cs'], ['cpp', 'unitsCpp'], ['cs', 'unitsCs'], ['unitsCpp', 'resultCpp'], ['unitsCs', 'resultCs']],
  },
} satisfies Record<string, ConceptDiagram>;

export const javaMigrationDiagrams = {
  substring: {
    summary: '浜辺の先頭から2文字を取ると、Java は終わる位置2、C# は文字数2を指定し、どちらも位置0と1を選んで浜辺を返します。',
    rows: [
      [{ id: 'source', label: 'name の中身', detail: '[浜] [辺]\n位置 0　1', tone: 'value' }],
      [{ id: 'java', label: 'Java の substring(0, 2)', detail: '始まり 0 ／ 終わり 2' }, { id: 'cs', label: 'C# の Substring(0, 2)', detail: '始まり 0 ／ 文字数 2' }],
      [{ id: 'pickJava', label: '位置 2 の手前まで', detail: '[浜] [辺] |' }, { id: 'pickCs', label: '位置 0 から 2 つ', detail: '[浜] → [辺]' }],
      [{ id: 'resultJava', label: '結果', detail: '浜辺', tone: 'success' }, { id: 'resultCs', label: '結果', detail: '浜辺', tone: 'success' }],
    ],
    edges: [['source', 'java'], ['source', 'cs'], ['java', 'pickJava'], ['cs', 'pickCs'], ['pickJava', 'resultJava'], ['pickCs', 'resultCs']],
  },
  filter: {
    summary: 'scores の12と27を20以上か順に調べると、Java の filter と C# の Where は12を通さず27だけを結果の一覧に入れます。',
    rows: [
      [{ id: 'source', label: 'scores の要素を順に読む', detail: '12 → 27', tone: 'value' }],
      [{ id: 'java', label: 'Java の filter', detail: 'x >= 20' }, { id: 'cs', label: 'C# の Where', detail: 'x >= 20' }],
      [{ id: 'firstJava', label: '12 を調べる', detail: '12 >= 20 → false', tone: 'warning' }, { id: 'firstCs', label: '12 を調べる', detail: '12 >= 20 → false', tone: 'warning' }],
      [{ id: 'nextJava', label: '27 を調べる', detail: '27 >= 20 → true', tone: 'success' }, { id: 'nextCs', label: '27 を調べる', detail: '27 >= 20 → true', tone: 'success' }],
      [{ id: 'outJava', label: 'toList() の結果', detail: '[27]' }, { id: 'outCs', label: 'ToList() の結果', detail: '[27]' }],
    ],
    edges: [['source', 'java'], ['source', 'cs'], ['java', 'firstJava'], ['cs', 'firstCs'], ['firstJava', 'nextJava'], ['firstCs', 'nextCs'], ['nextJava', 'outJava'], ['nextCs', 'outCs']],
  },
  map: {
    summary: 'scores の12と27を2倍すると、Java の map と C# の Select は24と54を順に作り、元の scores の12と27は残ります。',
    rows: [
      [{ id: 'source', label: '元の scores', detail: '[12, 27]', tone: 'value' }],
      [{ id: 'java', label: 'Java の map', detail: 'x * 2' }, { id: 'cs', label: 'C# の Select', detail: 'x * 2' }],
      [{ id: 'firstJava', label: '最初の値から作る', detail: '12 × 2 → 24' }, { id: 'firstCs', label: '最初の値から作る', detail: '12 × 2 → 24' }],
      [{ id: 'nextJava', label: '次の値から作る', detail: '27 × 2 → 54' }, { id: 'nextCs', label: '次の値から作る', detail: '27 × 2 → 54' }],
      [{ id: 'outJava', label: 'toList() の新しい一覧', detail: '[24, 54]', tone: 'success' }, { id: 'outCs', label: 'ToList() の新しい一覧', detail: '[24, 54]', tone: 'success' }],
    ],
    edges: [['source', 'java'], ['source', 'cs'], ['java', 'firstJava'], ['cs', 'firstCs'], ['firstJava', 'nextJava'], ['firstCs', 'nextCs'], ['nextJava', 'outJava'], ['nextCs', 'outCs']],
  },
  nullable: {
    summary: 'name が null なら、Java の条件式と C# の ?? は代わりの未入力を選び、浜辺が入っていればその浜辺を結果にします。',
    rows: [
      [{ id: 'null', label: 'name に値がない', detail: 'null' }, { id: 'name', label: 'name に値がある', detail: '浜辺' }],
      [{ id: 'checkNull', label: 'Java の name == null', detail: 'true' }, { id: 'checkName', label: 'Java の name == null', detail: 'false' }],
      [{ id: 'javaNull', label: '条件式が選ぶ値', detail: '未入力', tone: 'value' }, { id: 'javaName', label: '条件式が選ぶ値', detail: '浜辺', tone: 'value' }],
      [{ id: 'csNull', label: 'C# の ?? が選ぶ値', detail: '未入力', tone: 'success' }, { id: 'csName', label: 'C# の ?? が選ぶ値', detail: '浜辺', tone: 'success' }],
    ],
    edges: [['null', 'checkNull'], ['name', 'checkName'], ['checkNull', 'javaNull'], ['checkName', 'javaName'], ['javaNull', 'csNull'], ['javaName', 'csName']],
  },
  property: {
    summary: '27を書き込むときも読むときも、Java の setPrice・getPrice と C# の Price は決められた窓口を通り、値の検査や計算をそこに置けます。',
    rows: [
      [{ id: 'java', label: 'Java から 27 を渡す', detail: 'setPrice(27)' }, { id: 'cs', label: 'C# から 27 を渡す', detail: 'Price = 27' }],
      [{ id: 'writeJava', label: '書き込みの窓口', detail: 'setPrice の処理' }, { id: 'writeCs', label: '書き込みの窓口', detail: 'set の処理' }],
      [{ id: 'valueJava', label: '値を持つ場所', detail: '27', tone: 'value' }, { id: 'valueCs', label: '値を持つ場所', detail: '27', tone: 'value' }],
      [{ id: 'readJava', label: '読み取りの窓口', detail: 'getPrice()' }, { id: 'readCs', label: '読み取りの窓口', detail: 'Price の get' }],
      [{ id: 'outJava', label: '呼び出し元へ返す', detail: '27', tone: 'success' }, { id: 'outCs', label: '呼び出し元へ返す', detail: '27', tone: 'success' }],
    ],
    edges: [['java', 'writeJava'], ['cs', 'writeCs'], ['writeJava', 'valueJava'], ['writeCs', 'valueCs'], ['valueJava', 'readJava'], ['valueCs', 'readCs'], ['readJava', 'outJava'], ['readCs', 'outCs']],
  },
  inferred: {
    summary: '両言語の var count = 12 は整数型を決め、後から文字列の十二を代入しようとすると型が合わず実行前に止まります。',
    rows: [
      [{ id: 'source', label: 'Java と C# の var count = 12', detail: '右辺は整数の 12' }],
      [{ id: 'type', label: 'count の型が決まる', detail: 'int', tone: 'value' }],
      [{ id: 'assign', label: 'count = "十二" を試す', detail: '右辺は文字列' }],
      [{ id: 'check', label: '代入できるか確認', detail: '文字列 → int は合わない' }],
      [{ id: 'error', label: '実行前の結果', detail: 'エラー', tone: 'warning' }],
    ],
    edges: [['source', 'type'], ['type', 'assign'], ['assign', 'check'], ['check', 'error']],
  },
  exception: {
    summary: '例外が出たとき、C# は呼び出した場所を戻りながら対応する catch を探し、そこで回復します。Java の一部の例外には、さらに実行前の宣言の確認があります。',
    rows: [
      [{ id: 'java', label: 'Java の一部の例外', detail: '捕まえるか throws を宣言' }, { id: 'cs', label: 'C# の宣言', detail: 'throws の強制なし' }],
      [{ id: 'runJava', label: '確認を通って実行', detail: '呼び出した処理へ' }, { id: 'runCs', label: '実行', detail: '呼び出した処理へ' }],
      [{ id: 'throwJava', label: '処理中に例外が出る', detail: '呼び出した場所へ戻る', tone: 'warning' }, { id: 'throwCs', label: '処理中に例外が出る', detail: '呼び出した場所へ戻る', tone: 'warning' }],
      [{ id: 'catchJava', label: '対応する catch へ', detail: '回復の処理' }, { id: 'catchCs', label: '対応する catch へ', detail: '回復の処理' }],
    ],
    edges: [['java', 'runJava'], ['cs', 'runCs'], ['runJava', 'throwJava'], ['runCs', 'throwCs'], ['throwJava', 'catchJava'], ['throwCs', 'catchCs']],
  },
  generic: {
    summary: 'Java はコンパイル後に多くの型引数の区別を取り除きますが、C# は List<int> と List<string> の区別を実行中も保ちます。',
    rows: [
      [{ id: 'javaInt', label: 'Java の整数の一覧', detail: 'ArrayList<Integer>' }, { id: 'javaString', label: 'Java の文字列の一覧', detail: 'ArrayList<String>' }],
      [{ id: 'erase', label: 'コンパイル後の型消去', detail: '型引数の多くの区別を取り除く' }],
      [{ id: 'runtimeJava', label: '実行中の一覧の型', detail: 'どちらも ArrayList' }],
      [{ id: 'csInt', label: 'C# の整数の一覧', detail: 'List<int>', tone: 'value' }, { id: 'csString', label: 'C# の文字列の一覧', detail: 'List<string>', tone: 'reference' }],
      [{ id: 'runtimeInt', label: '実行中も区別する', detail: 'List<int>' }, { id: 'runtimeString', label: '実行中も区別する', detail: 'List<string>' }],
    ],
    edges: [['javaInt', 'erase'], ['javaString', 'erase'], ['erase', 'runtimeJava'], ['csInt', 'runtimeInt'], ['csString', 'runtimeString']],
  },
  repeated: {
    summary: '12と27に20以上の条件を組み立てると、Java の同じ Stream は1回使ったら終了し、C# の Where は取り出すたびに12と27を調べ直します。',
    rows: [
      [{ id: 'source', label: 'scores', detail: '[12, 27]', tone: 'value' }],
      [{ id: 'java', label: 'Java の Stream', detail: 'filter(x → x >= 20)' }, { id: 'cs', label: 'C# の Where', detail: 'x >= 20' }],
      [{ id: 'firstJava', label: '1 回目に取り出す', detail: '12 は除外 ／ 27 は採用' }, { id: 'firstCs', label: '1 回目に取り出す', detail: '12 は除外 ／ 27 は採用' }],
      [{ id: 'resultJava', label: '1 回目の結果', detail: '[27]', tone: 'success' }, { id: 'resultCs', label: '1 回目の結果', detail: '[27]', tone: 'success' }],
      [{ id: 'secondJava', label: '同じものをもう 1 回使う', detail: 'Stream は使用済み', tone: 'warning' }, { id: 'secondCs', label: '同じものをもう 1 回使う', detail: '12 → 27 を調べ直す' }],
      [{ id: 'secondResultCs', label: '2 回目の C# の結果', detail: '[27]', tone: 'success' }],
    ],
    edges: [['source', 'java'], ['source', 'cs'], ['java', 'firstJava'], ['cs', 'firstCs'], ['firstJava', 'resultJava'], ['firstCs', 'resultCs'], ['resultJava', 'secondJava'], ['resultCs', 'secondCs'], ['secondCs', 'secondResultCs']],
  },
  close: {
    summary: '波を読む入れ物は、Java の try-with-resources と C# の using 宣言で範囲に結び付き、通常の終了でも例外で出るときでも閉じられます。',
    rows: [
      [{ id: 'java', label: 'Java の try の範囲', detail: 'StringReader("波")' }, { id: 'cs', label: 'C# の using を含む範囲', detail: 'StringReader("波")' }],
      [{ id: 'readJava', label: '範囲の中で使う', detail: 'input は開いている' }, { id: 'readCs', label: '範囲の中で使う', detail: 'input は開いている' }],
      [{ id: 'exitJava', label: '範囲を出る', detail: '最後まで進む ／ 例外が出る' }, { id: 'exitCs', label: '範囲を出る', detail: '最後まで進む ／ 例外が出る' }],
      [{ id: 'closeJava', label: '自動で後片付け', detail: '閉じる処理へ' }, { id: 'closeCs', label: '自動で後片付け', detail: 'Dispose() へ' }],
      [{ id: 'outJava', label: '範囲の外', detail: '閉じた', tone: 'success' }, { id: 'outCs', label: '範囲の外', detail: '閉じた', tone: 'success' }],
    ],
    edges: [['java', 'readJava'], ['cs', 'readCs'], ['readJava', 'exitJava'], ['readCs', 'exitCs'], ['exitJava', 'closeJava'], ['exitCs', 'closeCs'], ['closeJava', 'outJava'], ['closeCs', 'outCs']],
  },
  fixed: {
    summary: '24を固定する const は実行前に値を決めます。実行時に決めるフィールドは readonly で受け取り、決めたあとの差し替えを止めます。',
    rows: [
      [{ id: 'known', label: '実行前に決まる 24', detail: '表の limit' }, { id: 'later', label: '実行時に決める値', detail: '作るときに受け取るフィールド' }],
      [{ id: 'const', label: 'C# の const', detail: '実行前に値を確認' }, { id: 'readonly', label: 'C# の readonly', detail: '作るときに値を決める' }],
      [{ id: 'constValue', label: '決まった値', detail: 'limit = 24', tone: 'value' }, { id: 'readonlyValue', label: '決まったフィールド', detail: '受け取った値', tone: 'value' }],
      [{ id: 'constStop', label: '後から代入を試す', detail: '変更できない', tone: 'warning' }, { id: 'readonlyStop', label: '作った後に差し替えを試す', detail: '変更できない', tone: 'warning' }],
    ],
    edges: [['known', 'const'], ['later', 'readonly'], ['const', 'constValue'], ['readonly', 'readonlyValue'], ['constValue', 'constStop'], ['readonlyValue', 'readonlyStop']],
  },
  equality: {
    summary: '別々の文字列がどちらも浜辺なら、Java の equals と C# の文字列の == は内容を比べて true を返します。',
    rows: [
      [{ id: 'a', label: '別々の文字列の片方', detail: '浜辺', tone: 'value' }, { id: 'b', label: '別々の文字列のもう片方', detail: '浜辺', tone: 'value' }],
      [{ id: 'java', label: 'Java の equals', detail: '内容へ進む' }, { id: 'cs', label: 'C# の文字列の ==', detail: '内容へ進む' }],
      [{ id: 'firstJava', label: '先頭の文字を比較', detail: '浜 と 浜 → 同じ' }, { id: 'firstCs', label: '先頭の文字を比較', detail: '浜 と 浜 → 同じ' }],
      [{ id: 'nextJava', label: '残りと長さを比較', detail: '辺 と 辺 ／ 2 文字ずつ' }, { id: 'nextCs', label: '残りと長さを比較', detail: '辺 と 辺 ／ 2 文字ずつ' }],
      [{ id: 'resultJava', label: '比較の結果', detail: 'true', tone: 'success' }, { id: 'resultCs', label: '比較の結果', detail: 'true', tone: 'success' }],
    ],
    edges: [['a', 'java'], ['b', 'java'], ['a', 'cs'], ['b', 'cs'], ['java', 'firstJava'], ['cs', 'firstCs'], ['firstJava', 'nextJava'], ['firstCs', 'nextCs'], ['nextJava', 'resultJava'], ['nextCs', 'resultCs']],
  },
} satisfies Record<string, ConceptDiagram>;
