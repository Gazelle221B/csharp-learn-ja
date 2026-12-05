import type { ConceptDiagram } from './concept-diagram';

export const pythonDiagrams = {
  positiveDivision: {
    summary: '7を4で割ると Python の / と C# の7.0 / 4は1.75になり、Python の int(7 / 4) と C# の7 / 4は小数部分を捨てた1になります。',
    rows: [
      [{ id: 'source', label: '同じ 7 と 4' }],
      [{ id: 'py', label: 'Python の /', detail: '7 / 4' }, { id: 'cs', label: 'C# の小数の /', detail: '7.0 / 4' }],
      [{ id: 'pyDecimal', label: '小数までの結果', detail: '1.75', tone: 'value' }, { id: 'csDecimal', label: '小数までの結果', detail: '1.75', tone: 'value' }],
      [{ id: 'pyInt', label: 'int(7 / 4)', detail: '小数部分を捨てる' }, { id: 'csInt', label: 'int 同士の 7 / 4', detail: '小数部分を捨てる' }],
      [{ id: 'pyResult', label: '整数の結果', detail: '1', tone: 'success' }, { id: 'csResult', label: '整数の結果', detail: '1', tone: 'success' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyDecimal'], ['cs', 'csDecimal'], ['pyDecimal', 'pyInt'], ['csDecimal', 'csInt'], ['pyInt', 'pyResult'], ['csInt', 'csResult']],
  },
  parse: {
    summary: '文字列の48を整数へ読み替えると、Python の int と C# の int.Parse はどちらも数値の48を返し、元の文字列の48はそのまま残ります。',
    rows: [
      [{ id: 'source', label: '文字列', detail: '"48"', tone: 'value' }],
      [{ id: 'py', label: 'Python の int', detail: '文字を数として読む' }, { id: 'cs', label: 'C# の int.Parse', detail: '文字を数として読む' }],
      [{ id: 'pyRead', label: '4 と 8 を読み取る', detail: '十の位 ／ 一の位' }, { id: 'csRead', label: '4 と 8 を読み取る', detail: '十の位 ／ 一の位' }],
      [{ id: 'pyResult', label: '整数の結果', detail: '48', tone: 'success' }, { id: 'csResult', label: 'int の結果', detail: '48', tone: 'success' }],
      [{ id: 'remain', label: '元の文字列は残る', detail: '"48"' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyRead'], ['cs', 'csRead'], ['pyRead', 'pyResult'], ['csRead', 'csResult']],
  },
  loop: {
    summary: 'Python の range(4) と C# の for は0、1、2、3を順番に表示し、Python は次の値がなくなると、C# は i が4になって条件を満たさなくなると終わります。',
    rows: [
      [{ id: 'py', label: 'Python の range(4)' }, { id: 'cs', label: 'C# の for', detail: 'i = 0 ／ i < 4 ／ i++' }],
      [{ id: 'firstPy', label: '最初の値を取り出す', detail: 'i = 0 → 0 を表示' }, { id: 'firstCs', label: '最初の条件は true', detail: 'i = 0 → 0 を表示' }],
      [{ id: 'nextPy', label: '次の 2 個を取り出す', detail: '1 を表示 → 2 を表示' }, { id: 'nextCs', label: 'i++ して条件を確認', detail: '1 を表示 → 2 を表示' }],
      [{ id: 'lastPy', label: '最後の値を取り出す', detail: '3 を表示' }, { id: 'lastCs', label: 'i = 3 も条件は true', detail: '3 を表示' }],
      [{ id: 'stopPy', label: '次の値がない', detail: 'range(4) の取り出し終了', tone: 'success' }, { id: 'stopCs', label: 'i = 4', detail: '4 < 4 は false → 終了', tone: 'success' }],
    ],
    edges: [['py', 'firstPy'], ['cs', 'firstCs'], ['firstPy', 'nextPy'], ['firstCs', 'nextCs'], ['nextPy', 'lastPy'], ['nextCs', 'lastCs'], ['lastPy', 'stopPy'], ['lastCs', 'stopCs']],
  },
  list: {
    summary: '3と8のリストへ11を追加すると、Python の append と C# の Add は末尾へ11を置き、len と Count は3、最後を読む [-1] と [^1] は11になります。',
    rows: [
      [{ id: 'py', label: 'Python の items', detail: '[3, 8]' }, { id: 'cs', label: 'C# の List<int>', detail: '[3, 8]' }],
      [{ id: 'append', label: 'append(11)', detail: '末尾へ追加' }, { id: 'add', label: 'Add(11)', detail: '末尾へ追加' }],
      [{ id: 'pyNew', label: '追加後', detail: '[3, 8, 11]', tone: 'value' }, { id: 'csNew', label: '追加後', detail: '[3, 8, 11]', tone: 'value' }],
      [{ id: 'pyCount', label: 'len(items)', detail: '3' }, { id: 'csCount', label: 'items.Count', detail: '3' }],
      [{ id: 'pyLast', label: 'items[-1]', detail: '11', tone: 'success' }, { id: 'csLast', label: 'items[^1]', detail: '11', tone: 'success' }],
    ],
    edges: [['py', 'append'], ['cs', 'add'], ['append', 'pyNew'], ['add', 'csNew'], ['pyNew', 'pyCount'], ['csNew', 'csCount'], ['pyCount', 'pyLast'], ['csCount', 'csLast']],
  },
  filter: {
    summary: 'items の3と8を8以上か調べると、Python のリスト内包表記と C# の Where は3を通さず8を通し、C# は ToList で結果をリストにします。',
    rows: [
      [{ id: 'source', label: 'items', detail: '[3, 8]', tone: 'value' }],
      [{ id: 'py', label: 'Python のリスト内包表記', detail: 'n >= 8' }, { id: 'cs', label: 'C# の Where', detail: 'n >= 8' }],
      [{ id: 'pyFirst', label: '3 を調べる', detail: 'False → 通さない' }, { id: 'csFirst', label: '3 を調べる', detail: 'false → 通さない' }],
      [{ id: 'pyNext', label: '8 を調べる', detail: 'True → 通す' }, { id: 'csNext', label: '8 を調べる', detail: 'true → 通す' }],
      [{ id: 'pyOut', label: '新しいリスト', detail: '[8]', tone: 'success' }, { id: 'csOut', label: 'ToList() の新しいリスト', detail: '[8]', tone: 'success' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyFirst'], ['cs', 'csFirst'], ['pyFirst', 'pyNext'], ['csFirst', 'csNext'], ['pyNext', 'pyOut'], ['csNext', 'csOut']],
  },
  map: {
    summary: 'items の3と8を3倍すると Python のリスト内包表記と C# の Select は9と24を作り、元のリストを残して新しいリストに保存します。',
    rows: [
      [{ id: 'source', label: '元の items', detail: '[3, 8]', tone: 'value' }],
      [{ id: 'py', label: 'Python のリスト内包表記', detail: 'n * 3' }, { id: 'cs', label: 'C# の Select', detail: 'n * 3' }],
      [{ id: 'pyFirst', label: '最初の値', detail: '3 × 3 → 9' }, { id: 'csFirst', label: '最初の値', detail: '3 × 3 → 9' }],
      [{ id: 'pyNext', label: '次の値', detail: '8 × 3 → 24' }, { id: 'csNext', label: '次の値', detail: '8 × 3 → 24' }],
      [{ id: 'pyOut', label: '新しいリスト', detail: '[9, 24]', tone: 'success' }, { id: 'csOut', label: 'ToList() の新しいリスト', detail: '[9, 24]', tone: 'success' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyFirst'], ['cs', 'csFirst'], ['pyFirst', 'pyNext'], ['csFirst', 'csNext'], ['pyNext', 'pyOut'], ['csNext', 'csOut']],
  },
  inferred: {
    summary: '8から始めた count を文字列の八へ変えると、Python は新しい値を持てますが、C# の var は int に決まっているため実行前の確認で止まります。',
    rows: [
      [{ id: 'py', label: 'Python の count', detail: '8' }, { id: 'cs', label: 'C# の var count', detail: '8' }],
      [{ id: 'pyValue', label: '今の値', detail: '整数の 8' }, { id: 'csType', label: '変数の型が決まる', detail: 'int', tone: 'value' }],
      [{ id: 'pyChange', label: 'count = "八"' }, { id: 'csChange', label: 'count = "八"' }],
      [{ id: 'pyEnd', label: '文字列を持つ', detail: '八' }, { id: 'csEnd', label: '型が合わない', detail: '実行前にエラー', tone: 'warning' }],
    ],
    edges: [['py', 'pyValue'], ['cs', 'csType'], ['pyValue', 'pyChange'], ['csType', 'csChange'], ['pyChange', 'pyEnd'], ['csChange', 'csEnd']],
  },
  null: {
    summary: 'Python の None の確認と C# の ?? は name に値がなければ未記入を選び、値があればその値を使い、C# で整数にも値なしを認める場合は int? を使えます。',
    rows: [
      [{ id: 'py', label: 'Python の name', detail: 'None' }, { id: 'cs', label: 'C# の string? name', detail: 'null' }],
      [{ id: 'pyCheck', label: 'is not None', detail: 'False' }, { id: 'csCheck', label: '?? で確認', detail: '左側に値がない' }],
      [{ id: 'pyOut', label: '代わりを選ぶ', detail: '未記入', tone: 'success' }, { id: 'csOut', label: '代わりを選ぶ', detail: '未記入', tone: 'success' }],
      [{ id: 'number', label: '整数にも値なしを認めたい', detail: 'C# の int?' }],
      [{ id: 'allowed', label: '入れられるもの', detail: '整数 ／ null' }],
    ],
    edges: [['py', 'pyCheck'], ['cs', 'csCheck'], ['pyCheck', 'pyOut'], ['csCheck', 'csOut'], ['number', 'allowed']],
  },
  replace: {
    summary: '西を東へ Replace しても元の text はそのまま残り、返された新しい文字列を text に代入すると、以後は新しい文字列を読むようになります。',
    rows: [
      [{ id: 'source', label: '元の text', detail: '西 を含む文字列' }],
      [{ id: 'call', label: 'Replace("西", "東")', detail: 'Python と同じく新しく作る' }],
      [{ id: 'old', label: '元の文字列', detail: '西 のまま' }, { id: 'new', label: '返された文字列', detail: '東 に置き換わる', tone: 'value' }],
      [{ id: 'assign', label: '返された値を受け取る', detail: 'text = text.Replace(…)' }],
      [{ id: 'read', label: '次に text を読む', detail: '東 に置き換えた文字列', tone: 'success' }],
    ],
    edges: [['source', 'call'], ['call', 'old'], ['call', 'new'], ['new', 'assign'], ['assign', 'read']],
  },
  slice: {
    summary: '要素が2個の numbers から先頭3個を切り出すと、Python は存在する2個を返し、C# は終わりの位置3へ届かないため例外になります。',
    rows: [
      [{ id: 'source', label: 'numbers の要素は 2 個', detail: '[先頭] [次] | 終わり' }],
      [{ id: 'py', label: 'Python の [:3]', detail: '先頭から 3 個まで' }, { id: 'cs', label: 'C# の [..3]', detail: '終わりの位置 3 を指定' }],
      [{ id: 'pyCheck', label: '存在する分を取る', detail: '[先頭] [次]' }, { id: 'csCheck', label: '長さを確かめる', detail: '2 < 3' }],
      [{ id: 'pyEnd', label: '結果は 2 個', tone: 'success' }, { id: 'csEnd', label: '範囲を超える', detail: '例外', tone: 'warning' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyCheck'], ['cs', 'csCheck'], ['pyCheck', 'pyEnd'], ['csCheck', 'csEnd']],
  },
  lazy: {
    summary: 'Python のリスト内包表記はその場で3と8を調べて結果を持ち、C# の Where は取り出すまで待ち、ToList を付けた時点で8だけのリストを作ります。',
    rows: [
      [{ id: 'source', label: 'items の [3, 8]', detail: '8 以上を選ぶ' }],
      [{ id: 'py', label: 'Python のリスト内包表記' }, { id: 'cs', label: 'C# の Where' }],
      [{ id: 'pyRead', label: 'その場で要素を調べる', detail: '3 ×　8 ○' }, { id: 'csWait', label: '条件を持って待つ', detail: 'まだリストを保存しない' }],
      [{ id: 'pyOut', label: '結果を保存', detail: '[8]', tone: 'success' }, { id: 'csRead', label: 'ToList() で取り出す', detail: '3 ×　8 ○' }],
      [{ id: 'csOut', label: 'ここで結果を保存', detail: '[8]', tone: 'success' }],
    ],
    edges: [['source', 'py'], ['source', 'cs'], ['py', 'pyRead'], ['cs', 'csWait'], ['pyRead', 'pyOut'], ['csWait', 'csRead'], ['csRead', 'csOut']],
  },
  condition: {
    summary: 'リストが空かを条件にするとき、Python はリスト自体を確認し、C# は Count > 0 で bool を作って、空の場合と要素がある場合で進む先を選びます。',
    rows: [
      [{ id: 'empty', label: 'items が空' }, { id: 'some', label: 'items に要素がある' }],
      [{ id: 'pyEmpty', label: 'Python の if items', detail: '条件を満たさない' }, { id: 'pySome', label: 'Python の if items', detail: '条件を満たす' }],
      [{ id: 'csEmpty', label: 'C# の Count > 0', detail: '0 > 0' }, { id: 'csSome', label: 'C# の Count > 0', detail: '0 より大きいか確認' }],
      [{ id: 'no', label: 'C# の条件の結果', detail: 'false', tone: 'warning' }, { id: 'yes', label: 'C# の条件の結果', detail: 'true', tone: 'success' }],
    ],
    edges: [['empty', 'pyEmpty'], ['some', 'pySome'], ['pyEmpty', 'csEmpty'], ['pySome', 'csSome'], ['csEmpty', 'no'], ['csSome', 'yes']],
  },
} satisfies Record<string, ConceptDiagram>;
