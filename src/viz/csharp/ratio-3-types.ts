import type { ConceptDiagram } from '../reference/concept-diagram';

export const enumDiagrams = {
  weekdayValue: {
    summary: '曜日を指定した変数には整数が入り、名前で表示すると Wednesday、数として取り出すと 2 になり、1 を足して戻すと Thursday になります。',
    rows: [
      [{ id: 'today', label: 'today に入れる', detail: 'Weekday.Wednesday' }],
      [{ id: 'inside', label: 'today の中身', detail: '2', tone: 'value' }],
      [{ id: 'name', label: '名前で表示', detail: 'Wednesday' }, { id: 'number', label: '(int)today', detail: '2' }],
      [{ id: 'add', label: '数に 1 を足す', detail: '2 + 1 → 3' }],
      [{ id: 'next', label: '(Weekday)3', detail: 'next の中身は 3', tone: 'value' }],
      [{ id: 'display', label: 'next を表示', detail: 'Thursday', tone: 'success' }],
    ],
    edges: [['today', 'inside'], ['inside', 'name'], ['inside', 'number'], ['number', 'add'], ['add', 'next'], ['next', 'display']],
  },
  undefinedValue: {
    summary: '42 は Weekday へ変換できますが、曜日の名前が対応していないため、表示は 42 になり、定義済みかの確認は False になります。',
    rows: [
      [{ id: 'input', label: '整数', detail: '42', tone: 'value' }],
      [{ id: 'cast', label: '(Weekday)42', detail: '変換は通る' }],
      [{ id: 'strange', label: 'strange の中身', detail: '42', tone: 'value' }],
      [{ id: 'print', label: '表示する', detail: '42' }, { id: 'check', label: '定義にあるか調べる', detail: 'Enum.IsDefined' }],
      [{ id: 'none', label: '対応する曜日の名前', detail: 'ない', tone: 'warning' }, { id: 'false', label: '確認結果', detail: 'False', tone: 'warning' }],
    ],
    edges: [['input', 'cast'], ['cast', 'strange'], ['strange', 'print'], ['strange', 'check'], ['print', 'none'], ['check', 'false']],
  },
  levelDefault: {
    summary: 'Level に 10・20・30 を割り当てても、default(Level) は 0 なので、Low とは異なり、どの項目の名前にも当てはまりません。',
    rows: [
      [{ id: 'explicit', label: '値を指定する', detail: 'Level : byte' }, { id: 'default', label: '値を指定しない', detail: 'default(Level)' }],
      [{ id: 'levels', label: '項目の整数', detail: 'Low 10 ／ Mid 20 ／ High 30', tone: 'value' }, { id: 'zero', label: '既定値', detail: '0', tone: 'value' }],
      [{ id: 'low', label: '先頭の項目', detail: 'Low は 10' }, { id: 'search', label: '0 に対応する名前', detail: '探す' }],
      [{ id: 'different', label: '10 と 0', detail: '異なる値' }, { id: 'missing', label: 'Low・Mid・High のどれか', detail: 'どれでもない', tone: 'warning' }],
    ],
    edges: [['explicit', 'levels'], ['default', 'zero'], ['levels', 'low'], ['zero', 'search'], ['low', 'different'], ['search', 'missing']],
  },
  sizeBranches: {
    summary: 'Small・Medium・Large がそれぞれ Price と Diameter に渡り、選ばれた枝から価格と直径が返って同じ行に表示されます。',
    rows: [
      [{ id: 'small', label: '1 回目の size', detail: 'Small' }, { id: 'medium', label: '2 回目の size', detail: 'Medium' }, { id: 'large', label: '3 回目の size', detail: 'Large' }],
      [{ id: 'ps', label: 'Price の枝', detail: 'Small → 300' }, { id: 'pm', label: 'Price の枝', detail: 'Medium → 400' }, { id: 'pl', label: 'Price の枝', detail: 'Large → 500' }],
      [{ id: 'ds', label: 'Diameter の枝', detail: 'Small → 18' }, { id: 'dm', label: 'Diameter の枝', detail: 'Medium → 24' }, { id: 'dl', label: 'Diameter の枝', detail: 'Large → 30' }],
      [{ id: 'os', label: '表示へ', detail: '300 円\n18 cm', tone: 'success' }, { id: 'om', label: '表示へ', detail: '400 円\n24 cm', tone: 'success' }, { id: 'ol', label: '表示へ', detail: '500 円\n30 cm', tone: 'success' }],
    ],
    edges: [['small', 'ps'], ['medium', 'pm'], ['large', 'pl'], ['ps', 'ds'], ['pm', 'dm'], ['pl', 'dl'], ['ds', 'os'], ['dm', 'om'], ['dl', 'ol']],
  },
  flagsChanges: {
    summary: 'Read と Write の桁を合わせて 011 を作り、Execute の桁を追加して 111 にし、Write の桁だけ取り除くと 101 が残ります。',
    rows: [
      [{ id: 'read', label: 'Read', detail: '001' }, { id: 'write', label: 'Write', detail: '010' }],
      [{ id: 'start', label: 'どちらかの 1 を残す |', detail: 'p = 011', tone: 'value' }],
      [{ id: 'include', label: '含むか確認', detail: 'Read → True\nExecute → False' }],
      [{ id: 'add', label: 'Execute を追加 |', detail: '011 | 100 → 111', tone: 'value' }],
      [{ id: 'remove', label: 'Write を取り除く & ~', detail: '111 → 101', tone: 'value' }],
      [{ id: 'end', label: '残る許可', detail: 'Read, Execute', tone: 'success' }],
    ],
    edges: [['read', 'start'], ['write', 'start'], ['start', 'include'], ['include', 'add'], ['add', 'remove'], ['remove', 'end']],
  },
  flagsMask: {
    summary: 'Write の桁だけを反転で 0 にし、111 と桁ごとに比べて両方が 1 の桁を残すと、Read と Execute の 101 になります。',
    rows: [
      [{ id: 'p', label: '取り除く前の p', detail: '111' }, { id: 'w', label: 'Write', detail: '010' }],
      [{ id: 'keep', label: 'p の下 3 桁', detail: '1　1　1' }, { id: 'inverse', label: '~Write の下 3 桁', detail: '1　0　1' }],
      [{ id: 'and', label: '& で両方が 1 の桁を残す', detail: '1&1　1&0　1&1' }],
      [{ id: 'result', label: '結果の下 3 桁', detail: '1　0　1', tone: 'value' }],
      [{ id: 'names', label: '1 が残る項目', detail: 'Execute ／ Read', tone: 'success' }],
    ],
    edges: [['p', 'keep'], ['w', 'inverse'], ['keep', 'and'], ['inverse', 'and'], ['and', 'result'], ['result', 'names']],
  },
  flagsCollision: {
    summary: 'Execute を 3 にすると、Read と Write を合わせた整数と Execute の整数がともに 3 になり、どちらを選んだか値から区別できません。',
    rows: [
      [{ id: 'pair', label: 'Read と Write を選ぶ', detail: '1 | 2' }, { id: 'single', label: 'Execute を 3 にした場合', detail: '3' }],
      [{ id: 'bitsA', label: '合成した下 3 桁', detail: '011' }, { id: 'bitsB', label: 'Execute の下 3 桁', detail: '011' }],
      [{ id: 'same', label: '同じ整数になる', detail: '3', tone: 'warning' }],
      [{ id: 'lost', label: '値だけで見分ける', detail: '区別できない', tone: 'warning' }],
    ],
    edges: [['pair', 'bitsA'], ['single', 'bitsB'], ['bitsA', 'same'], ['bitsB', 'same'], ['same', 'lost']],
  },
  parseGates: {
    summary: 'green と 1 は Green へ変換され、99 も変換は通りますが定義済みの確認で False になり、Purple は変換の時点で失敗します。',
    rows: [
      [{ id: 'name', label: '入力', detail: 'green ／ 1' }, { id: 'outside', label: '入力', detail: '99' }, { id: 'bad', label: '入力', detail: 'Purple' }],
      [{ id: 'parseName', label: '変換できたか', detail: 'True' }, { id: 'parseOutside', label: '変換できたか', detail: 'True' }, { id: 'parseBad', label: '変換できたか', detail: 'False', tone: 'warning' }],
      [{ id: 'valueName', label: '変換後', detail: 'Green' }, { id: 'valueOutside', label: '変換後', detail: '99' }, { id: 'failed', label: '変換失敗', detail: '表示へ', tone: 'warning' }],
      [{ id: 'definedName', label: '定義済みか', detail: 'True', tone: 'success' }, { id: 'definedOutside', label: '定義済みか', detail: 'False', tone: 'warning' }],
    ],
    edges: [['name', 'parseName'], ['outside', 'parseOutside'], ['bad', 'parseBad'], ['parseName', 'valueName'], ['parseOutside', 'valueOutside'], ['parseBad', 'failed'], ['valueName', 'definedName'], ['valueOutside', 'definedOutside']],
  },
} satisfies Record<string, ConceptDiagram>;

export const tupleDiagrams = {
  bookElements: {
    summary: 'book は文字列と整数を 1 組として持ち、Item1 を読むと C# 入門、Item2 を読むと 2800 が取り出されます。',
    rows: [
      [{ id: 'title', label: '1 番目に置く', detail: 'C# 入門' }, { id: 'price', label: '2 番目に置く', detail: '2800' }],
      [{ id: 'book', label: 'book の 1 組', detail: '(C# 入門, 2800)', tone: 'value' }],
      [{ id: 'first', label: 'book.Item1', detail: 'C# 入門' }, { id: 'second', label: 'book.Item2', detail: '2800' }],
      [{ id: 'print', label: '表示へ渡す', detail: 'C# 入門 / 2800', tone: 'success' }],
    ],
    edges: [['title', 'book'], ['price', 'book'], ['book', 'first'], ['book', 'second'], ['first', 'print'], ['second', 'print']],
  },
  namedElements: {
    summary: 'item の Title と Price はそれぞれ基礎ノートと 500 を指し、pen では元の変数 title と price の名前が要素名として引き継がれます。',
    rows: [
      [{ id: 'declared', label: '型の側で名前を付ける', detail: 'Title ／ Price' }, { id: 'inferred', label: '元の変数', detail: 'title = ペン\nprice = 120' }],
      [{ id: 'item', label: 'item', detail: '基礎ノート ／ 500', tone: 'value' }, { id: 'pen', label: 'pen', detail: '(title, price)', tone: 'value' }],
      [{ id: 'readItem', label: 'item.Title・item.Price', detail: '基礎ノート ／ 500' }, { id: 'readPen', label: 'pen.title・pen.price', detail: 'ペン ／ 120' }],
      [{ id: 'outputItem', label: '表示', detail: '基礎ノート は 500 円', tone: 'success' }, { id: 'outputPen', label: '表示', detail: 'ペン: 120', tone: 'success' }],
    ],
    edges: [['declared', 'item'], ['inferred', 'pen'], ['item', 'readItem'], ['pen', 'readPen'], ['readItem', 'outputItem'], ['readPen', 'outputPen']],
  },
  copiedPair: {
    summary: 'a の 1 と 2 を b にコピーしたあと b.X を 99 に変えても、a の X は 1 のまま残ります。',
    rows: [
      [{ id: 'a', label: 'a を作る', detail: 'X = 1 ／ Y = 2', tone: 'value' }],
      [{ id: 'copy', label: 'b = a', detail: '要素の値をコピー' }],
      [{ id: 'aBefore', label: 'a の値', detail: 'X = 1 ／ Y = 2', tone: 'value' }, { id: 'bBefore', label: 'b の値', detail: 'X = 1 ／ Y = 2', tone: 'value' }],
      [{ id: 'aKeep', label: 'a はそのまま', detail: '変更なし' }, { id: 'bChange', label: 'b.X を変える', detail: '1 → 99' }],
      [{ id: 'aAfter', label: 'a の結果', detail: '(1, 2)', tone: 'success' }, { id: 'bAfter', label: 'b の結果', detail: '(99, 2)', tone: 'success' }],
    ],
    edges: [['a', 'copy'], ['copy', 'aBefore'], ['copy', 'bBefore'], ['aBefore', 'aKeep'], ['bBefore', 'bChange'], ['aKeep', 'aAfter'], ['bChange', 'bAfter']],
  },
  analyzeValues: {
    summary: 'Analyze は 4・8・15・16・23・42 の合計 108 を 6 個で割り、平均 18 を求め、最小 4・最大 42・平均 18 の 1 組を返します。',
    rows: [
      [{ id: 'input', label: 'Analyze に渡す', detail: '4, 8, 15, 16, 23, 42' }],
      [{ id: 'initial', label: '調べる前', detail: '最小 4 ／ 最大 4 ／ 合計 0' }],
      [{ id: 'four', label: '4 を調べたあと', detail: '最小 4 ／ 最大 4 ／ 合計 4' }],
      [{ id: 'eight', label: '8 を調べたあと', detail: '最小 4 ／ 最大 8 ／ 合計 12' }],
      [{ id: 'fifteen', label: '15 を調べたあと', detail: '最小 4 ／ 最大 15 ／ 合計 27' }],
      [{ id: 'sixteen', label: '16 を調べたあと', detail: '最小 4 ／ 最大 16 ／ 合計 43' }],
      [{ id: 'twentythree', label: '23 を調べたあと', detail: '最小 4 ／ 最大 23 ／ 合計 66' }],
      [{ id: 'fortytwo', label: '42 を調べたあと', detail: '最小 4 ／ 最大 42 ／ 合計 108' }],
      [{ id: 'return', label: 'stats に返す 1 組', detail: 'Min 4 ／ Max 42 ／ Average 18', tone: 'success' }],
    ],
    edges: [['input', 'initial'], ['initial', 'four'], ['four', 'eight'], ['eight', 'fifteen'], ['fifteen', 'sixteen'], ['sixteen', 'twentythree'], ['twentythree', 'fortytwo'], ['fortytwo', 'return']],
  },
  discardValue: {
    summary: '3・9・5 の分析結果は 3 要素で返り、最初の 3 は min、次の 9 は max に入り、平均は _ で捨てられます。',
    rows: [
      [{ id: 'input', label: 'Analyze に渡す', detail: '3, 9, 5' }],
      [{ id: 'return', label: '戻るタプルの並び', detail: 'Min ／ Max ／ Average' }],
      [{ id: 'minimum', label: '1 番目', detail: '3', tone: 'value' }, { id: 'maximum', label: '2 番目', detail: '9', tone: 'value' }, { id: 'average', label: '3 番目', detail: '17 ÷ 3', tone: 'value' }],
      [{ id: 'min', label: 'min に入る', detail: '3' }, { id: 'max', label: 'max に入る', detail: '9' }, { id: 'discard', label: '_ で捨てる', detail: '保存しない' }],
      [{ id: 'print', label: '表示に使う 2 変数', detail: 'min=3, max=9', tone: 'success' }],
    ],
    edges: [['input', 'return'], ['return', 'minimum'], ['return', 'maximum'], ['return', 'average'], ['minimum', 'min'], ['maximum', 'max'], ['average', 'discard'], ['min', 'print'], ['max', 'print']],
  },
  fibonacci: {
    summary: '各回で current を表示してから、今の current と prev + current を先にそろえ、prev と current に同時に渡すため、1・1・2・3・5 と進みます。',
    rows: [
      [{ id: 'start', label: '開始時', detail: 'prev = 0 ／ current = 1' }],
      [{ id: 'one', label: '1 を表示 → 右辺をそろえる', detail: '(1, 0 + 1) → (1, 1)' }],
      [{ id: 'two', label: '1 を表示 → 右辺をそろえる', detail: '(1, 1 + 1) → (1, 2)' }],
      [{ id: 'three', label: '2 を表示 → 右辺をそろえる', detail: '(2, 1 + 2) → (2, 3)' }],
      [{ id: 'four', label: '3 を表示 → 右辺をそろえる', detail: '(3, 2 + 3) → (3, 5)' }],
      [{ id: 'five', label: '5 を表示 → 右辺をそろえる', detail: '(5, 3 + 5) → (5, 8)' }],
      [{ id: 'six', label: '8 を表示 → 右辺をそろえる', detail: '(8, 5 + 8) → (8, 13)' }],
      [{ id: 'seven', label: '13 を表示 → 右辺をそろえる', detail: '(13, 8 + 13) → (13, 21)' }],
      [{ id: 'eight', label: '21 を表示 → 最後の更新', detail: '(21, 13 + 21) → (21, 34)', tone: 'success' }],
    ],
    edges: [['start', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'four'], ['four', 'five'], ['five', 'six'], ['six', 'seven'], ['seven', 'eight']],
  },
  dictionarySplit: {
    summary: '辞書の Aki と 20 の組、Ben と 31 の組は、foreach の各回で name と age に分かれて表示に渡ります。',
    rows: [
      [{ id: 'aki', label: '1 回目の組', detail: 'Aki ／ 20' }, { id: 'ben', label: '2 回目の組', detail: 'Ben ／ 31' }],
      [{ id: 'splitA', label: '2 つに分解', detail: '名前 ／ 年齢' }, { id: 'splitB', label: '2 つに分解', detail: '名前 ／ 年齢' }],
      [{ id: 'nameA', label: 'name', detail: 'Aki' }, { id: 'ageA', label: 'age', detail: '20' }, { id: 'nameB', label: 'name', detail: 'Ben' }, { id: 'ageB', label: 'age', detail: '31' }],
      [{ id: 'printA', label: '1 回目の表示', detail: 'Aki: 20', tone: 'success' }, { id: 'printB', label: '2 回目の表示', detail: 'Ben: 31', tone: 'success' }],
    ],
    edges: [['aki', 'splitA'], ['ben', 'splitB'], ['splitA', 'nameA'], ['splitA', 'ageA'], ['splitB', 'nameB'], ['splitB', 'ageB'], ['nameA', 'printA'], ['ageA', 'printA'], ['nameB', 'printB'], ['ageB', 'printB']],
  },
  deconstructRoutes: {
    summary: 'Rect の幅 3 と高さ 4 は、2 個用の Deconstruct なら 2 変数へ、3 個用なら面積 12 も加えて 3 変数へ渡ります。',
    rows: [
      [{ id: 'rect', label: 'rect が持つ値', detail: 'Width = 3 ／ Height = 4', tone: 'reference' }],
      [{ id: 'two', label: '2 変数で受ける', detail: '(w, h)' }, { id: 'three', label: '3 変数で受ける', detail: '(width, height, area)' }],
      [{ id: 'methodTwo', label: '2 個用の Deconstruct', detail: 'w ← 3\nh ← 4' }, { id: 'methodThree', label: '3 個用の Deconstruct', detail: 'w ← 3\nh ← 4\narea ← 3 × 4' }],
      [{ id: 'outTwo', label: 'out で渡る', detail: '3 ／ 4' }, { id: 'outThree', label: 'out で渡る', detail: '3 ／ 4 ／ 12' }],
      [{ id: 'resultTwo', label: '表示', detail: '幅=3, 高さ=4', tone: 'success' }, { id: 'resultThree', label: '表示', detail: '面積=12', tone: 'success' }],
    ],
    edges: [['rect', 'two'], ['rect', 'three'], ['two', 'methodTwo'], ['three', 'methodThree'], ['methodTwo', 'outTwo'], ['methodThree', 'outThree'], ['outTwo', 'resultTwo'], ['outThree', 'resultThree']],
  },
} satisfies Record<string, ConceptDiagram>;

export const recordDiagrams = {
  personCreation: {
    summary: 'PersonRecord の引数 Aki と 20 は Name と Age に入り、読み取りや表示に使われますが、作成後の Age への代入は通りません。',
    rows: [
      [{ id: 'input', label: 'new で渡す', detail: 'Aki ／ 20' }],
      [{ id: 'create', label: 'PersonRecord を作る', detail: 'Name ← Aki\nAge ← 20' }],
      [{ id: 'name', label: 'a.Name', detail: 'Aki', tone: 'reference' }, { id: 'age', label: 'a.Age', detail: '20', tone: 'reference' }],
      [{ id: 'read', label: '値を読む', detail: 'Aki は 20 歳', tone: 'success' }, { id: 'write', label: '作成後に Age = 21', detail: 'コンパイルエラー', tone: 'warning' }],
    ],
    edges: [['input', 'create'], ['create', 'name'], ['create', 'age'], ['name', 'read'], ['age', 'read'], ['age', 'write']],
  },
  equality: {
    summary: '同じ Aki と 20 から別々に作ったデータでも、record は中身を比べて True、通常の class は指す相手が異なるため False になります。',
    rows: [
      [{ id: 'recordInput', label: 'PersonRecord', detail: 'Aki ／ 20' }, { id: 'classInput', label: 'PersonClass', detail: 'Aki ／ 20' }],
      [{ id: 'recordObjects', label: '別々に new する', detail: 'a と b' }, { id: 'classObjects', label: '別々に new する', detail: 'c と d' }],
      [{ id: 'recordContent', label: 'a・b の中身', detail: '両方とも Aki ／ 20' }, { id: 'classContent', label: 'c・d の中身', detail: '両方とも Aki ／ 20' }],
      [{ id: 'recordCompare', label: 'a == b が比べるもの', detail: '同じ型の中身' }, { id: 'classCompare', label: 'c == d が比べるもの', detail: '指している相手' }],
      [{ id: 'recordResult', label: '結果', detail: 'True', tone: 'success' }, { id: 'classResult', label: '結果', detail: 'False', tone: 'warning' }],
    ],
    edges: [['recordInput', 'recordObjects'], ['classInput', 'classObjects'], ['recordObjects', 'recordContent'], ['classObjects', 'classContent'], ['recordContent', 'recordCompare'], ['classContent', 'classCompare'], ['recordCompare', 'recordResult'], ['classCompare', 'classResult']],
  },
  bookCopies: {
    summary: 'sale と renamed はそれぞれ original から作られ、sale の価格 2000 は renamed に引き継がれず、renamed は元の著者を保って題名と価格だけが変わります。',
    rows: [
      [{ id: 'original', label: 'original', detail: '入門 C# ／ 山田 ／ 2800', tone: 'reference' }],
      [{ id: 'saleCopy', label: 'original からコピー', detail: 'sale 用' }, { id: 'renamedCopy', label: 'original からコピー', detail: 'renamed 用' }],
      [{ id: 'saleChange', label: '価格を差し替える', detail: '2800 → 2000' }, { id: 'renameChange', label: '題名と価格を差し替える', detail: '入門 C# → 入門 C# 第2版\n2800 → 3000' }],
      [{ id: 'sale', label: 'sale', detail: '入門 C#\n山田 ／ 2000', tone: 'reference' }, { id: 'renamed', label: 'renamed', detail: '入門 C# 第2版\n山田 ／ 3000', tone: 'reference' }],
      [{ id: 'compareSale', label: 'original と比較', detail: '価格が異なる' }, { id: 'compareRenamed', label: 'original と比較', detail: '題名・価格が異なる' }],
      [{ id: 'result', label: 'original == sale', detail: 'False', tone: 'success' }],
    ],
    edges: [['original', 'saleCopy'], ['original', 'renamedCopy'], ['saleCopy', 'saleChange'], ['renamedCopy', 'renameChange'], ['saleChange', 'sale'], ['renameChange', 'renamed'], ['sale', 'compareSale'], ['renamed', 'compareRenamed'], ['compareSale', 'result']],
  },
  bookDeconstruct: {
    summary: 'Book に並べた Title・Author・Price の順に値が取り出され、original の入門 C#・山田・2800 が title・author・price に入ります。',
    rows: [
      [{ id: 'original', label: 'original の Book', detail: '入門 C# ／ 山田 ／ 2800', tone: 'reference' }],
      [{ id: 'auto', label: '自動で作られる Deconstruct', detail: 'Title ／ Author ／ Price の順' }],
      [{ id: 'title', label: '1 番目 → title', detail: '入門 C#' }, { id: 'author', label: '2 番目 → author', detail: '山田' }, { id: 'price', label: '3 番目 → price', detail: '2800' }],
      [{ id: 'print', label: '表示へ渡す', detail: '入門 C# / 山田 / 2800', tone: 'success' }],
    ],
    edges: [['original', 'auto'], ['auto', 'title'], ['auto', 'author'], ['auto', 'price'], ['title', 'print'], ['author', 'print'], ['price', 'print']],
  },
  shelfSearch: {
    summary: '棚の original と sale に対して新しい Book を比較すると、価格 2000 の sale と全項目が一致するため Contains は True になります。',
    rows: [
      [{ id: 'query', label: '新しく作った検索対象', detail: '入門 C# ／ 山田 ／ 2000' }],
      [{ id: 'original', label: '棚の original と比較', detail: '入門 C# ／ 山田 ／ 2800' }, { id: 'sale', label: '棚の sale と比較', detail: '入門 C# ／ 山田 ／ 2000' }],
      [{ id: 'different', label: '価格', detail: '2000 ≠ 2800' }, { id: 'same', label: 'すべての項目', detail: '一致する' }],
      [{ id: 'no', label: 'original とは', detail: '等しくない' }, { id: 'yes', label: 'sale とは', detail: '等しい', tone: 'success' }],
      [{ id: 'contains', label: 'shelf.Contains の結果', detail: 'True', tone: 'success' }],
    ],
    edges: [['query', 'original'], ['query', 'sale'], ['original', 'different'], ['sale', 'same'], ['different', 'no'], ['same', 'yes'], ['yes', 'contains']],
  },
  sharedList: {
    summary: 'with は外側のレコードをコピーしても中のリストを複製しないため、元とコピーから同じリストを見ており、片方での追加が両方から見えます。',
    rows: [
      [{ id: 'original', label: '元のレコード', detail: 'List<int> を持つ' }],
      [{ id: 'copy', label: 'with で外側をコピー', detail: 'リストの参照をコピー' }],
      [{ id: 'old', label: '元の中の参照', detail: '同じリストへ' }, { id: 'new', label: 'コピーの中の参照', detail: '同じリストへ' }],
      [{ id: 'list', label: '共有する List<int>', detail: 'リストは 1 つ', tone: 'reference' }],
      [{ id: 'add', label: '片方から追加する', detail: 'このリストが変わる' }],
      [{ id: 'oldView', label: '元から見る', detail: '追加が見える' }, { id: 'newView', label: 'コピーから見る', detail: '追加が見える' }],
    ],
    edges: [['original', 'copy'], ['copy', 'old'], ['copy', 'new'], ['old', 'list'], ['new', 'list'], ['list', 'add'], ['add', 'oldView'], ['add', 'newView']],
  },
  pointChanges: {
    summary: '同じ値の Point を別々に作ると最初の比較は True で、p1.X を 10 に変えたあとの p1 は 10 と 2 を持ち、p2 は 1 と 2 を持ちます。',
    rows: [
      [{ id: 'p1', label: 'p1 を作る', detail: 'X = 1 ／ Y = 2' }, { id: 'p2', label: 'p2 を作る', detail: 'X = 1 ／ Y = 2' }],
      [{ id: 'equality', label: 'p1 == p2', detail: 'True' }],
      [{ id: 'before', label: '最初の p1 の表示', detail: 'Point { X = 1, Y = 2 }' }],
      [{ id: 'change', label: 'p1.X = 10', detail: 'p1 の X に代入' }],
      [{ id: 'changed', label: '変更後の p1', detail: 'X = 10 ／ Y = 2', tone: 'value' }, { id: 'kept', label: 'p2 の値', detail: 'X = 1 ／ Y = 2', tone: 'value' }],
      [{ id: 'after', label: '変更後の p1 の表示', detail: 'Point { X = 10, Y = 2 }', tone: 'success' }],
    ],
    edges: [['p1', 'equality'], ['p2', 'equality'], ['equality', 'before'], ['before', 'change'], ['change', 'changed'], ['change', 'kept'], ['changed', 'after']],
  },
  rectangleArea: {
    summary: 'Rectangle を作るとき渡した 3 と 4 が Width と Height に保存され、Area を読むとその 2 値の積 12 が表示へ渡ります。',
    rows: [
      [{ id: 'input', label: 'Rectangle に渡す', detail: '3 ／ 4' }],
      [{ id: 'width', label: 'Width', detail: '3', tone: 'reference' }, { id: 'height', label: 'Height', detail: '4', tone: 'reference' }],
      [{ id: 'read', label: 'rect.Area を読む', detail: 'Width × Height' }],
      [{ id: 'multiply', label: '保存した値で計算', detail: '3 × 4 → 12', tone: 'value' }],
      [{ id: 'print', label: '表示', detail: '面積 12', tone: 'success' }],
    ],
    edges: [['input', 'width'], ['input', 'height'], ['width', 'read'], ['height', 'read'], ['read', 'multiply'], ['multiply', 'print']],
  },
} satisfies Record<string, ConceptDiagram>;

export const moreEnumDiagrams = {
  enumerateDays: {
    summary: 'GetValues が返す曜日を foreach が順に取り出し、名前と整数を表示してから次の曜日に進みます。',
    rows: [
      [{ id: 'values', label: 'Enum.GetValues<Weekday>()', detail: '定義済みの 5 値' }],
      [{ id: 'first', label: '1 回目の d', detail: 'Monday → Monday=0' }],
      [{ id: 'second', label: '2 回目の d', detail: 'Tuesday → Tuesday=1' }],
      [{ id: 'third', label: '3 回目の d', detail: 'Wednesday → Wednesday=2' }],
      [{ id: 'fourth', label: '4 回目の d', detail: 'Thursday → Thursday=3' }],
      [{ id: 'fifth', label: '5 回目の d', detail: 'Friday → Friday=4' }],
      [{ id: 'end', label: '次の値がない', detail: 'foreach を抜ける' }],
      [{ id: 'newline', label: 'ループ後の WriteLine', detail: '改行する', tone: 'success' }],
    ],
    edges: [['values', 'first'], ['first', 'second'], ['second', 'third'], ['third', 'fourth'], ['fourth', 'fifth'], ['fifth', 'end'], ['end', 'newline']],
  },
  priceCallReturn: {
    summary: 'Medium の回では、Price から 400 が戻り、Diameter から 24 が戻ってから、両方の値を使った表示が実行されます。',
    rows: [
      [{ id: 'loop', label: '2 回目の size', detail: 'Medium' }],
      [{ id: 'price', label: 'Price(size) を呼ぶ', detail: 's ← Medium' }],
      [{ id: 'priceReturn', label: 'switch 式の Medium の枝', detail: '400 を返す', tone: 'value' }],
      [{ id: 'diameter', label: 'Diameter(size) を呼ぶ', detail: 's ← Medium' }],
      [{ id: 'diameterReturn', label: 'switch 文の Medium の枝', detail: '24 を返す', tone: 'value' }],
      [{ id: 'format', label: '戻った値をそろえる', detail: 'size Medium ／ 400 ／ 24' }],
      [{ id: 'print', label: 'WriteLine の表示', detail: 'Medium: 400 円, 直径 24 cm', tone: 'success' }],
    ],
    edges: [['loop', 'price'], ['price', 'priceReturn'], ['priceReturn', 'diameter'], ['diameter', 'diameterReturn'], ['diameterReturn', 'format'], ['format', 'print']],
  },
  fallbackRoutes: {
    summary: 'Small・Medium・Large のどれにも合わない値は、Price では例外を投げる枝へ、Diameter では 0 を返す枝へ進みます。',
    rows: [
      [{ id: 'input', label: '定義外の s が来た場合', detail: 'Small・Medium・Large 以外' }],
      [{ id: 'price', label: 'Price の switch 式', detail: '名前付きの枝を調べる' }, { id: 'diameter', label: 'Diameter の switch 文', detail: 'case を調べる' }],
      [{ id: 'noPrice', label: '合う枝がない', detail: '_ の枝へ' }, { id: 'noDiameter', label: '合う case がない', detail: 'default へ' }],
      [{ id: 'throw', label: 'throw', detail: '例外を投げる', tone: 'warning' }, { id: 'return', label: 'return', detail: '0 を返す', tone: 'value' }],
      [{ id: 'stop', label: 'Price の結果', detail: '価格は返らない' }, { id: 'zero', label: 'Diameter の結果', detail: '呼び出し元に 0 が届く' }],
    ],
    edges: [['input', 'price'], ['input', 'diameter'], ['price', 'noPrice'], ['diameter', 'noDiameter'], ['noPrice', 'throw'], ['noDiameter', 'return'], ['throw', 'stop'], ['return', 'zero']],
  },
  checkPermissionBits: {
    summary: 'p が 011 のとき、Read の 001 は含まれますが、Execute に必要な 100 の桁は立っていないので、2 つの HasFlag の結果が分かれます。',
    rows: [
      [{ id: 'p', label: '最初の p', detail: '011', tone: 'value' }],
      [{ id: 'read', label: 'Read を含むか', detail: '001 を調べる' }, { id: 'execute', label: 'Execute を含むか', detail: '100 を調べる' }],
      [{ id: 'readBits', label: '必要な桁', detail: '右端が 1' }, { id: 'executeBits', label: '必要な桁', detail: '右から 3 桁目が 1' }],
      [{ id: 'readMatch', label: 'p のその桁', detail: '1 → 含む' }, { id: 'executeMatch', label: 'p のその桁', detail: '0 → 含まない' }],
      [{ id: 'readResult', label: 'HasFlag の結果', detail: 'True', tone: 'success' }, { id: 'executeResult', label: 'HasFlag の結果', detail: 'False', tone: 'warning' }],
      [{ id: 'printRead', label: '表示', detail: '読める: True' }, { id: 'printExecute', label: '表示', detail: '実行できる: False' }],
    ],
    edges: [['p', 'read'], ['p', 'execute'], ['read', 'readBits'], ['execute', 'executeBits'], ['readBits', 'readMatch'], ['executeBits', 'executeMatch'], ['readMatch', 'readResult'], ['executeMatch', 'executeResult'], ['readResult', 'printRead'], ['executeResult', 'printExecute']],
  },
  allPermissions: {
    summary: 'All は Read・Write・Execute のそれぞれ異なる桁を順に合わせた 111 で、None はどの桁も選んでいない 000 です。',
    rows: [
      [{ id: 'read', label: 'Read', detail: '001' }, { id: 'none', label: 'None', detail: '000' }],
      [{ id: 'write', label: 'Write を合わせる', detail: '001 | 010' }, { id: 'noneBits', label: '選んでいる桁', detail: 'なし' }],
      [{ id: 'pair', label: '2 項目を合わせた値', detail: '011' }, { id: 'noneNumber', label: '整数としては', detail: '0' }],
      [{ id: 'execute', label: 'Execute も合わせる', detail: '011 | 100' }],
      [{ id: 'all', label: 'All の値', detail: '111 → 7', tone: 'value' }],
      [{ id: 'allBits', label: '選んでいる桁', detail: 'Read・Write・Execute', tone: 'success' }],
    ],
    edges: [['read', 'write'], ['none', 'noneBits'], ['write', 'pair'], ['noneBits', 'noneNumber'], ['pair', 'execute'], ['execute', 'all'], ['all', 'allBits']],
  },
  caseSensitiveParse: {
    summary: '同じ green でも、大文字小文字を区別しない TryParse は Green に変換し、既定の TryParse は名前が一致せず False を返します。',
    rows: [
      [{ id: 'input', label: '同じ入力文字列', detail: 'green' }],
      [{ id: 'ignore', label: 'ignoreCase: true', detail: '大文字小文字を区別しない' }, { id: 'default', label: '既定の呼び出し', detail: '大文字小文字を区別する' }],
      [{ id: 'same', label: 'Green と比較', detail: '一致する' }, { id: 'different', label: 'Green と比較', detail: '一致しない' }],
      [{ id: 'converted', label: '変換結果', detail: 'Green', tone: 'value' }, { id: 'failed', label: '変換結果', detail: '失敗', tone: 'warning' }],
      [{ id: 'true', label: '戻る bool', detail: 'True', tone: 'success' }, { id: 'false', label: '戻る bool', detail: 'False', tone: 'warning' }],
      [{ id: 'body', label: 'ループ内では', detail: 'if の中へ' }, { id: 'print', label: '最後の WriteLine', detail: 'False を表示' }],
    ],
    edges: [['input', 'ignore'], ['input', 'default'], ['ignore', 'same'], ['default', 'different'], ['same', 'converted'], ['different', 'failed'], ['converted', 'true'], ['failed', 'false'], ['true', 'body'], ['false', 'print']],
  },
  parseBranchFlow: {
    summary: 'Purple は変換できず else へ進み、99 は変換できるため if に入り、そこで初めて定義済みかを調べて False になります。',
    rows: [
      [{ id: 'purple', label: '入力', detail: 'Purple' }, { id: 'ninetyNine', label: '入力', detail: '99' }],
      [{ id: 'failed', label: '変換できたか', detail: 'False' }, { id: 'parsed', label: '変換できたか', detail: 'True' }],
      [{ id: 'else', label: 'else に進む', detail: 'IsDefined は呼ばない' }, { id: 'if', label: 'if の中に進む', detail: 'color は 99' }],
      [{ id: 'failure', label: '表示する値', detail: '変換できません', tone: 'warning' }, { id: 'check', label: '定義済みか調べる', detail: 'False', tone: 'warning' }],
      [{ id: 'nextA', label: '表示後', detail: '次の入力へ' }, { id: 'display', label: '表示する値', detail: '99 ／ 定義済み False' }],
      [{ id: 'nextB', label: '99 は最後の入力', detail: 'ループを抜ける' }],
    ],
    edges: [['purple', 'failed'], ['ninetyNine', 'parsed'], ['failed', 'else'], ['parsed', 'if'], ['else', 'failure'], ['if', 'check'], ['failure', 'nextA'], ['check', 'display'], ['display', 'nextB']],
  },
} satisfies Record<string, ConceptDiagram>;

export const moreTupleDiagrams = {
  compareElements: {
    summary: 'p と q の要素名は異なっても、1 番目どうしと 2 番目どうしの値がそれぞれ一致するため、タプルの比較は True になります。',
    rows: [
      [{ id: 'p', label: 'p', detail: '(1, 2)' }, { id: 'q', label: 'q', detail: '(First: 1, Second: 2)' }],
      [{ id: 'pFirst', label: 'p の 1 番目', detail: '1' }, { id: 'qFirst', label: 'q の 1 番目', detail: '1' }],
      [{ id: 'firstSame', label: '1 番目どうしを比較', detail: '1 == 1 → True' }],
      [{ id: 'pSecond', label: 'p の 2 番目', detail: '2' }, { id: 'qSecond', label: 'q の 2 番目', detail: '2' }],
      [{ id: 'secondSame', label: '2 番目どうしを比較', detail: '2 == 2 → True' }],
      [{ id: 'result', label: 'p == q', detail: 'True', tone: 'success' }],
    ],
    edges: [['p', 'pFirst'], ['q', 'qFirst'], ['pFirst', 'firstSame'], ['qFirst', 'firstSame'], ['firstSame', 'pSecond'], ['firstSame', 'qSecond'], ['pSecond', 'secondSame'], ['qSecond', 'secondSame'], ['secondSame', 'result']],
  },
  existingVariables: {
    summary: '10・20・30 の分析では合計 60 から平均 20 を求め、返ったタプルの最初の 2 値だけを、先に宣言した lo と hi に代入します。',
    rows: [
      [{ id: 'declared', label: '先に宣言する', detail: 'lo ／ hi' }],
      [{ id: 'input', label: 'Analyze に渡す', detail: '10, 20, 30' }],
      [{ id: 'sum', label: '集計する', detail: '最小 10 ／ 最大 30 ／ 合計 60' }],
      [{ id: 'return', label: '戻る 3 要素', detail: '10 ／ 30 ／ 20' }],
      [{ id: 'lo', label: 'lo に代入', detail: '10' }, { id: 'hi', label: 'hi に代入', detail: '30' }, { id: 'discard', label: '_', detail: '20 を捨てる' }],
      [{ id: 'print', label: '既存の変数を表示', detail: 'lo=10, hi=30', tone: 'success' }],
    ],
    edges: [['declared', 'input'], ['input', 'sum'], ['sum', 'return'], ['return', 'lo'], ['return', 'hi'], ['return', 'discard'], ['lo', 'print'], ['hi', 'print']],
  },
  elementCount: {
    summary: 'Analyze の戻り値は 3 要素なので、2 変数だけでは分解できず、使わない 3 番目にも _ という受け取り位置が必要です。',
    rows: [
      [{ id: 'return', label: 'Analyze の戻り値', detail: 'Min ／ Max ／ Average' }],
      [{ id: 'two', label: '2 変数で受ける場合', detail: '(a, b)' }, { id: 'three', label: '3 つの位置で受ける場合', detail: '(min, max, _)' }],
      [{ id: 'missing', label: 'Average の受け取り位置', detail: 'ない' }, { id: 'discard', label: 'Average の受け取り位置', detail: '_ がある' }],
      [{ id: 'mismatch', label: '要素数と位置の数', detail: '3 と 2' }, { id: 'match', label: '要素数と位置の数', detail: '3 と 3' }],
      [{ id: 'error', label: 'コンパイル時', detail: 'エラー', tone: 'warning' }, { id: 'ok', label: 'コンパイル時', detail: '分解できる', tone: 'success' }],
    ],
    edges: [['return', 'two'], ['return', 'three'], ['two', 'missing'], ['three', 'discard'], ['missing', 'mismatch'], ['discard', 'match'], ['mismatch', 'error'], ['match', 'ok']],
  },
  userDeconstruct: {
    summary: 'User の Chika と 28 は Deconstruct の out 引数へコピーされ、呼び出し側の userName と userAge に分かれて届きます。',
    rows: [
      [{ id: 'input', label: 'User に渡す', detail: 'Chika ／ 28' }],
      [{ id: 'properties', label: 'user に保存', detail: 'Name = Chika\nAge = 28', tone: 'reference' }],
      [{ id: 'split', label: '2 変数で分解する', detail: '(userName, userAge)' }],
      [{ id: 'name', label: 'Deconstruct の name', detail: 'Name から Chika' }, { id: 'age', label: 'Deconstruct の age', detail: 'Age から 28' }],
      [{ id: 'outName', label: 'out で userName へ', detail: 'Chika' }, { id: 'outAge', label: 'out で userAge へ', detail: '28' }],
      [{ id: 'print', label: '表示', detail: 'Chika (28)', tone: 'success' }],
    ],
    edges: [['input', 'properties'], ['properties', 'split'], ['split', 'name'], ['split', 'age'], ['name', 'outName'], ['age', 'outAge'], ['outName', 'print'], ['outAge', 'print']],
  },
} satisfies Record<string, ConceptDiagram>;

export const moreRecordDiagrams = {
  personDisplay: {
    summary: 'a を WriteLine に渡すと、自動で作られた ToString が型名と Name・Age の値を合わせた表示用の文字列を作ります。',
    rows: [
      [{ id: 'a', label: '表示へ渡す a', detail: 'PersonRecord', tone: 'reference' }],
      [{ id: 'toString', label: '表示用の ToString', detail: '自動で作られる' }],
      [{ id: 'type', label: '型名を読む', detail: 'PersonRecord' }],
      [{ id: 'name', label: 'Name を読む', detail: 'Aki' }, { id: 'age', label: 'Age を読む', detail: '20' }],
      [{ id: 'text', label: '文字列を組み立てる', detail: 'PersonRecord\n{ Name = Aki, Age = 20 }' }],
      [{ id: 'output', label: 'WriteLine', detail: '型名と中身を表示', tone: 'success' }],
    ],
    edges: [['a', 'toString'], ['toString', 'type'], ['type', 'name'], ['type', 'age'], ['name', 'text'], ['age', 'text'], ['text', 'output']],
  },
  referenceEquality: {
    summary: 'a と b は同じ中身を持つ別々の PersonRecord を指すため、中身の比較は True でも ReferenceEquals は False になります。',
    rows: [
      [{ id: 'a', label: '変数 a', detail: '1 回目の new' }, { id: 'b', label: '変数 b', detail: '2 回目の new' }],
      [{ id: 'first', label: '1 つ目の PersonRecord', detail: 'Aki ／ 20', tone: 'reference' }, { id: 'second', label: '2 つ目の PersonRecord', detail: 'Aki ／ 20', tone: 'reference' }],
      [{ id: 'content', label: '== で中身を比較', detail: 'Aki・20 が一致' }, { id: 'reference', label: '指す相手を比較', detail: 'ReferenceEquals' }],
      [{ id: 'same', label: '中身', detail: '同じ値' }, { id: 'different', label: '指す相手', detail: '別々' }],
      [{ id: 'true', label: 'a == b', detail: 'True', tone: 'success' }, { id: 'false', label: '参照が同じか', detail: 'False', tone: 'warning' }],
    ],
    edges: [['a', 'first'], ['b', 'second'], ['first', 'content'], ['second', 'content'], ['first', 'reference'], ['second', 'reference'], ['content', 'same'], ['reference', 'different'], ['same', 'true'], ['different', 'false']],
  },
  listComparison: {
    summary: 'レコードの比較でも List<int> はリスト自身の比較の決まりを使うため、同じ並びの整数を持っていても、別々のリストなら等しくなりません。',
    rows: [
      [{ id: 'left', label: '片方のレコード', detail: 'List<int> を持つ' }, { id: 'right', label: 'もう片方のレコード', detail: 'List<int> を持つ' }],
      [{ id: 'leftList', label: '片方のリスト', detail: '同じ並びの整数', tone: 'reference' }, { id: 'rightList', label: '別に作ったリスト', detail: '同じ並びの整数', tone: 'reference' }],
      [{ id: 'compare', label: 'リストの Equals を使う', detail: '指すリストを比較する' }],
      [{ id: 'identity', label: '同じリストを指すか', detail: '別々のリスト' }],
      [{ id: 'result', label: 'リストの比較結果', detail: 'False', tone: 'warning' }],
      [{ id: 'record', label: 'レコード全体の比較', detail: '等しくない', tone: 'warning' }],
    ],
    edges: [['left', 'leftList'], ['right', 'rightList'], ['leftList', 'compare'], ['rightList', 'compare'], ['compare', 'identity'], ['identity', 'result'], ['result', 'record']],
  },
  moneyCopy: {
    summary: 'money の金額 500 と通貨 JPY をコピーしたあと、more の金額だけを 800 に差し替えるため、2 つの Money は異なる金額を保ちます。',
    rows: [
      [{ id: 'money', label: '元の money', detail: '500 ／ JPY', tone: 'value' }],
      [{ id: 'keep', label: '元の値を保つ', detail: '読み取り専用' }, { id: 'copy', label: 'with でコピー', detail: '500 ／ JPY' }],
      [{ id: 'unchanged', label: 'money の金額', detail: '500' }, { id: 'amount', label: 'Amount を差し替える', detail: '500 → 800' }],
      [{ id: 'old', label: 'money の値', detail: '500 ／ JPY', tone: 'value' }, { id: 'more', label: '新しくできた more', detail: '800 ／ JPY', tone: 'value' }],
      [{ id: 'original', label: '元の money を読む', detail: '500 JPY' }, { id: 'changed', label: 'more を読む', detail: '800 JPY' }],
      [{ id: 'print', label: '2 つの値を表示', detail: '500 JPY → 800 JPY', tone: 'success' }],
    ],
    edges: [['money', 'keep'], ['money', 'copy'], ['keep', 'unchanged'], ['copy', 'amount'], ['unchanged', 'old'], ['amount', 'more'], ['old', 'original'], ['more', 'changed'], ['original', 'print'], ['changed', 'print']],
  },
  identityChoice: {
    summary: '同じ残高でも別の銀行口座は区別する必要があり、値を運ぶデータと違って、状態が変わっても同じ口座として追い続けます。',
    rows: [
      [{ id: 'first', label: '片方の銀行口座', detail: '残高を持つ' }, { id: 'second', label: '別の銀行口座', detail: '同じ残高を持つ' }],
      [{ id: 'whichFirst', label: 'どの口座か', detail: '片方の口座' }, { id: 'whichSecond', label: 'どの口座か', detail: '別の口座' }],
      [{ id: 'deposit', label: '片方で入出金', detail: '残高が変わる' }, { id: 'keep', label: 'もう片方', detail: '別の残高を持つ' }],
      [{ id: 'firstAfter', label: '入出金した後も', detail: '同じ口座として追う' }, { id: 'secondAfter', label: '口座どうしは', detail: '引き続き区別する' }],
      [{ id: 'class', label: 'class が向く理由', detail: '状態と、どの口座かが大事', tone: 'success' }],
    ],
    edges: [['first', 'whichFirst'], ['second', 'whichSecond'], ['whichFirst', 'deposit'], ['whichSecond', 'keep'], ['deposit', 'firstAfter'], ['keep', 'secondAfter'], ['firstAfter', 'class'], ['secondAfter', 'class']],
  },
} satisfies Record<string, ConceptDiagram>;
