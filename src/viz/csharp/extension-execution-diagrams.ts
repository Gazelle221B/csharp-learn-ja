import type { ConceptDiagram } from '../reference/concept-diagram';

export const extensionExecutionDiagrams = {
  trimShout: {
    summary: '空白を含む文字列を Trim してから Shout へ渡すと、空白を除いた文字列の後ろに感嘆符が付きます。',
    rows: [
      [{ id: 'input', label: '元の文字列', detail: '"  C# は楽しい  "', code: true }],
      [{ id: 'trim', label: 'Trim で前後の空白を除く', detail: '"C# は楽しい"', code: true }],
      [{ id: 'argument', label: 'Shout の s に入る', detail: '"C# は楽しい"', code: true }],
      [{ id: 'upper', label: 'ToUpper で大文字にする', detail: '"C# は楽しい"', code: true }],
      [{ id: 'result', label: '感嘆符を付けて返す', detail: 'C# は楽しい!', tone: 'success' }],
    ],
    edges: [['input', 'trim'], ['trim', 'argument'], ['argument', 'upper'], ['upper', 'result']],
  },
  joinNumbers: {
    summary: '整数配列の JoinToString は T を int として受け取り、各要素の間だけに区切りを挟みます。',
    rows: [
      [{ id: 'input', label: 'numbers', detail: '[3, 8, 1, 9, 4]', code: true }],
      [{ id: 'args', label: 'JoinToString<int> の引数', detail: 'source = numbers / separator = " / "', code: true }],
      [{ id: 'items', label: '取り出す順番', detail: '3 → 8 → 1 → 9 → 4' }],
      [{ id: 'between', label: '要素の間に区切り', detail: '3 | / | 8 | / | 1 | / | 9 | / | 4' }],
      [{ id: 'result', label: 'つないだ文字列', detail: '3 / 8 / 1 / 9 / 4', tone: 'success' }],
    ],
    edges: [['input', 'args'], ['args', 'items'], ['items', 'between'], ['between', 'result']],
  },
  joinNames: {
    summary: '同じ JoinToString でも、文字列のリストでは T が string になり、指定したカンマと空白で名前をつなぎます。',
    rows: [
      [{ id: 'input', label: 'names', detail: '["ann", "bob", "carol"]', code: true }],
      [{ id: 'args', label: 'JoinToString<string> の引数', detail: 'source = names / separator = ", "', code: true }],
      [{ id: 'items', label: '取り出す順番', detail: 'ann → bob → carol' }],
      [{ id: 'between', label: '要素の間に区切り', detail: 'ann | , | bob | , | carol' }],
      [{ id: 'result', label: 'つないだ文字列', detail: 'ann, bob, carol', tone: 'success' }],
    ],
    edges: [['input', 'args'], ['args', 'items'], ['items', 'between'], ['between', 'result']],
  },
  blockShout: {
    summary: 'extension ブロックの Shout は title を s として読み、大文字に変えたあと感嘆符を付け、元の前後の空白も残します。',
    rows: [
      [{ id: 'input', label: 'title.Shout()', detail: '"  c# 14 の新機能  "', code: true }],
      [{ id: 's', label: 'extension(string s)', detail: 's = title の文字列', code: true }],
      [{ id: 'upper', label: 's.ToUpper()', detail: '"  C# 14 の新機能  "', code: true }],
      [{ id: 'bang', label: '後ろに ! を付ける', detail: '"  C# 14 の新機能  !"', code: true }],
      [{ id: 'out', label: '返った文字列を表示', detail: '前後の空白も残る', tone: 'success' }],
    ],
    edges: [['input', 's'], ['s', 'upper'], ['upper', 'bang'], ['bang', 'out']],
  },
  repeat: {
    summary: 'Repeat の二つの呼び方は同じ引数に合流し、ab を3個つないだ ababab を返します。',
    rows: [
      [{ id: 'dot', label: '文字列に続ける', detail: '"ab".Repeat(3)', code: true }, { id: 'static', label: 'クラスから呼ぶ', detail: 'Repeat("ab", 3)', code: true }],
      [{ id: 'args', label: '同じ Repeat に入る', detail: 's = "ab" / times = 3', code: true }],
      [{ id: 'one', label: '1個目', detail: 'ab' }, { id: 'two', label: '2個目', detail: 'ab' }, { id: 'three', label: '3個目', detail: 'ab' }],
      [{ id: 'result', label: 'つないで返す', detail: 'ababab', tone: 'success' }],
    ],
    edges: [['dot', 'args'], ['static', 'args'], ['args', 'one'], ['args', 'two'], ['args', 'three'], ['one', 'result'], ['two', 'result'], ['three', 'result']],
  },
  fallback: {
    summary: 'nothing の null も最初の引数に入り、空かどうかを調べると代わりの文字列が選ばれます。',
    rows: [
      [{ id: 'receiver', label: 'nothing', detail: 'null', code: true }],
      [{ id: 'args', label: 'OrDefault の引数', detail: 's = null / fallback = "(なし)"', code: true }],
      [{ id: 'check', label: 'null または空か', detail: 'True', code: true }],
      [{ id: 'result', label: 'fallback を返す', detail: '(なし)', tone: 'success' }],
    ],
    edges: [['receiver', 'args'], ['args', 'check'], ['check', 'result']],
  },
  numberCount: {
    summary: 'numbers の要素を左から調べ、3 より大きい8、9、4のときだけ個数が増えて3になります。',
    rows: [
      [{ id: 'start', label: 'CountIf の開始', detail: 'count = 0', code: true }],
      [{ id: 'three', label: '3 > 3 は false', detail: 'count = 0', code: true }],
      [{ id: 'eight', label: '8 > 3 は true', detail: 'count = 1', code: true, tone: 'success' }],
      [{ id: 'one', label: '1 > 3 は false', detail: 'count = 1', code: true }],
      [{ id: 'nine', label: '9 > 3 は true', detail: 'count = 2', code: true, tone: 'success' }],
      [{ id: 'four', label: '4 > 3 は true', detail: 'count = 3 → 返す', code: true, tone: 'success' }],
    ],
    edges: [['start', 'three'], ['three', 'eight'], ['eight', 'one'], ['one', 'nine'], ['nine', 'four']],
  },
  nameCount: {
    summary: '同じ CountIf でも T が string になると、名前の文字数を調べて ann と bob の2個を数えます。',
    rows: [
      [{ id: 'source', label: 'names から渡る', detail: 'T = string / count = 0', code: true }],
      [{ id: 'ann', label: 'ann → 3文字', detail: 'true → count = 1', code: true, tone: 'success' }],
      [{ id: 'bob', label: 'bob → 3文字', detail: 'true → count = 2', code: true, tone: 'success' }],
      [{ id: 'carol', label: 'carol → 5文字', detail: 'false → count = 2', code: true }],
      [{ id: 'result', label: '数えた個数を返す', detail: '2', tone: 'success' }],
    ],
    edges: [['source', 'ann'], ['ann', 'bob'], ['bob', 'carol'], ['carol', 'result']],
  },
  priority: {
    summary: 'Hello の引数の有無によって、Greeter の中にあるメソッドか拡張メソッドかが選ばれます。',
    rows: [
      [{ id: 'empty', label: '引数なし', detail: 'greeter.Hello()', code: true }, { id: 'world', label: '引数あり', detail: 'greeter.Hello("世界")', code: true }],
      [{ id: 'found', label: 'Greeter の中で呼べる', detail: 'Hello()', code: true, tone: 'success' }, { id: 'missing', label: 'Greeter の中に無い', detail: 'Hello(string)', code: true }],
      [{ id: 'instance', label: '中のメソッドへ', detail: 'Greeter.Hello', code: true }, { id: 'extension', label: '拡張メソッドへ', detail: 'GreeterExtensions.Hello', code: true }],
      [{ id: 'out1', label: '表示する', detail: 'インスタンスメソッドの Hello' }, { id: 'out2', label: '表示する', detail: '拡張メソッドの Hello, 世界' }],
    ],
    edges: [['empty', 'found'], ['world', 'missing'], ['found', 'instance'], ['missing', 'extension'], ['instance', 'out1'], ['extension', 'out2']],
  },
  blank: {
    summary: 'IsBlank は受け取った文字列を毎回調べ、文字のある title では False、空白だけなら True を返します。',
    rows: [
      [{ id: 'title', label: 'title', detail: '"  c# 14 の新機能  "', code: true }, { id: 'spaces', label: '空白だけ', detail: '"   "', code: true }],
      [{ id: 's1', label: 's に入る', detail: '文字と空白', tone: 'value' }, { id: 's2', label: 's に入る', detail: '空白3個', tone: 'value' }],
      [{ id: 'check1', label: '空白だけか調べる', detail: '文字がある' }, { id: 'check2', label: '空白だけか調べる', detail: '文字がない' }],
      [{ id: 'false', label: 'IsBlank の答え', detail: 'False', code: true }, { id: 'true', label: 'IsBlank の答え', detail: 'True', code: true, tone: 'success' }],
    ],
    edges: [['title', 's1'], ['spaces', 's2'], ['s1', 'check1'], ['s2', 'check2'], ['check1', 'false'], ['check2', 'true']],
  },
  words: {
    summary: 'one two  three を空白で分けたあと、間にできる空文字列では個数を増やさず3語を数えます。',
    rows: [
      [{ id: 'text', label: 'text → s', detail: '"one two  three"', code: true }],
      [{ id: 'one', label: 'one', detail: 'count = 1', code: true }],
      [{ id: 'two', label: 'two', detail: 'count = 2', code: true }],
      [{ id: 'empty', label: '空白が2個続いた所', detail: '"" → count = 2', code: true }],
      [{ id: 'three', label: 'three', detail: 'count = 3', code: true }],
      [{ id: 'result', label: 'WordCount が返す', detail: '3', tone: 'success' }],
    ],
    edges: [['text', 'one'], ['one', 'two'], ['two', 'empty'], ['empty', 'three'], ['three', 'result']],
  },
  squares: {
    summary: 'int.Squares(4) は1から4までを順に二乗してリストに足し、1,4,9,16の並びを作ります。',
    rows: [
      [{ id: 'call', label: 'int.Squares(4)', detail: 'count = 4 / squares = []', code: true }],
      [{ id: 'one', label: 'i = 1 → 1 × 1', detail: '[1]', code: true }],
      [{ id: 'two', label: 'i = 2 → 2 × 2', detail: '[1, 4]', code: true }],
      [{ id: 'three', label: 'i = 3 → 3 × 3', detail: '[1, 4, 9]', code: true }],
      [{ id: 'four', label: 'i = 4 → 4 × 4', detail: '[1, 4, 9, 16]', code: true }],
      [{ id: 'join', label: '区切りを挟んで表示', detail: '1,4,9,16', tone: 'success' }],
    ],
    edges: [['call', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'four'], ['four', 'join']],
  },
  emptyList: {
    summary: '型名から読む Dash と、個々のリストを調べる IsEmpty では、値を取り出す相手が違います。',
    rows: [
      [{ id: 'type', label: '型名から読む', detail: 'string.Dash', code: true }, { id: 'empty', label: 'empty から読む', detail: 'List<int>\n[]', code: true }, { id: 'some', label: 'some から読む', detail: 'List<string>\n["x"]', code: true }],
      [{ id: 'constant', label: '決まった文字列', detail: '----' }, { id: 'zero', label: 'list.Count', detail: '0', code: true }, { id: 'one', label: 'list.Count', detail: '1', code: true }],
      [{ id: 'dash', label: '返す', detail: '----' }, { id: 'yes', label: '0 と等しい', detail: 'True', code: true, tone: 'success' }, { id: 'no', label: '0 と等しくない', detail: 'False', code: true }],
    ],
    edges: [['type', 'constant'], ['empty', 'zero'], ['some', 'one'], ['constant', 'dash'], ['zero', 'yes'], ['one', 'no']],
  },
  even: {
    summary: 'IsEven の演習では、4、7、0を2で割った余りと、期待する答えの対応を確かめます。',
    rows: [
      [{ id: 'four', label: '4', detail: 'IsEven' }, { id: 'seven', label: '7', detail: 'IsEven' }, { id: 'zero', label: '0', detail: 'IsEven' }],
      [{ id: 'r0', label: '2で割る余り', detail: '0' }, { id: 'r1', label: '2で割る余り', detail: '1' }, { id: 'r2', label: '2で割る余り', detail: '0' }],
      [{ id: 'yes1', label: '期待する答え', detail: 'True' }, { id: 'no', label: '期待する答え', detail: 'False' }, { id: 'yes2', label: '期待する答え', detail: 'True' }],
    ],
    edges: [['four', 'r0'], ['seven', 'r1'], ['zero', 'r2'], ['r0', 'yes1'], ['r1', 'no'], ['r2', 'yes2']],
  },
  truncate: {
    summary: 'Truncate(5) は5文字を境に分かれ、7文字のときだけ先頭5文字と省略の印を返します。',
    rows: [
      [{ id: 'long', label: '7文字', detail: 'こんにちは世界' }, { id: 'short', label: '2文字', detail: '短い' }, { id: 'exact', label: '5文字', detail: '12345' }],
      [{ id: 'cut', label: '5文字を超える', detail: 'こんにちは | 世界' }, { id: 'keep1', label: '5文字以下', detail: '短い' }, { id: 'keep2', label: '5文字以下', detail: '12345' }],
      [{ id: 'out1', label: '先頭5文字 + 印', detail: 'こんにちは...' }, { id: 'out2', label: 'そのまま返す', detail: '短い' }, { id: 'out3', label: 'そのまま返す', detail: '12345' }],
    ],
    edges: [['long', 'cut'], ['short', 'keep1'], ['exact', 'keep2'], ['cut', 'out1'], ['keep1', 'out2'], ['keep2', 'out3']],
  },
  palindrome: {
    summary: '回文の演習では両端から文字を対にして比べ、level は一致し、hello は最初の対で違います。',
    rows: [
      [{ id: 'level', label: 'level', detail: 'l e v e l' }, { id: 'hello', label: 'hello', detail: 'h e l l o' }, { id: 'empty', label: '空文字列', detail: '""', code: true }],
      [{ id: 'outer', label: '両端', detail: 'l = l' }, { id: 'different', label: '両端', detail: 'h ≠ o' }, { id: 'nothing', label: '比べる対', detail: '0組' }],
      [{ id: 'inner', label: '一つ内側', detail: 'e = e' }, { id: 'stop', label: '違いが見つかる', detail: 'ここで終わる' }, { id: 'complete', label: '違いが無い', detail: 'ここで終わる' }],
      [{ id: 'yes', label: '期待する答え', detail: 'True' }, { id: 'no', label: '期待する答え', detail: 'False' }, { id: 'yesEmpty', label: '期待する答え', detail: 'True' }],
    ],
    edges: [['level', 'outer'], ['hello', 'different'], ['empty', 'nothing'], ['outer', 'inner'], ['different', 'stop'], ['nothing', 'complete'], ['inner', 'yes'], ['stop', 'no'], ['complete', 'yesEmpty']],
  },
} satisfies Record<string, ConceptDiagram>;
