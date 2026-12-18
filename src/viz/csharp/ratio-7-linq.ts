import type { ConceptDiagram } from '../reference/concept-diagram';

export const linqDiagrams = {
  groups: {
    summary: '学生を Class で振り分けると A 組には青木・上田・加藤が集まり、その点数 82・91・70 から人数 3 と平均 81.0 が求まります。',
    rows: [
      [{ id: 'input', label: '学生を順に読む', detail: '青木 A ／ 井上 B ／ 上田 A\n遠藤 C ／ 小川 B ／ 加藤 A' }],
      [{ id: 'key', label: 'Class を目印に振り分ける', detail: 'GroupBy(s => s.Class)' }],
      [{ id: 'a', label: 'Key = A', detail: '青木 82\n上田 91\n加藤 70', tone: 'value' }, { id: 'bc', label: 'Key = B ／ C', detail: 'B: 井上 64・小川 78\nC: 遠藤 55' }],
      [{ id: 'count', label: 'A の学生を数える', detail: 'Count() → 3' }, { id: 'average', label: 'A の点数で平均を求める', detail: '(82 + 91 + 70) ÷ 3' }, { id: 'others', label: 'B と C も数える', detail: 'B → 2 人 ／ C → 1 人' }],
      [{ id: 'result', label: 'Class と Average を表示', detail: 'A: 81.0', tone: 'success' }],
    ],
    edges: [['input', 'key'], ['key', 'a'], ['key', 'bc'], ['a', 'count'], ['bc', 'others'], ['a', 'average'], ['average', 'result']],
  },
  dictionary: {
    summary: '同じ社員一覧から辞書を二つ作ると、byId[102] は社員を返して Name を読み、nameById[103] は名前そのものを返します。',
    rows: [
      [{ id: 'staff', label: '元の社員一覧', detail: '101 山田 ／ 102 田村 ／ 103 中島' }],
      [{ id: 'whole', label: '番号をキーにする', detail: 'byId' }, { id: 'name', label: '番号と名前を選ぶ', detail: 'nameById' }],
      [{ id: 'key102', label: '102 で探す', detail: 'byId[102]' }, { id: 'key103', label: '103 で探す', detail: 'nameById[103]' }],
      [{ id: 'employee', label: '社員が見つかる', detail: 'Id = 102\nName = 田村' }, { id: 'text', label: '名前が見つかる', detail: '中島', tone: 'value' }],
      [{ id: 'read', label: 'Name を読んで表示', detail: '田村', tone: 'success' }, { id: 'print', label: 'そのまま表示', detail: '中島', tone: 'success' }],
    ],
    edges: [['staff', 'whole'], ['staff', 'name'], ['whole', 'key102'], ['name', 'key103'], ['key102', 'employee'], ['key103', 'text'], ['employee', 'read'], ['text', 'print']],
  },
  duplicate: {
    summary: '番号 1 の A と B を直接辞書へ入れるとキーの重複で止まり、先に番号ごとにまとめると番号 1 に二つの名前を残せます。',
    rows: [
      [{ id: 'input', label: '同じ番号の社員が 2 人', detail: '1: A ／ 1: B' }],
      [{ id: 'direct', label: '直接 ToDictionary', detail: '番号 → 社員' }, { id: 'group', label: '先に GroupBy', detail: 'Key = 1' }],
      [{ id: 'conflict', label: '同じキー 1 が重なる', detail: 'ArgumentException', tone: 'warning' }, { id: 'members', label: '1 のグループに集まる', detail: 'A・B' }],
      [{ id: 'caught', label: 'catch で表示', detail: 'キーが重複している' }, { id: 'saved', label: 'グループから辞書を作る', detail: '1 → 名前の並び [A, B]' }],
      [{ id: 'lookup', label: 'grouped[1] を読む', detail: 'A,B', tone: 'success' }],
    ],
    edges: [['input', 'direct'], ['input', 'group'], ['direct', 'conflict'], ['group', 'members'], ['conflict', 'caught'], ['members', 'saved'], ['saved', 'lookup']],
  },
  join: {
    summary: '顧客番号 1 の春子にはペンとノート、3 の秋子には定規が結び付き、注文がない番号 2 の夏男は GroupJoin のほうで 0 件として残ります。',
    rows: [
      [{ id: 'customers', label: '顧客', detail: '1 春子 ／ 2 夏男 ／ 3 秋子' }, { id: 'orders', label: '注文の顧客番号', detail: '1 ペン ／ 1 ノート ／ 3 定規' }],
      [{ id: 'match', label: '番号が同じものを探す', detail: 'Id と CustomerId' }],
      [{ id: 'one', label: '番号 1・3', detail: '相手の注文がある' }, { id: 'two', label: '番号 2', detail: '相手の注文がない' }],
      [{ id: 'pairs', label: 'Join で組を作る', detail: '春子: ペン\n春子: ノート\n秋子: 定規', tone: 'success' }, { id: 'empty', label: 'Join の結果', detail: '夏男の組はできない' }],
      [{ id: 'groups', label: 'GroupJoin で注文を集める', detail: '春子 [ペン, ノート]\n秋子 [定規]' }, { id: 'zero', label: 'GroupJoin の注文', detail: '夏男 []' }],
      [{ id: 'counts', label: '注文の個数を表示', detail: '春子: 2 件 ／ 秋子: 1 件' }, { id: 'keep', label: '空でも顧客は残る', detail: '夏男: 0 件', tone: 'success' }],
    ],
    edges: [['customers', 'match'], ['orders', 'match'], ['match', 'one'], ['match', 'two'], ['one', 'pairs'], ['two', 'empty'], ['pairs', 'groups'], ['empty', 'zero'], ['groups', 'counts'], ['zero', 'keep']],
  },
  flatten: {
    summary: '四つの配列を Select で取り出すと四つのまま残り、SelectMany では中の文字が順につながり、空の配列からは文字が増えません。',
    rows: [
      [{ id: 'rows', label: 'rows の 4 要素', detail: '[a, b] ／ [c] ／ [] ／ [d, e, f]' }],
      [{ id: 'select', label: 'Select', detail: '配列をそのまま返す' }, { id: 'many', label: 'SelectMany', detail: '配列の中を取り出す' }],
      [{ id: 'nested', label: '4 つの配列が残る', detail: 'Count() → 4', tone: 'success' }, { id: 'first', label: '最初の 2 配列をつなぐ', detail: 'a, b → a, b, c' }],
      [{ id: 'empty', label: '空の配列を通る', detail: 'a, b, c のまま' }],
      [{ id: 'last', label: '最後の配列をつなぐ', detail: 'a, b, c, d, e, f' }],
      [{ id: 'out', label: '6 文字を表示', detail: 'a,b,c,d,e,f', tone: 'success' }],
    ],
    edges: [['rows', 'select'], ['rows', 'many'], ['select', 'nested'], ['many', 'first'], ['first', 'empty'], ['empty', 'last'], ['last', 'out']],
  },
  products: {
    summary: '各数字に a と b の両方を結び付けると、1 から二つ、2 から二つの組ができ、SelectMany が四つを一列につなぎます。',
    rows: [
      [{ id: 'one', label: '最初の数字', detail: '1' }, { id: 'two', label: '次の数字', detail: '2' }],
      [{ id: 'ab1', label: 'a と b を両方使う', detail: '1a ／ 1b' }, { id: 'ab2', label: 'a と b を両方使う', detail: '2a ／ 2b' }],
      [{ id: 'flat', label: 'SelectMany でつなぐ', detail: '1a → 1b → 2a → 2b' }],
      [{ id: 'out', label: '空白で区切って表示', detail: '1a 1b 2a 2b', tone: 'success' }],
    ],
    edges: [['one', 'ab1'], ['two', 'ab2'], ['ab1', 'flat'], ['ab2', 'flat'], ['flat', 'out']],
  },
  zip: {
    summary: 'Zip は同じ位置の春と 15、夏と 28 を組にし、長さの違う数の並びでは相手がない 3 を組にせず、結果が 2 組になります。',
    rows: [
      [{ id: 'names', label: '季節の位置', detail: '0 春 ／ 1 夏 ／ 2 秋 ／ 3 冬' }, { id: 'temps', label: '気温の位置', detail: '0 15 ／ 1 28 ／ 2 17 ／ 3 5' }],
      [{ id: 'pairs', label: '同じ位置どうしを結ぶ', detail: '春: 15 ／ 夏: 28\n秋: 17 ／ 冬: 5', tone: 'success' }],
      [{ id: 'left', label: '長さが違う例の左側', detail: '[1, 2, 3]' }, { id: 'right', label: '右側', detail: '[10, 20]' }],
      [{ id: 'two', label: '作れる組', detail: '(1, 10) ／ (2, 20)' }, { id: 'unused', label: '3 に対応する相手', detail: 'なし → ここで打ち切る' }],
      [{ id: 'count', label: 'Count() で数える', detail: '2', tone: 'success' }],
    ],
    edges: [['names', 'pairs'], ['temps', 'pairs'], ['left', 'two'], ['right', 'two'], ['right', 'unused'], ['two', 'count']],
  },
  chunks: {
    summary: '1 から 7 の並びを Chunk(3) に渡すと、先頭から三つずつ取り出し、最後の 7 も一つだけの配列として残します。',
    rows: [
      [{ id: 'input', label: '元の並び', detail: '1 → 2 → 3 → 4 → 5 → 6 → 7' }],
      [{ id: 'first', label: '最初の 3 個', detail: '[1, 2, 3]' }],
      [{ id: 'second', label: '次の 3 個', detail: '[4, 5, 6]' }],
      [{ id: 'last', label: '残った 1 個', detail: '[7]' }],
      [{ id: 'out', label: '配列ごとに 1 行表示', detail: '1,2,3\n4,5,6\n7', tone: 'success' }],
    ],
    edges: [['input', 'first'], ['first', 'second'], ['second', 'last'], ['last', 'out']],
  },
  query: {
    summary: '二つの書き方はともに技術書を選んで 3000 円未満に絞り、2900 円の設計の考え方を 2400 円の入門 C# より先に並べます。',
    rows: [
      [{ id: 'input', label: '5 冊から技術書を選ぶ', detail: '入門 C# ／ LINQ 実践 ／ 設計の考え方' }],
      [{ id: 'query', label: 'q1 の where', detail: 'Category と Price を調べる' }, { id: 'methods', label: 'q2 の Where', detail: '同じ条件を調べる' }],
      [{ id: 'low1', label: '3000 円未満だけ残す', detail: '入門 C# 2400\n設計の考え方 2900' }, { id: 'low2', label: '3200 円の本を外す', detail: 'LINQ 実践' }],
      [{ id: 'sort', label: '高い順に並べる', detail: '2900 → 2400' }],
      [{ id: 'title', label: '題名を取り出す', detail: '設計の考え方 → 入門 C#' }],
      [{ id: 'out', label: 'q1 と q2 の同じ出力', detail: '設計の考え方, 入門 C#', tone: 'success' }],
    ],
    edges: [['input', 'query'], ['input', 'methods'], ['query', 'low1'], ['query', 'low2'], ['methods', 'low1'], ['methods', 'low2'], ['low1', 'sort'], ['sort', 'title'], ['title', 'out']],
  },
  totals: {
    summary: 'q3 は本を分類でまとめ、技術の 2400・3200・2900 を 8500 に足し、各分類の合計が高い順に表示します。',
    rows: [
      [{ id: 'tech', label: '技術の本', detail: '2400 + 3200 + 2900' }, { id: 'other', label: '実用と趣味の本', detail: '実用 1600 ／ 趣味 2800' }],
      [{ id: 'sum', label: 'let total で合計', detail: '技術 → 8500' }, { id: 'sums', label: '分類ごとの合計', detail: '実用 → 1600\n趣味 → 2800' }],
      [{ id: 'sort', label: 'total が高い順', detail: '8500 → 2800 → 1600' }],
      [{ id: 'out', label: '分類と合計を表示', detail: '技術: 8500\n趣味: 2800\n実用: 1600', tone: 'success' }],
    ],
    edges: [['tech', 'sum'], ['other', 'sums'], ['sum', 'sort'], ['sums', 'sort'], ['sort', 'out']],
  },
  enumeration: {
    summary: 'query は Max と Sum のたびに五つの数を二乗しますが、fixedList は保存時だけ二乗し、Count と Sum では保存した値を読みます。',
    rows: [
      [{ id: 'query', label: 'query の元の数', detail: '1・2・3・4・5' }, { id: 'list', label: 'fixedList の元の数', detail: '1・2・3・4・5' }],
      [{ id: 'max', label: 'Max() で二乗を計算', detail: '1・4・9・16・25\n実行回数 5' }, { id: 'save', label: 'ToList() で二乗を保存', detail: '[1, 4, 9, 16, 25]\n実行回数 5' }],
      [{ id: 'maxout', label: '最大値を表示', detail: '25' }, { id: 'count', label: '保存した値を数える', detail: 'Count → 5' }],
      [{ id: 'sum', label: 'Sum() で再び二乗を計算', detail: '1・4・9・16・25\n実行回数 10' }, { id: 'read', label: '保存した値を足す', detail: 'Sum() → 55' }],
      [{ id: 'sumout', label: '合計を表示', detail: '55' }, { id: 'five', label: '計算の実行回数', detail: '5 のまま', tone: 'success' }],
      [{ id: 'ten', label: '計算の実行回数', detail: '10', tone: 'warning' }],
    ],
    edges: [['query', 'max'], ['list', 'save'], ['max', 'maxout'], ['save', 'count'], ['maxout', 'sum'], ['count', 'read'], ['sum', 'sumout'], ['read', 'five'], ['sumout', 'ten']],
  },
  threshold: {
    summary: 'above を作るときの threshold は 3 ですが、値を取り出す前に 4 に変わるため、取り出すときは 5 だけが条件を通ります。',
    rows: [
      [{ id: 'initial', label: '条件を書くとき', detail: 'threshold = 3' }],
      [{ id: 'waiting', label: 'above が持つ条件', detail: 'n > threshold\nまだ値を取り出さない' }],
      [{ id: 'change', label: '取り出す前に変更', detail: 'threshold = 4', tone: 'value' }],
      [{ id: 'test', label: '1・2・3・4・5 を調べる', detail: 'n > 4' }],
      [{ id: 'out', label: '通った値だけ表示', detail: '5', tone: 'success' }],
    ],
    edges: [['initial', 'waiting'], ['waiting', 'change'], ['change', 'test'], ['test', 'out']],
  },
  zipPairs: {
    summary: "演習 2 では、ids の 103・101・102 と names の春・夏・秋が、番号の大きさではなく同じ位置どうしで組になります。余った冬は使われません。同じ組から作った辞書でキー 102 を引くと秋が返ります。",
    rows: [
      [{ id: "ids", label: "ids", detail: "103　101　102" }, { id: "names", label: "names", detail: "春　夏　秋　冬" }],
      [{ id: "p1", label: "1 番目の組", detail: "103 と 春" }, { id: "p2", label: "2 番目の組", detail: "101 と 夏" }, { id: "p3", label: "3 番目の組", detail: "102 と 秋" }],
      [{ id: "lines", label: "組ごとに 1 行。冬は余る", detail: "103=春\n101=夏\n102=秋", tone: "success" }],
      [{ id: "lookup", label: "同じ組で作った辞書のキー 102", detail: "秋", tone: "success" }],
    ],
    edges: [["ids", "p1"], ["ids", "p2"], ["ids", "p3"], ["names", "p1"], ["names", "p2"], ["names", "p3"], ["p1", "lines"], ["p2", "lines"], ["p3", "lines"], ["lines", "lookup"]],
  },
} satisfies Record<string, ConceptDiagram>;
