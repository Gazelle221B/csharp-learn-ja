import type { ConceptDiagram } from '../reference/concept-diagram';

export const week7Diagrams = {
  validate: {
    summary: 'K-042は番号全体の条件に合い、K-42は数字が2文字、K-０４２は全角数字なので書き直しの表示へ進みます。',
    rows: [
      [{ id: 'a', label: 'K-042' }, { id: 'b', label: 'K-42' }, { id: 'c', label: 'K-０４２' }],
      [{ id: 'aa', label: '半角数字3文字', detail: '○' }, { id: 'bb', label: '数字が2文字', detail: '×' }, { id: 'cc', label: '半角数字ではない', detail: '×' }],
      [{ id: 'aaa', label: 'valid', detail: 'true', tone: 'success' }, { id: 'bbb', label: 'valid', detail: 'false', tone: 'danger' }, { id: 'ccc', label: 'valid', detail: 'false', tone: 'danger' }],
      [{ id: 'yes', label: '使えます', tone: 'success' }, { id: 'no', label: '書き直してください', tone: 'danger' }],
    ],
    edges: [['a', 'aa'], ['b', 'bb'], ['c', 'cc'], ['aa', 'aaa'], ['bb', 'bbb'], ['cc', 'ccc'], ['aaa', 'yes'], ['bbb', 'no'], ['ccc', 'no']],
  },
  anchors: {
    summary: '前K-042後には番号に合う部分がありますが、始まりと終わりも指定すると余分な前後の文字があるため全体は合いません。',
    rows: [
      [{ id: 'input', label: '前K-042後', detail: '前 ／ K-042 ／ 後' }],
      [{ id: 'part', label: 'K-[0-9]{3}', detail: '途中のK-042を探す' }, { id: 'all', label: '\\AK-[0-9]{3}\\z', detail: '始まりから終わりまで調べる' }],
      [{ id: 'found', label: '合う部分がある', detail: 'true', tone: 'success' }, { id: 'extra', label: '前後に文字がある', detail: 'false', tone: 'danger' }],
      [{ id: 'yes', label: '使えます' }, { id: 'no', label: '書き直してください' }],
    ],
    edges: [['input', 'part'], ['input', 'all'], ['part', 'found'], ['all', 'extra'], ['found', 'yes'], ['extra', 'no']],
  },
  find: {
    summary: '箱はK-042にありますというメモの番号部分がMatchで見つかり、Successを確認した後にValueのK-042が出力されます。',
    rows: [
      [{ id: 'before', label: '集合場所は青テント、箱は' }, { id: 'number', label: 'K-042', tone: 'value' }, { id: 'after', label: 'にあります。' }],
      [{ id: 'match', label: 'K-[0-9]{3}に合う部分', detail: 'K-042' }],
      [{ id: 'success', label: 'found.Success', detail: 'true', tone: 'success' }],
      [{ id: 'value', label: 'found.Value', detail: 'K-042' }],
      [{ id: 'out', label: '画面に表示', detail: 'K-042', tone: 'success' }],
    ],
    edges: [['number', 'match'], ['match', 'success'], ['success', 'value'], ['value', 'out']],
  },
  partial: {
    summary: '文中を探すK-[0-9]{3}はK-0429の先頭5文字にも合うため、末尾の9を含まないK-042を取り出します。',
    rows: [
      [{ id: 'input', label: '本文で試す番号', detail: 'K-0429' }],
      [{ id: 'matched', label: '合う部分', detail: 'K-042', tone: 'success' }, { id: 'remaining', label: '残る文字', detail: '9' }],
      [{ id: 'value', label: 'Valueに入る', detail: 'K-042' }, { id: 'outside', label: 'Valueに含まれない', detail: '9' }],
      [{ id: 'end', label: '末尾の条件は指定していない', detail: '数字3文字の部分で見つかる' }],
    ],
    edges: [['input', 'matched'], ['input', 'remaining'], ['matched', 'value'], ['remaining', 'outside'], ['value', 'end'], ['outside', 'end']],
  },
  groups: {
    summary: 'りんご:07箱からitemのりんごとcountの07を分けて取り出し、countだけ整数7に変えて2行の表示に使います。',
    rows: [
      [{ id: 'input', label: 'りんご:07箱' }],
      [{ id: 'success', label: 'found.Success', detail: 'true', tone: 'success' }],
      [{ id: 'item', label: 'Groups["item"].Value', detail: 'りんご' }, { id: 'count', label: 'Groups["count"].Value', detail: '07' }],
      [{ id: 'text', label: 'itemに入る文字列', detail: 'りんご' }, { id: 'number', label: 'int.Parseの結果', detail: '7', tone: 'value' }],
      [{ id: 'out1', label: '表示の1行目', detail: '品物=りんご' }, { id: 'out2', label: '表示の2行目', detail: '個数=7' }],
    ],
    edges: [['input', 'success'], ['success', 'item'], ['success', 'count'], ['item', 'text'], ['count', 'number'], ['text', 'out1'], ['number', 'out2']],
  },
  replace: {
    summary: '受付と青テントの間の半角スペース3個、青テントと入口の間のタブ2個が、それぞれ半角スペース1個に置き換わります。',
    rows: [
      [{ id: 'first', label: '受付と青テントの間', detail: '半角スペース × 3' }, { id: 'second', label: '青テントと入口の間', detail: 'タブ × 2' }],
      [{ id: 'a', label: '[ \\t]+に合う', detail: '1つのまとまり' }, { id: 'b', label: '[ \\t]+に合う', detail: '別のまとまり' }],
      [{ id: 'one', label: '半角スペース × 1', tone: 'success' }, { id: 'two', label: '半角スペース × 1', tone: 'success' }],
      [{ id: 'out', label: 'compactの表示', detail: '受付 青テント 入口' }],
    ],
    edges: [['first', 'a'], ['second', 'b'], ['a', 'one'], ['b', 'two'], ['one', 'out'], ['two', 'out']],
  },
  original: {
    summary: 'Replaceの戻り値はcompactへ入り、noticeは元の内容を保つので、noticeのタブを調べる結果はtrueです。',
    rows: [
      [{ id: 'notice', label: 'notice', detail: '受付   青テント\\t\\t入口' }],
      [{ id: 'keep', label: '元の文字列を保つ', detail: 'notice' }, { id: 'new', label: 'Replaceの戻り値を受け取る', detail: 'compact' }],
      [{ id: 'tabs', label: 'タブが2個残る', detail: 'Contains("\\t") → true' }, { id: 'spaces', label: '半角スペースにそろう', detail: '受付 青テント 入口' }],
      [{ id: 'out', label: '最後の表示', detail: '元の文にはタブが残っています', tone: 'success' }],
    ],
    edges: [['notice', 'keep'], ['notice', 'new'], ['keep', 'tabs'], ['new', 'spaces'], ['tabs', 'out']],
  },
  range: {
    summary: '07、00、99は数字2文字の形を通りますが、整数にした後の1〜20の範囲を通るのは7だけです。',
    rows: [
      [{ id: 'seven', label: 'りんご:07箱' }, { id: 'zero', label: 'りんご:00箱' }, { id: 'many', label: 'りんご:99箱' }],
      [{ id: 'a', label: '形が合う ○', detail: '07' }, { id: 'b', label: '形が合う ○', detail: '00' }, { id: 'c', label: '形が合う ○', detail: '99' }],
      [{ id: 'aa', label: '整数に変える', detail: '7' }, { id: 'bb', label: '整数に変える', detail: '0' }, { id: 'cc', label: '整数に変える', detail: '99' }],
      [{ id: 'yes', label: '1〜20の中 ○', tone: 'success' }, { id: 'low', label: '1より小さい ×', tone: 'danger' }, { id: 'high', label: '20より大きい ×', tone: 'danger' }],
      [{ id: 'ok', label: 'りんごを7箱受け付けました' }, { id: 'bad', label: '1〜20箱にしてください' }],
    ],
    edges: [['seven', 'a'], ['zero', 'b'], ['many', 'c'], ['a', 'aa'], ['b', 'bb'], ['c', 'cc'], ['aa', 'yes'], ['bb', 'low'], ['cc', 'high'], ['yes', 'ok'], ['low', 'bad'], ['high', 'bad']],
  },
  format: {
    summary: 'りんご:多め箱は数字2文字という形に合わないためDescribeから形式を確認が返り、整数の変換や範囲の確認へ進みません。',
    rows: [
      [{ id: 'input', label: 'Describeに渡す', detail: 'りんご:多め箱' }],
      [{ id: 'shape', label: '箱数が半角数字2文字か', detail: '多め → 合わない ×' }],
      [{ id: 'false', label: 'found.Success', detail: 'false', tone: 'danger' }],
      [{ id: 'return', label: 'この段階で返す', detail: '形式を確認' }],
      [{ id: 'out', label: '呼び出した側で表示', detail: 'りんご:多め箱 → 形式を確認' }],
    ],
    edges: [['input', 'shape'], ['shape', 'false'], ['false', 'return'], ['return', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;

export const noticeSpacesDiagrams = {
  middle: {
    summary: '最初の実行例では、集合と青テントの間の空白3個と青テントと前の間の空白2個がそれぞれ1個になり、両方のすき間がそろいます。',
    rows: [
      [{ id: 'a', label: '集合 → 青テント', detail: '半角スペース3個' }, { id: 'b', label: '青テント → 前', detail: '半角スペース2個' }],
      [{ id: 'aa', label: '連続する空白', detail: '1つにまとめる' }, { id: 'bb', label: '別の連続する空白', detail: 'こちらもまとめる' }],
      [{ id: 'aaa', label: '半角スペース1個', tone: 'success' }, { id: 'bbb', label: '半角スペース1個', tone: 'success' }],
      [{ id: 'out', label: '出力の1行', detail: '集合 青テント 前' }],
    ],
    edges: [['a', 'aa'], ['b', 'bb'], ['aa', 'aaa'], ['bb', 'bbb'], ['aaa', 'out'], ['bbb', 'out']],
  },
  ends: {
    summary: '前後に空白2個ずつある受付の例では、空白を1個ずつにまとめてから両端だけを取り除き、文中の空白1個を残します。',
    rows: [
      [{ id: 'left', label: '先頭', detail: '空白2個' }, { id: 'middle', label: '受付とこちらの間', detail: '空白2個' }, { id: 'right', label: '末尾', detail: '空白2個' }],
      [{ id: 'a', label: '空白1個' }, { id: 'b', label: '空白1個' }, { id: 'c', label: '空白1個' }],
      [{ id: 'aa', label: '取り除く', detail: '先頭', tone: 'danger' }, { id: 'bb', label: '残す', detail: '文中', tone: 'success' }, { id: 'cc', label: '取り除く', detail: '末尾', tone: 'danger' }],
      [{ id: 'out', label: '出力の1行', detail: '受付 こちら' }],
    ],
    edges: [['left', 'a'], ['middle', 'b'], ['right', 'c'], ['a', 'aa'], ['b', 'bb'], ['c', 'cc'], ['aa', 'out'], ['bb', 'out'], ['cc', 'out']],
  },
  empty: {
    summary: '問題文の空の入力と半角スペースやタブだけの入力は、整形後に文字が残らず、どちらも空の行を1行表示します。',
    rows: [
      [{ id: 'empty', label: '空の入力', detail: '文字がない' }, { id: 'spaces', label: '空白だけの入力', detail: '半角スペース・タブのみ' }],
      [{ id: 'same', label: 'まとめる空白がない' }, { id: 'one', label: '空白1個にまとまる' }],
      [{ id: 'none', label: '文字が残らない' }, { id: 'remove', label: '両端の空白を取り除く' }],
      [{ id: 'out', label: '空の行を1行表示', detail: '文字を表示せず改行する', tone: 'success' }],
    ],
    edges: [['empty', 'same'], ['spaces', 'one'], ['same', 'none'], ['one', 'remove'], ['none', 'out'], ['remove', 'out']],
  },
} satisfies Record<string, ConceptDiagram>;
