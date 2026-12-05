import type { ConceptDiagram } from './concept-diagram';

export const javascriptDiagrams = {
  division: {
    summary: '9を4で割ると JavaScript の / は2.25、C# の int 同士では2になり、C# でも片方を9.0にすると小数を含む2.25が得られます。',
    rows: [
      [{ id: 'values', label: '同じ 9 と 4' }],
      [{ id: 'js', label: 'JavaScript の /', detail: '9 / 4' }, { id: 'cs', label: 'C# の int 同士', detail: '9 / 4' }],
      [{ id: 'jsResult', label: '結果', detail: '2.25', tone: 'success' }, { id: 'csResult', label: '整数部分', detail: '2', tone: 'value' }],
      [{ id: 'trunc', label: '整数部分なら Math.trunc', detail: '2' }, { id: 'double', label: '小数までなら片方を変更', detail: '9.0 / 4' }],
      [{ id: 'result', label: 'C# の小数の結果', detail: '2.25', tone: 'success' }],
    ],
    edges: [['values', 'js'], ['values', 'cs'], ['js', 'jsResult'], ['cs', 'csResult'], ['jsResult', 'trunc'], ['csResult', 'double'], ['double', 'result']],
  },
  null: {
    summary: 'name が null のときは両言語の ?? が未記入を選び、?. は空白を取り除く呼び出しを飛ばして JavaScript では undefined、C# では null を返します。',
    rows: [
      [{ id: 'value', label: 'name = null', detail: '文字列がない' }],
      [{ id: 'fallback', label: '?? "未記入"', detail: '両言語とも代わりへ' }, { id: 'optional', label: '?. で呼び出す', detail: '名前があるか確認' }],
      [{ id: 'chosen', label: '選ばれた文字列', detail: '未記入', tone: 'success' }, { id: 'skip', label: '呼び出しを飛ばす', detail: 'trim / Trim は動かない' }],
      [{ id: 'js', label: 'JavaScript の結果', detail: 'undefined' }, { id: 'cs', label: 'C# の結果', detail: 'null' }],
    ],
    edges: [['value', 'fallback'], ['value', 'optional'], ['fallback', 'chosen'], ['optional', 'skip'], ['skip', 'js'], ['skip', 'cs']],
  },
  add: {
    summary: '4と9に13を追加すると JavaScript の push と C# の List の Add は末尾に13を置き、要素数は両方とも2から3になりますが、C# の配列の長さは固定です。',
    rows: [
      [{ id: 'js', label: 'JavaScript の items', detail: '[4, 9]' }, { id: 'cs', label: 'C# の List<int>', detail: '[4, 9]' }],
      [{ id: 'push', label: 'push(13)', detail: '末尾へ進む' }, { id: 'add', label: 'Add(13)', detail: '末尾へ進む' }],
      [{ id: 'jsNew', label: '追加後', detail: '[4, 9, 13]', tone: 'value' }, { id: 'csNew', label: '追加後', detail: '[4, 9, 13]', tone: 'value' }],
      [{ id: 'jsCount', label: 'length', detail: '2 → 3' }, { id: 'csCount', label: 'Count', detail: '2 → 3' }],
      [{ id: 'array', label: 'C# の int[] を選んだ場合', detail: '[4, 9] の長さは 2 で固定' }],
    ],
    edges: [['js', 'push'], ['cs', 'add'], ['push', 'jsNew'], ['add', 'csNew'], ['jsNew', 'jsCount'], ['csNew', 'csCount']],
  },
  filter: {
    summary: 'items の4と9に9以上の条件を当てると、JavaScript の filter と C# の Where は4を除き9を通し、C# は ToArray で結果の配列を保存します。',
    rows: [
      [{ id: 'source', label: 'items', detail: '[4, 9]', tone: 'value' }],
      [{ id: 'js', label: 'JavaScript の filter', detail: 'n >= 9' }, { id: 'cs', label: 'C# の Where', detail: 'n >= 9' }],
      [{ id: 'firstJs', label: '4 を調べる', detail: 'false → 通さない' }, { id: 'firstCs', label: '4 を調べる', detail: 'false → 通さない' }],
      [{ id: 'nextJs', label: '9 を調べる', detail: 'true → 通す' }, { id: 'nextCs', label: '9 を調べる', detail: 'true → 通す' }],
      [{ id: 'outJs', label: '配列を返す', detail: '[9]', tone: 'success' }, { id: 'outCs', label: 'ToArray() で配列化', detail: '[9]', tone: 'success' }],
    ],
    edges: [['source', 'js'], ['source', 'cs'], ['js', 'firstJs'], ['cs', 'firstCs'], ['firstJs', 'nextJs'], ['firstCs', 'nextCs'], ['nextJs', 'outJs'], ['nextCs', 'outCs']],
  },
  map: {
    summary: 'items の4と9を4倍すると、JavaScript の map と C# の Select は16と36を作り、元の4と9を残した新しい配列を返します。',
    rows: [
      [{ id: 'source', label: '元の items', detail: '[4, 9]', tone: 'value' }],
      [{ id: 'js', label: 'JavaScript の map', detail: 'n * 4' }, { id: 'cs', label: 'C# の Select', detail: 'n * 4' }],
      [{ id: 'firstJs', label: '最初の値', detail: '4 × 4 → 16' }, { id: 'firstCs', label: '最初の値', detail: '4 × 4 → 16' }],
      [{ id: 'nextJs', label: '次の値', detail: '9 × 4 → 36' }, { id: 'nextCs', label: '次の値', detail: '9 × 4 → 36' }],
      [{ id: 'outJs', label: '新しい配列', detail: '[16, 36]', tone: 'success' }, { id: 'outCs', label: 'ToArray() の新しい配列', detail: '[16, 36]', tone: 'success' }],
    ],
    edges: [['source', 'js'], ['source', 'cs'], ['js', 'firstJs'], ['cs', 'firstCs'], ['firstJs', 'nextJs'], ['firstCs', 'nextCs'], ['nextJs', 'outJs'], ['nextCs', 'outCs']],
  },
  missing: {
    summary: '封筒のキーがないとき JavaScript の Map.get は undefined を返し、C# の辞書では [] なら例外になり、TryGetValue なら false で見つからないことを伝えます。',
    rows: [
      [{ id: 'key', label: '封筒の値を探す', detail: 'そのキーがない場合' }],
      [{ id: 'js', label: 'JavaScript の get', detail: 'prices.get("封筒")' }, { id: 'cs', label: 'C# の []', detail: 'prices["封筒"]' }],
      [{ id: 'undefined', label: '見つからない結果', detail: 'undefined' }, { id: 'exception', label: '例外が出る', detail: '通常の読み取りは中断', tone: 'warning' }],
      [{ id: 'safe', label: 'C# で有無を確かめる', detail: 'TryGetValue' }],
      [{ id: 'false', label: '戻った bool を確認', detail: 'false → 値を使わない', tone: 'success' }],
    ],
    edges: [['key', 'js'], ['key', 'cs'], ['js', 'undefined'], ['cs', 'exception'], ['safe', 'false']],
  },
  tasks: {
    summary: '複数の作業のうち1件が先に失敗すると、Promise.all はその時点で失敗を伝え、Task.WhenAll は残りの作業が終わってから失敗を伝えます。',
    rows: [
      [{ id: 'jobs', label: '複数の作業を開始', detail: '先に失敗する作業 ／ 続く作業' }],
      [{ id: 'js', label: 'JavaScript の Promise.all' }, { id: 'cs', label: 'C# の Task.WhenAll' }],
      [{ id: 'failJs', label: '1 件が失敗', detail: 'すぐに失敗を伝える', tone: 'warning' }, { id: 'failCs', label: '1 件が失敗', detail: '残りが終わるのを待つ' }],
      [{ id: 'restJs', label: '残りの作業', detail: '終了するまで続く' }, { id: 'restCs', label: '残りの作業', detail: '終了する' }],
      [{ id: 'endCs', label: 'await の結果', detail: 'ここで失敗が伝わる', tone: 'warning' }],
    ],
    edges: [['jobs', 'js'], ['jobs', 'cs'], ['js', 'failJs'], ['cs', 'failCs'], ['failJs', 'restJs'], ['failCs', 'restCs'], ['restCs', 'endCs']],
  },
  shape: {
    summary: '形が似ているクラスでも C# の IPrintable への対応は宣言で確かめるため、Ticket : IPrintable と明示すると、その対応として扱えます。',
    rows: [
      [{ id: 'same', label: '必要な形が似ている', detail: 'クラスのメンバーを確認' }],
      [{ id: 'ts', label: 'TypeScript の interface', detail: '形で対応を確かめる' }, { id: 'cs', label: 'C# のインターフェース', detail: '対応の宣言を確かめる' }],
      [{ id: 'tsMatch', label: '必要な形がそろう', detail: '対応として扱える' }, { id: 'csMissing', label: '形だけがそろう', detail: '宣言が足りない', tone: 'warning' }],
      [{ id: 'declare', label: 'Ticket : IPrintable', detail: 'C# で対応を明示' }],
      [{ id: 'ready', label: '必要なメンバーも実装', detail: '対応として扱える', tone: 'success' }],
    ],
    edges: [['same', 'ts'], ['same', 'cs'], ['ts', 'tsMatch'], ['cs', 'csMissing'], ['csMissing', 'declare'], ['declare', 'ready']],
  },
  namespace: {
    summary: 'JavaScript の import は別ファイルを読み込む道へ進み、C# の using はプロジェクトで一緒にビルドする型の所属先を指定して短い名前で使う道へ進みます。',
    rows: [
      [{ id: 'js', label: 'JavaScript の import', detail: './ticket.js' }, { id: 'cs', label: 'C# の using', detail: 'Port.Booking' }],
      [{ id: 'file', label: '別ファイルを読み込む' }, { id: 'project', label: 'プロジェクトのファイル', detail: 'まとめてビルド' }],
      [{ id: 'execute', label: '読み込んだコードを実行' }, { id: 'type', label: '型の所属先を指定', detail: 'Port.Booking.Ticket' }],
      [{ id: 'jsUse', label: 'Ticket を使う' }, { id: 'csUse', label: '短い名前で使う', detail: 'Ticket', tone: 'success' }],
    ],
    edges: [['js', 'file'], ['cs', 'project'], ['file', 'execute'], ['project', 'type'], ['execute', 'jsUse'], ['type', 'csUse']],
  },
  inferred: {
    summary: '9から始めると JavaScript の変数は後で文字列も指せますが、C# の var count = 9 は int に決まり、文字列の代入は実行前に止まります。',
    rows: [
      [{ id: 'js', label: 'JavaScript の let count', detail: '9' }, { id: 'cs', label: 'C# の var count', detail: '9' }],
      [{ id: 'jsValue', label: '今の値', detail: '数値の 9' }, { id: 'csType', label: '変数の型を決める', detail: 'int', tone: 'value' }],
      [{ id: 'jsChange', label: '後から文字列を代入' }, { id: 'csChange', label: '後から文字列を代入' }],
      [{ id: 'jsEnd', label: 'JavaScript', detail: '文字列を持てる' }, { id: 'csEnd', label: 'C#', detail: '型が合わず実行前にエラー', tone: 'warning' }],
    ],
    edges: [['js', 'jsValue'], ['cs', 'csType'], ['jsValue', 'jsChange'], ['csType', 'csChange'], ['jsChange', 'jsEnd'], ['csChange', 'csEnd']],
  },
  lazy: {
    summary: 'JavaScript の filter は呼び出したときに配列を作り、C# の Where は条件を持って待ち、ToArray で取り出すときに各値を調べて配列を作ります。',
    rows: [
      [{ id: 'items', label: 'items の [4, 9]' }],
      [{ id: 'js', label: 'JavaScript の filter', detail: 'n >= 9' }, { id: 'cs', label: 'C# の Where', detail: 'n >= 9' }],
      [{ id: 'jsNow', label: 'その場で各値を調べる', detail: '4 ×　9 ○' }, { id: 'csWait', label: '条件を持って待つ', detail: 'まだ配列を保存しない' }],
      [{ id: 'jsSaved', label: '結果の配列を保存', detail: '[9]', tone: 'success' }, { id: 'csRead', label: 'ToArray() で取り出す', detail: '4 ×　9 ○' }],
      [{ id: 'csSaved', label: 'ここで配列を保存', detail: '[9]', tone: 'success' }],
    ],
    edges: [['items', 'js'], ['items', 'cs'], ['js', 'jsNow'], ['cs', 'csWait'], ['jsNow', 'jsSaved'], ['csWait', 'csRead'], ['csRead', 'csSaved']],
  },
} satisfies Record<string, ConceptDiagram>;
