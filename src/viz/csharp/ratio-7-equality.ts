import type { ConceptDiagram } from '../reference/concept-diagram';

export const equalityDiagrams = {
  strings: {
    summary: 'reference-equality.cs の s1 と s2 は別々に作った文字列でも文字が abc と一致するため == は True、同じ物かを調べる ReferenceEquals は False です。',
    rows: [
      [{ id: 'literal', label: 's1 を作る', detail: '"ab" + "c"' }, { id: 'new', label: 's2 を作る', detail: "new string(['a', 'b', 'c'])" }],
      [{ id: 'one', label: 's1 の文字', detail: 'a → b → c', tone: 'value' }, { id: 'two', label: 's2 の文字', detail: 'a → b → c', tone: 'value' }],
      [{ id: 'value', label: '== で文字を比べる', detail: '3 文字とも同じ' }, { id: 'reference', label: 'ReferenceEquals', detail: '別々に作った物' }],
      [{ id: 'true', label: 's1 == s2', detail: 'True', tone: 'success' }, { id: 'false', label: '同じ物を指すか', detail: 'False' }],
    ],
    edges: [['literal', 'one'], ['new', 'two'], ['one', 'value'], ['two', 'value'], ['one', 'reference'], ['two', 'reference'], ['value', 'true'], ['reference', 'false']],
  },
  fields: {
    summary: 'Pair(1, 2) を二つ作った例では、既定の Equals が X と Y をそれぞれ比べ、どちらも一致するので True になります。',
    rows: [
      [{ id: 'p', label: 'p の値', detail: 'X = 1 ／ Y = 2' }, { id: 'q', label: 'q の値', detail: 'X = 1 ／ Y = 2' }],
      [{ id: 'equals', label: 'p.Equals(q)', detail: 'Pair の全フィールドを比べる' }],
      [{ id: 'x', label: 'X を比較', detail: '1 == 1 → True' }, { id: 'y', label: 'Y を比較', detail: '2 == 2 → True' }],
      [{ id: 'both', label: '両方一致', detail: 'True かつ True' }],
      [{ id: 'out', label: 'p.Equals(q) の表示', detail: 'True', tone: 'success' }],
    ],
    edges: [['p', 'equals'], ['q', 'equals'], ['equals', 'x'], ['equals', 'y'], ['x', 'both'], ['y', 'both'], ['both', 'out']],
  },
  badHash: {
    summary: 'BadKey(1) 同士は Equals で等しくても、GetHashCode がそろう保証がないため、HashSet が保存先と違う候補を探して見落とすことがあります。',
    rows: [
      [{ id: 'stored', label: 'set1 に入れた物', detail: 'BadKey(1)' }, { id: 'search', label: 'Contains へ渡す物', detail: '別の BadKey(1)' }],
      [{ id: 'id1', label: '比べる中身', detail: 'Id = 1' }, { id: 'id2', label: '比べる中身', detail: 'Id = 1' }],
      [{ id: 'equals', label: '直接 Equals で比べる', detail: '1 == 1 → True' }],
      [{ id: 'hash', label: 'HashSet は先に探す候補を絞る', detail: 'GetHashCode は上書きなし' }],
      [{ id: 'miss', label: '違う候補を探すことがある', detail: 'Equals の前に見落とす', tone: 'warning' }],
      [{ id: 'out', label: 'Contains の問題', detail: '等しい物を見つけられないことがある', tone: 'warning' }],
    ],
    edges: [['stored', 'id1'], ['search', 'id2'], ['id1', 'equals'], ['id2', 'equals'], ['equals', 'hash'], ['hash', 'miss'], ['miss', 'out']],
  },
  goodHash: {
    summary: 'GoodKey(1) は保存時も検索時も Id から同じハッシュコードを計算し、同じ候補に進んで Equals で一致を確かめます。',
    rows: [
      [{ id: 'stored', label: 'set2 に保存', detail: 'GoodKey(1)' }, { id: 'search', label: 'Contains で探す', detail: '別の GoodKey(1)' }],
      [{ id: 'hash1', label: '保存時の GetHashCode', detail: 'Id の 1 から計算' }, { id: 'hash2', label: '検索時の GetHashCode', detail: 'Id の 1 から計算' }],
      [{ id: 'candidate', label: '同じ候補を探す', detail: '同じ Id → 同じハッシュコード' }],
      [{ id: 'equals', label: '候補を Equals で比較', detail: 'Id の 1 と 1 が一致' }],
      [{ id: 'found', label: '集合に含まれる', detail: 'True', tone: 'success' }],
    ],
    edges: [['stored', 'hash1'], ['search', 'hash2'], ['hash1', 'candidate'], ['hash2', 'candidate'], ['candidate', 'equals'], ['equals', 'found']],
  },
  version: {
    summary: 'Version2 の a == b は Equals に進み、Major と Minor を比べるので True、a と c は Major が違うため等しくありません。',
    rows: [
      [{ id: 'ab', label: 'a == b', detail: 'a: (1, 4) ／ b: (1, 4)' }, { id: 'ac', label: 'a != c', detail: 'a: (1, 4) ／ c: (2, 0)' }],
      [{ id: 'left1', label: '左辺は null か', detail: 'a は null ではない' }, { id: 'left2', label: 'まず a == c を調べる', detail: 'a は null ではない' }],
      [{ id: 'equals1', label: 'Equals(b) へ進む', detail: 'b も null ではない' }, { id: 'equals2', label: 'Equals(c) へ進む', detail: 'c も null ではない' }],
      [{ id: 'values1', label: 'Major と Minor を比較', detail: '1 == 1 ／ 4 == 4' }, { id: 'values2', label: 'Major を比較', detail: '1 == 2 → False' }],
      [{ id: 'equal', label: 'a == b の結果', detail: 'True', tone: 'success' }, { id: 'unequal', label: 'a == c の結果', detail: 'False' }],
      [{ id: 'not', label: '!= は == の結果を反転', detail: 'a != c → True', tone: 'success' }],
    ],
    edges: [['ab', 'left1'], ['ac', 'left2'], ['left1', 'equals1'], ['left2', 'equals2'], ['equals1', 'values1'], ['equals2', 'values2'], ['values1', 'equal'], ['values2', 'unequal'], ['unequal', 'not']],
  },
  versionLookup: {
    summary: 'a だけを保存した集合や辞書でも b の値 (1, 4) から同じ候補へ進めるため、Contains(b) は True、counts[b] は 10 を返します。',
    rows: [
      [{ id: 'set', label: 'seen に a を保存', detail: 'a = (1, 4)' }, { id: 'dict', label: 'counts に保存', detail: 'a → 10' }],
      [{ id: 'b1', label: '別の物 b で探す', detail: '(1, 4)' }, { id: 'b2', label: 'キー b で探す', detail: '(1, 4)' }],
      [{ id: 'hash1', label: 'Major と Minor から計算', detail: 'HashCode.Combine(1, 4)' }, { id: 'hash2', label: 'Major と Minor から計算', detail: 'HashCode.Combine(1, 4)' }],
      [{ id: 'eq1', label: '同じ候補で Equals', detail: 'a と b の値が一致' }, { id: 'eq2', label: '同じ候補で Equals', detail: 'a と b の値が一致' }],
      [{ id: 'found', label: 'seen.Contains(b)', detail: 'True', tone: 'success' }, { id: 'value', label: 'counts[b]', detail: '10', tone: 'success' }],
    ],
    edges: [['set', 'b1'], ['dict', 'b2'], ['b1', 'hash1'], ['b2', 'hash2'], ['hash1', 'eq1'], ['hash2', 'eq2'], ['eq1', 'found'], ['eq2', 'value']],
  },
  nullComparison: {
    summary: 'a == none では左辺 a が null でないため Equals(null) に進み、other is not null が False になって値を読む前に False を返します。',
    rows: [
      [{ id: 'input', label: 'a == none', detail: 'a = (1, 4) ／ none = null' }],
      [{ id: 'left', label: 'left is null', detail: 'False' }],
      [{ id: 'call', label: 'left.Equals(right) を呼ぶ', detail: 'a.Equals(null)' }],
      [{ id: 'other', label: 'other is not null', detail: 'False' }],
      [{ id: 'stop', label: '&& の後ろは調べない', detail: 'null の Major・Minor を読まない' }],
      [{ id: 'out', label: 'a == null の表示', detail: 'False', tone: 'success' }],
    ],
    edges: [['input', 'left'], ['left', 'call'], ['call', 'other'], ['other', 'stop'], ['stop', 'out']],
  },
  addition: {
    summary: 'Vec の足し算と引き算は X と Y を別々に計算して新しい値を作り、a + b は (4, 7)、b - a は (2, 3) になります。',
    rows: [
      [{ id: 'a', label: 'a の成分', detail: 'X = 1 ／ Y = 2' }, { id: 'b', label: 'b の成分', detail: 'X = 3 ／ Y = 5' }],
      [{ id: 'plus', label: 'a + b', detail: 'operator +' }, { id: 'minus', label: 'b - a', detail: 'operator -' }],
      [{ id: 'xplus', label: 'X を足す', detail: '1 + 3 → 4' }, { id: 'xminus', label: 'X を引く', detail: '3 - 1 → 2' }],
      [{ id: 'yplus', label: 'Y を足す', detail: '2 + 5 → 7' }, { id: 'yminus', label: 'Y を引く', detail: '5 - 2 → 3' }],
      [{ id: 'sum', label: '新しい Vec', detail: '(4, 7)', tone: 'success' }, { id: 'difference', label: '新しい Vec', detail: '(2, 3)', tone: 'success' }],
    ],
    edges: [['a', 'plus'], ['b', 'plus'], ['b', 'minus'], ['a', 'minus'], ['plus', 'xplus'], ['minus', 'xminus'], ['xplus', 'yplus'], ['xminus', 'yminus'], ['yplus', 'sum'], ['yminus', 'difference']],
  },
  multiplication: {
    summary: 'a * 3 は各成分を三倍にし、3 * a も定義した演算子から同じ計算を呼ぶため (3, 6) となり、-a は両成分の符号を反転します。',
    rows: [
      [{ id: 'left', label: 'a * 3', detail: 'a = (1, 2)' }, { id: 'right', label: '3 * a', detail: 'a = (1, 2)' }],
      [{ id: 'multiply', label: 'Vec と int の演算子', detail: '1 × 3 ／ 2 × 3' }, { id: 'forward', label: 'int と Vec の演算子', detail: 'v * k に任せる' }],
      [{ id: 'one', label: '新しい Vec', detail: '(3, 6)', tone: 'success' }, { id: 'two', label: '同じ計算の結果', detail: '(3, 6)', tone: 'success' }],
      [{ id: 'negative', label: '-a の単項演算子', detail: '-(1) ／ -(2)' }],
      [{ id: 'out', label: '符号を反転した Vec', detail: '(-1, -2)', tone: 'success' }],
    ],
    edges: [['left', 'multiply'], ['right', 'forward'], ['multiply', 'one'], ['forward', 'two'], ['negative', 'out']],
  },
  conversion: {
    summary: 'タプル (4, 3) は暗黙の変換で Vec になり、明示的な double への変換では 4² + 3² の平方根から長さ 5 を求めます。',
    rows: [
      [{ id: 'tuple', label: '代入するタプル', detail: '(4, 3)' }],
      [{ id: 'implicit', label: 'implicit operator Vec', detail: 'X と Y を受け渡す' }],
      [{ id: 'vec', label: 'fromTuple の中身', detail: 'Vec(4, 3)' }],
      [{ id: 'cast', label: '(double)fromTuple', detail: 'explicit operator double' }],
      [{ id: 'square', label: '長さの計算', detail: '4 × 4 + 3 × 3 → 25' }],
      [{ id: 'out', label: '25 の平方根を表示', detail: '長さ: 5', tone: 'success' }],
    ],
    edges: [['tuple', 'implicit'], ['implicit', 'vec'], ['vec', 'cast'], ['cast', 'square'], ['square', 'out']],
  },
  scores: {
    summary: 'scores["Aki"] += 5 は get で 80 を読み、5 を足して set へ 85 を渡すため Aki の点数だけが更新され、未登録の Chika は 0 を返します。',
    rows: [
      [{ id: 'initial', label: '最初に set で保存', detail: 'Aki → 80 ／ Ben → 65' }],
      [{ id: 'get', label: 'Aki の get', detail: '80 を読む' }],
      [{ id: 'add', label: '+= 5 の計算', detail: '80 + 5 → 85' }],
      [{ id: 'set', label: 'Aki の set', detail: '85 を書き戻す' }],
      [{ id: 'registered', label: '登録した名前を読む', detail: 'Aki → 85 ／ Ben → 65', tone: 'success' }, { id: 'missing', label: '未登録の名前を読む', detail: 'Chika → 0', tone: 'success' }],
    ],
    edges: [['initial', 'get'], ['get', 'add'], ['add', 'set'], ['set', 'registered'], ['set', 'missing']],
  },
  week: {
    summary: 'Week の Length は 7 なので、week[0] は先頭の月を読み、week[^1] は 7 - 1 の位置 6 から最後の日を読みます。',
    rows: [
      [{ id: 'days', label: 'Week の 7 要素', detail: '月 → 火 → 水 → 木 → 金 → 土 → 日' }],
      [{ id: 'first', label: 'week[0]', detail: '先頭から指定' }, { id: 'last', label: 'week[^1]', detail: '末尾から 1 個目' }],
      [{ id: 'zero', label: 'そのままの添字', detail: '0' }, { id: 'length', label: 'Length から計算', detail: '7 - 1 → 6' }],
      [{ id: 'get0', label: 'this[int index] の get', detail: '_days[0]' }, { id: 'get6', label: 'this[int index] の get', detail: '_days[6]' }],
      [{ id: 'mon', label: '先頭を表示', detail: '月', tone: 'success' }, { id: 'sun', label: '最後を表示', detail: '日', tone: 'success' }],
    ],
    edges: [['days', 'first'], ['days', 'last'], ['first', 'zero'], ['last', 'length'], ['zero', 'get0'], ['length', 'get6'], ['get0', 'mon'], ['get6', 'sun']],
  },
} satisfies Record<string, ConceptDiagram>;
