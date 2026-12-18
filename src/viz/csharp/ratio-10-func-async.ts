import type { ConceptDiagram } from '../reference/concept-diagram';

/**
 * 「関数型と LINQ」「非同期とリソース」の演習 4・5 と、本文の確かめに使う図。
 * 線は、すぐ下の段の枠へだけ引く(ConceptDiagram は、それ以外の線を描かない)。
 */
export const funcAsyncPracticeDiagrams = {
  shippingSteps: {
    summary: '送料の関数は、上から順に条件を調べ、最初に当てはまった行で値を返します。999 円は 500 円、1000 円は 300 円、3000 円は 0 円です。',
    rows: [
      [{ id: 'a', label: '999 円', detail: '1000 に 1 円足りない', tone: 'value' }, { id: 'b', label: '1000 円', detail: 'ちょうど境目', tone: 'value' }, { id: 'c', label: '3000 円', detail: 'ちょうど境目', tone: 'value' }],
      [{ id: 'a1', label: 'total >= 3000', detail: 'false' }, { id: 'b1', label: 'total >= 3000', detail: 'false' }, { id: 'c1', label: 'total >= 3000', detail: 'true → ここで返す', tone: 'accent' }],
      [{ id: 'a2', label: 'total >= 1000', detail: 'false' }, { id: 'b2', label: 'total >= 1000', detail: 'true → ここで返す', tone: 'accent' }, { id: 'c2', label: '次の行', detail: '調べない' }],
      [{ id: 'a3', label: '送料', detail: '500 円', tone: 'success' }, { id: 'b3', label: '送料', detail: '300 円', tone: 'success' }, { id: 'c3', label: '送料', detail: '0 円', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['a2', 'a3'], ['b2', 'b3'], ['c2', 'c3']],
  },
  loopCopy: {
    summary: 'i をそのまま取り込むと、4 つの関数が同じ 1 つの i を見るので、呼ぶ時には全部 5 です。1 周ごとに number へ写すと、4 つの関数がそれぞれ別の箱を持つので、逆の順に呼んでも、同じ関数を 2 回呼んでも、作った時の番号が出ます。',
    rows: [
      [{ id: 'direct', label: 'i を取り込む', detail: 'ループ全体で i は 1 つ', tone: 'warning' }, { id: 'copy', label: 'number を取り込む', detail: '1 周ごとに新しい number', tone: 'success' }],
      [{ id: 'direct1', label: 'ループが終わった後', detail: 'i は 5' }, { id: 'copy1', label: 'ループが終わった後', detail: '1 ／ 2 ／ 3 ／ 4 の 4 つの箱' }],
      [{ id: 'direct2', label: '逆の順に呼ぶ', detail: '5 番の方どうぞ × 4', tone: 'warning' }, { id: 'copy2', label: '逆の順に呼ぶ', detail: '4 番 → 3 番 → 2 番 → 1 番', tone: 'success' }],
      [{ id: 'direct3', label: '2 つ目をもう一度', detail: '5 番の方どうぞ', tone: 'warning' }, { id: 'copy3', label: '2 つ目をもう一度', detail: '2 番の方どうぞ(箱の中身は変わらない)', tone: 'success' }],
    ],
    edges: [['direct', 'direct1'], ['copy', 'copy1'], ['direct1', 'direct2'], ['copy1', 'copy2'], ['direct2', 'direct3'], ['copy2', 'copy3']],
  },
  unsubscribeTwiceLog: {
    summary: 'Log、Beep、Log の順に登録しました。Log を 1 回解除すると、後ろの Log だけが消えます。Beep を外しても、先に登録した Log は残ります。',
    rows: [
      [{ id: 'first', label: '先に登録', detail: 'Log', tone: 'accent' }, { id: 'beep', label: '次に登録', detail: 'Beep' }, { id: 'last', label: '追加した分', detail: 'Log', tone: 'warning' }],
      [{ id: 'all', label: '1 回目の通知', detail: 'Log → Beep → Log' }],
      [{ id: 'two', label: 'Log を 1 回解除', detail: '残りは Log → Beep', tone: 'value' }],
      [{ id: 'one', label: 'Beep を解除', detail: '最初の Log が残る', tone: 'accent' }],
      [{ id: 'again', label: 'もう一度 Log を解除', detail: 'ここで初めて 0 件', tone: 'success' }],
    ],
    edges: [['first', 'all'], ['beep', 'all'], ['last', 'all'], ['all', 'two'], ['two', 'one'], ['one', 'again']],
  },
  stockChanges: {
    summary: 'りんごとみかんの Set を順に見ると、数が変わったときだけ Print が呼ばれます。同じ数を入れた 2 回は、知らせずに戻ります。りんごには Count を読む受け取り手もいて、知らせを受けた時点で、もう新しい数になっているかを見ます。',
    rows: [
      [{ id: 'apple', label: 'りんご', detail: '最初は 0 個' }, { id: 'orange', label: 'みかん', detail: '最初は 0 個' }],
      [{ id: 'a1', label: 'Set(5)', detail: '0 → 5 を知らせる。Count は 5', tone: 'accent' }, { id: 'o1', label: 'Set(3)', detail: '0 → 3 を知らせる', tone: 'accent' }],
      [{ id: 'a2', label: 'Set(5)', detail: '同じなので知らせない', tone: 'warning' }, { id: 'o2', label: 'Set(3)', detail: '同じなので知らせない', tone: 'warning' }],
      [{ id: 'a3', label: 'Set(2)', detail: '5 → 2 を知らせる。Count は 2', tone: 'accent' }, { id: 'o3', label: 'Set(0)', detail: '3 → 0 を知らせる', tone: 'accent' }],
      [{ id: 'print', label: '同じ Print が受け取る', detail: 'Item ／ Old ／ New。りんごは Count も表示', tone: 'success' }],
    ],
    edges: [['apple', 'a1'], ['orange', 'o1'], ['a1', 'a2'], ['o1', 'o2'], ['a2', 'a3'], ['o2', 'o3'], ['a3', 'print'], ['o3', 'print']],
  },
  eventKeyword: {
    summary: 'event を付けると、クラスの外からは += と -= しか書けません。付けないと = で上書きでき、先に登録した受付が消えてしまいます。',
    rows: [
      [{ id: 'with', label: 'event を付けた Rang', detail: '外からは += と -= だけ', tone: 'success' }, { id: 'without', label: 'event のない Rang', detail: '外から = も書ける', tone: 'warning' }],
      [{ id: 'with1', label: '受付を += で登録', detail: '受付' }, { id: 'without1', label: '受付を = で入れる', detail: '受付' }],
      [{ id: 'with2', label: '記録を += で登録', detail: '受付 → 記録' }, { id: 'without2', label: '記録を = で入れる', detail: '記録だけ。受付が消えた', tone: 'warning' }],
      [{ id: 'with3', label: 'bell.Rang = null; と書く', detail: 'コンパイルエラーで止まる', tone: 'success' }, { id: 'without3', label: 'bell.Rang = null; と書く', detail: '登録が全部消える', tone: 'warning' }],
    ],
    edges: [['with', 'with1'], ['without', 'without1'], ['with1', 'with2'], ['without1', 'without2'], ['with2', 'with3'], ['without2', 'without3']],
  },
  lastMatch: {
    summary: 'LastMatch は、前から順に見て、条件に合うたびに覚え直します。最後に覚えていた値を返し、1 つも合わなければ fallback を返します。先頭だけが合うときは先頭の値を、空の並びなら fallback をそのまま返します。',
    rows: [
      [{ id: 't', label: 'T は int', detail: '12 25 18 30 22', tone: 'value' }, { id: 'f', label: 'T は int', detail: '12 25 18 30 22', tone: 'value' }, { id: 'e', label: 'T は int', detail: '空の配列', tone: 'value' }, { id: 'n', label: 'T は string', detail: 'Ken Aya Kei Mio', tone: 'value' }],
      [{ id: 't1', label: 't >= 25', detail: '25 と 30 が合う' }, { id: 'f1', label: 't < 15', detail: '先頭の 12 だけが合う' }, { id: 'e1', label: 't > 0', detail: '調べる値がない', tone: 'warning' }, { id: 'n1', label: 'K で始まる', detail: 'Ken と Kei が合う' }],
      [{ id: 't2', label: '最後に覚えた値', detail: '30', tone: 'success' }, { id: 'f2', label: '最後に覚えた値', detail: '12', tone: 'success' }, { id: 'e2', label: 'result はそのまま', detail: 'fallback の 99', tone: 'success' }, { id: 'n2', label: '最後に覚えた値', detail: 'Kei', tone: 'success' }],
    ],
    edges: [['t', 't1'], ['f', 'f1'], ['e', 'e1'], ['n', 'n1'], ['t1', 't2'], ['f1', 'f2'], ['e1', 'e2'], ['n1', 'n2']],
  },
  maskedSteps: {
    summary: 'Masked は、4 文字以下ならそのまま返します。それより長ければ、最後の 4 文字の前を、文字数と同じ数の * に置き換えます。',
    rows: [
      [{ id: 'a', label: '"090-1234-5678"', detail: '13 文字', tone: 'value' }, { id: 'b', label: '"12345"', detail: '5 文字', tone: 'value' }, { id: 'c', label: '"12"', detail: '2 文字', tone: 'value' }],
      [{ id: 'a1', label: '4 文字以下か', detail: 'いいえ' }, { id: 'b1', label: '4 文字以下か', detail: 'いいえ' }, { id: 'c1', label: '4 文字以下か', detail: 'はい', tone: 'accent' }],
      [{ id: 'a2', label: '* を 13 - 4 個', detail: '*********' }, { id: 'b2', label: '* を 5 - 4 個', detail: '*' }, { id: 'c2', label: 'そのまま返す', detail: '12', tone: 'success' }],
      [{ id: 'a3', label: '最後の 4 文字を足す', detail: '*********5678', tone: 'success' }, { id: 'b3', label: '最後の 4 文字を足す', detail: '*2345', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['a2', 'a3'], ['b2', 'b3']],
  },
  fitsSteps: {
    summary: '上限 9 では、3、4、2 と足して合計がちょうど 9 になります。次の 5 を足すと 14 で上限を超えるので、yield break で取り出しを終え、後ろの 1 は調べません。0 は足しても合計が増えないので、合計がちょうど上限の 7 でも渡し、次の 1 で止まります。int.MaxValue に 1 を足す場合も、合計を long で持てば、上限を超えたと分かります。',
    rows: [
      [{ id: 'start', label: '上限 9', detail: 'total = 0' }, { id: 'zero', label: '上限 7 で 3 0 4 0 1', detail: 'total = 0' }, { id: 'big', label: '上限 int.MaxValue', detail: 'total = 0(long)' }],
      [{ id: 's1', label: '3 を調べる', detail: '0 + 3 = 3 → 渡す' }, { id: 'z1', label: '3 を調べる', detail: '0 + 3 = 3 → 渡す' }, { id: 'big1', label: 'int.MaxValue を調べる', detail: 'ちょうど上限なので渡す' }],
      [{ id: 's2', label: '4 を調べる', detail: '3 + 4 = 7 → 渡す' }, { id: 'z2', label: '0 を調べる', detail: '3 + 0 = 3 → 渡す', tone: 'accent' }, { id: 'big2', label: '1 を調べる', detail: '2147483648 は上限を超える → yield break', tone: 'warning' }],
      [{ id: 's3', label: '2 を調べる', detail: '7 + 2 = 9 → ちょうど上限なので渡す' }, { id: 'z3', label: '4 を調べる', detail: '3 + 4 = 7 → ちょうど上限なので渡す' }, { id: 'big3', label: 'int で足していたら', detail: 'マイナスの値に変わり、超えたと分からない', tone: 'warning' }],
      [{ id: 's4', label: '5 を調べる', detail: '9 + 5 = 14 → yield break', tone: 'warning' }, { id: 'z4', label: '0 を調べる', detail: '7 + 0 = 7 → 超えないので渡す', tone: 'accent' }],
      [{ id: 's5', label: '後ろの 1', detail: '調べずに終わる', tone: 'success' }, { id: 'z5', label: '1 を調べる', detail: '7 + 1 = 8 → yield break', tone: 'success' }],
    ],
    edges: [['start', 's1'], ['zero', 'z1'], ['big', 'big1'], ['s1', 's2'], ['z1', 'z2'], ['big1', 'big2'], ['s2', 's3'], ['z2', 'z3'], ['big2', 'big3'], ['s3', 's4'], ['z3', 'z4'], ['s4', 's5'], ['z4', 'z5']],
  },
  ticketsCompare: {
    summary: 'yield return で書くと、頼まれた分だけ番号札を作るので、2 で止めると 3 から 5 は作りません。リストに全部ためる書き方では、最初に 5 枚とも作ってしまいます。',
    rows: [
      [{ id: 'lazy', label: 'yield return 版', detail: '頼まれたら 1 枚作る', tone: 'success' }, { id: 'eager', label: 'リストにためる版', detail: '先に 5 枚とも作る', tone: 'warning' }],
      [{ id: 'lazy1', label: '1 枚目を頼む', detail: '作る: 1 → 受け取った: 1' }, { id: 'eager1', label: 'Tickets(5) を呼ぶ', detail: '作る: 1 〜 作る: 5' }],
      [{ id: 'lazy2', label: '2 枚目を頼む', detail: '作る: 2 → 受け取った: 2' }, { id: 'eager2', label: '受け取る', detail: '受け取った: 1 → 受け取った: 2' }],
      [{ id: 'lazy3', label: 'break', detail: '3 から 5 は作らない', tone: 'success' }, { id: 'eager3', label: 'break', detail: '3 から 5 は作ったまま使わない', tone: 'warning' }],
    ],
    edges: [['lazy', 'lazy1'], ['eager', 'eager1'], ['lazy1', 'lazy2'], ['eager1', 'eager2'], ['lazy2', 'lazy3'], ['eager2', 'eager3']],
  },
  ticketsLater: {
    summary: 'Tickets(3) を変数に入れただけでは、まだ 1 枚も作りません。foreach が 1 つずつ頼んだ時に、作るの表示と受け取ったの表示が交互に出ます。',
    rows: [
      [{ id: 'call', label: 'later = Tickets(3)', detail: 'まだ何も作らない' }],
      [{ id: 'note', label: 'まだ作らない と表示', detail: '作るの表示はまだ出ない', tone: 'accent' }],
      [{ id: 'one', label: '1 つ目を頼む', detail: '作る: 1 → 受け取った: 1' }],
      [{ id: 'two', label: '2 つ目を頼む', detail: '作る: 2 → 受け取った: 2' }],
      [{ id: 'three', label: '3 つ目を頼む', detail: '作る: 3 → 受け取った: 3' }],
      [{ id: 'end', label: '4 つ目を頼む', detail: 'i が 4 なので終わる', tone: 'success' }],
    ],
    edges: [['call', 'note'], ['note', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'end']],
  },
  passScores: {
    summary: 'Where は、60 点以上かを 1 つずつ調べ、true になった点数だけを元の順のまま残します。ちょうど 60 点は残り、59 点は落ちます。あとで 61 点と 12 点を足してから取り出すと、そのときの scores から選び直すので、61 点も入ります。',
    rows: [
      [{ id: 'scores', label: '8 つの点数', detail: '72 45 88 60 95 31 59 100', tone: 'value' }],
      [{ id: 'keep', label: '60 以上なので残す', detail: '72 88 60 95 100', tone: 'success' }, { id: 'drop', label: '60 未満なので落とす', detail: '45 31 59', tone: 'warning' }],
      [{ id: 'out', label: '1 回目に取り出す', detail: '72,88,60,95,100', tone: 'success' }],
      [{ id: 'add', label: 'scores に足す', detail: '61 と 12', tone: 'accent' }],
      [{ id: 'again', label: '2 回目に取り出す', detail: '選び直して 72,88,60,95,100,61', tone: 'success' }],
    ],
    edges: [['scores', 'keep'], ['scores', 'drop'], ['keep', 'out'], ['out', 'add'], ['add', 'again']],
  },
  sortWords: {
    summary: 'まず文字数で 3 文字、4 文字、5 文字以上に分かれます。同じ文字数の中は、ThenBy でアルファベット順に並べ直します。',
    rows: [
      [{ id: 'words', label: '元の並び', detail: 'banana fig cherry kiwi apple date pear ant', tone: 'value' }],
      [{ id: 'l3', label: '3 文字', detail: 'fig ant → ant fig' }, { id: 'l4', label: '4 文字', detail: 'kiwi date pear → date kiwi pear' }, { id: 'l5', label: '5 文字以上', detail: 'apple ／ banana cherry' }],
      [{ id: 'out', label: '並べ替えた結果', detail: 'ant fig date kiwi pear apple banana cherry', tone: 'success' }],
    ],
    edges: [['words', 'l3'], ['words', 'l4'], ['words', 'l5'], ['l3', 'out'], ['l4', 'out'], ['l5', 'out']],
  },
  waitReport: {
    summary: '同じ 3 つの問いを、並びを変えて調べます。30 分以上の最初の待ち、0 分の窓口があるか、全部が 60 分未満か、です。最初の長い待ちは、並べ替えずに前から探します。29 1 59 は、どれも境目の 1 つ手前か 1 つ先なので、境目を 1 つずらして書くと答えが変わります。空の並びでは、All は True になります。',
    rows: [
      [{ id: 'a', label: '12 0 35 8 40', detail: '5 つの窓口', tone: 'value' }, { id: 'c', label: '60 0', detail: '2 つの窓口', tone: 'value' }, { id: 'd', label: '12 65 31', detail: '3 つの窓口', tone: 'value' }, { id: 'f', label: '29 1 59', detail: '境目のすぐそば', tone: 'value' }, { id: 'e', label: '空', detail: '窓口がない', tone: 'value' }],
      [{ id: 'a1', label: '30 以上の最初', detail: '35' }, { id: 'c1', label: '30 以上の最初', detail: '60' }, { id: 'd1', label: '30 以上の最初', detail: '前から見て 65' }, { id: 'f1', label: '30 以上の最初', detail: '29 は足りない → 59' }, { id: 'e1', label: '30 以上の最初', detail: 'ない → -1', tone: 'warning' }],
      [{ id: 'a2', label: '0 があるか', detail: 'True' }, { id: 'c2', label: '0 があるか', detail: 'True' }, { id: 'd2', label: '0 があるか', detail: 'False' }, { id: 'f2', label: '0 があるか', detail: '1 は 0 ではない → False' }, { id: 'e2', label: '0 があるか', detail: 'False' }],
      [{ id: 'a3', label: '全部 60 未満か', detail: 'True', tone: 'success' }, { id: 'c3', label: '全部 60 未満か', detail: '60 があるので False', tone: 'warning' }, { id: 'd3', label: '全部 60 未満か', detail: '65 があるので False', tone: 'warning' }, { id: 'f3', label: '全部 60 未満か', detail: '59 も 60 未満 → True', tone: 'success' }, { id: 'e3', label: '全部 60 未満か', detail: '調べる値がないので True', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['c', 'c1'], ['d', 'd1'], ['f', 'f1'], ['e', 'e1'], ['a1', 'a2'], ['c1', 'c2'], ['d1', 'd2'], ['f1', 'f2'], ['e1', 'e2'], ['a2', 'a3'], ['c2', 'c3'], ['d2', 'd3'], ['f2', 'f3'], ['e2', 'e3']],
  },
  pageSteps: {
    summary: '3 曲ずつの 2 ページ目は、前の 1 ページ分の 3 曲を飛ばしてから 3 曲取ります。4 ページ目は飛ばす数が 9 で、曲の数の 7 以上なので、Skip を呼ばずに、すぐ空のリストを返します。とても大きなページ番号でも、飛ばす数を long で求めてから同じように比べ、すぐ空のリストを返します。',
    rows: [
      [{ id: 'songs', label: '7 曲', detail: '朝 海 星 風 雪 月 花', tone: 'value' }],
      [{ id: 'p2', label: '(2 - 1) × 3', detail: '3 曲飛ばす' }, { id: 'p4', label: '(4 - 1) × 3', detail: '飛ばす数は 9', tone: 'warning' }, { id: 'pm', label: '(int.MaxValue - 1) × 4', detail: 'long で 8589934584', tone: 'warning' }],
      [{ id: 'p2b', label: 'Skip(3).Take(3)', detail: '風 雪 月' }, { id: 'p4b', label: '9 は 7 曲以上', detail: 'Skip を呼ばずに、すぐ空のリストを返す', tone: 'accent' }, { id: 'pmb', label: '8589934584 は 7 曲以上', detail: 'Skip を呼ばずに、すぐ空のリストを返す', tone: 'accent' }],
      [{ id: 'p2c', label: 'ToList()', detail: '風,雪,月', tone: 'success' }, { id: 'p4c', label: '返ってきた空のリスト', detail: 'なし と表示', tone: 'success' }, { id: 'pmc', label: '返ってきた空のリスト', detail: 'なし と表示', tone: 'success' }],
    ],
    edges: [['songs', 'p2'], ['songs', 'p4'], ['songs', 'pm'], ['p2', 'p2b'], ['p4', 'p4b'], ['pm', 'pmb'], ['p2b', 'p2c'], ['p4b', 'p4c'], ['pmb', 'pmc']],
  },
  orderTotals: {
    summary: '1000 円以上の注文は A-1、A-3、A-5、A-7 の 4 件で、合計は 9300 円です。高い順に並べた上位 2 件は A-3 と A-5 です。',
    rows: [
      [{ id: 'all', label: '7 件の注文', detail: '1200 300 4500 800 2600 150 1000', tone: 'value' }],
      [{ id: 'big', label: '1000 円以上', detail: 'A-1 ／ A-3 ／ A-5 ／ A-7' }],
      [{ id: 'top', label: '高い順の上位 2 件', detail: 'A-3 → A-5', tone: 'success' }, { id: 'sum', label: '合計', detail: '1200 + 4500 + 2600 + 1000 = 9300', tone: 'success' }],
    ],
    edges: [['all', 'big'], ['big', 'top'], ['big', 'sum']],
  },
  joinOrders: {
    summary: 'Join は、顧客の番号と注文の顧客番号が同じものだけを組にします。注文のない夏男と、顧客のいない番号 4 の皿は、結果に出てきません。',
    rows: [
      [{ id: 'customers', label: '顧客', detail: '1 春子 ／ 2 夏男 ／ 3 秋代', tone: 'value' }, { id: 'orders', label: '注文', detail: '3 本 ／ 1 傘 ／ 3 ペン ／ 4 皿', tone: 'value' }],
      [{ id: 'haruko', label: '春子 (1)', detail: '1 の注文: 傘' }, { id: 'akiyo', label: '秋代 (3)', detail: '3 の注文: 本、ペン' }, { id: 'left', label: '組にならない', detail: '夏男 ／ 皿 (4)', tone: 'warning' }],
      [{ id: 'result', label: '結果は顧客の順', detail: '春子: 傘 → 秋代: 本 → 秋代: ペン', tone: 'success' }],
    ],
    edges: [['customers', 'haruko'], ['customers', 'akiyo'], ['customers', 'left'], ['orders', 'haruko'], ['orders', 'akiyo'], ['orders', 'left'], ['haruko', 'result'], ['akiyo', 'result']],
  },
  toListOnce: {
    summary: 'ToList を付けると、5 品の税込みの計算は 5 回だけで、Max、Sum、Min は保存した値を読みます。付けないと、使うたびに 5 回ずつ計算し直して 15 回になります。税込みの値段は、先に long にしてから (long)p + p / 10 で足すので、20 億円の税込み 22 億円も、19 億円と 2 億円の税込みの合計 23 億 1000 万円も、そのまま数えられます。',
    rows: [
      [{ id: 'list', label: 'Select して ToList', detail: 'ここで 5 つ計算して保存', tone: 'success' }, { id: 'lazy', label: 'Select だけ', detail: 'まだ計算しない', tone: 'warning' }],
      [{ id: 'list1', label: 'Max', detail: '保存した 5 つを読む' }, { id: 'lazy1', label: 'Max', detail: '5 つ計算する' }],
      [{ id: 'list2', label: 'Sum と Min', detail: '読むだけ' }, { id: 'lazy2', label: 'Sum と Min', detail: 'また 5 つずつ計算する' }],
      [{ id: 'list3', label: 'calls', detail: '5', tone: 'success' }, { id: 'lazy3', label: 'calls', detail: '15', tone: 'warning' }],
      [{ id: 'long', label: 'どちらも (long)p + p / 10 で足す', detail: '20 億円 → 2200000000 ／ 19 億円と 2 億円の合計 → 2310000000。int のままなら、マイナスに変わるか Sum が例外を投げる', tone: 'accent' }],
    ],
    edges: [['list', 'list1'], ['lazy', 'lazy1'], ['list1', 'list2'], ['lazy1', 'lazy2'], ['list2', 'list3'], ['lazy2', 'lazy3'], ['list3', 'long'], ['lazy3', 'long']],
  },
  groupLetters: {
    summary: '頭文字でまとめると、c、b、a の順に出てきたグループができます。Key で並べ替えてから、それぞれの単語の数を数えます。',
    rows: [
      [{ id: 'words', label: '6 つの単語', detail: 'cherry banana apple blueberry avocado blackberry', tone: 'value' }],
      [{ id: 'c', label: 'c のグループ', detail: 'cherry' }, { id: 'b', label: 'b のグループ', detail: 'banana blueberry blackberry' }, { id: 'a', label: 'a のグループ', detail: 'apple avocado' }],
      [{ id: 'sorted', label: 'Key で並べ替え', detail: 'a: 2 → b: 3 → c: 1', tone: 'success' }],
    ],
    edges: [['words', 'c'], ['words', 'b'], ['words', 'a'], ['c', 'sorted'], ['b', 'sorted'], ['a', 'sorted']],
  },
  teamsFlat: {
    summary: 'SelectMany は、チームごとのメンバーの並びを 1 本につなげます。だれもいない緑は何も足しません。2 人以上のチームは赤と黄です。あとで白のチームを足してから取り出すと、そのときの teams から作り直すので、白も入ります。',
    rows: [
      [{ id: 'red', label: '赤', detail: 'アイ' }, { id: 'blue', label: '青', detail: 'ウ' }, { id: 'green', label: '緑', detail: 'なし', tone: 'warning' }, { id: 'yellow', label: '黄', detail: 'エオカ' }],
      [{ id: 'flat', label: 'SelectMany でつなぐ', detail: 'ア,イ,ウ,エ,オ,カ', tone: 'success' }, { id: 'big', label: '2 人以上', detail: '赤,黄', tone: 'success' }],
      [{ id: 'flat2', label: '白 (キ ク) を足して取り出す', detail: 'ア,イ,ウ,エ,オ,カ,キ,ク', tone: 'success' }, { id: 'big2', label: '白を足して取り出す', detail: '赤,黄,白', tone: 'success' }],
    ],
    edges: [['red', 'flat'], ['blue', 'flat'], ['green', 'flat'], ['yellow', 'flat'], ['red', 'big'], ['yellow', 'big'], ['flat', 'flat2'], ['big', 'big2']],
  },
  loanShelf: {
    summary: '借りるたびに棚の本が 1 冊減り、返すと 1 冊戻ります。図鑑は using の中で先に自分で返すので、using を抜けるときの 2 回目の Dispose では何もしません。途中で例外が起きても、catch へ進む前に返します。',
    rows: [
      [{ id: 'a', label: '図鑑 を借りる', detail: '棚: 1 冊' }, { id: 'e', label: '絵本 を借りる', detail: '棚: 1 冊' }],
      [{ id: 'a1', label: '辞書 を借りて返す', detail: '棚: 0 冊 → 棚: 1 冊' }, { id: 'e1', label: 'throw', detail: 'ページが破れていた', tone: 'warning' }],
      [{ id: 'a2', label: 'a.Dispose() を自分で呼ぶ', detail: '図鑑 を返す → 棚: 2 冊。返した印を付ける', tone: 'accent' }, { id: 'e2', label: 'using を抜ける', detail: '絵本 を返す', tone: 'accent' }],
      [{ id: 'a3', label: '外側の } を抜ける', detail: 'もう返したので何もしない → 棚: 2 冊', tone: 'success' }, { id: 'e3', label: 'catch で表示', detail: 'ページが破れていた → 棚: 2 冊', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['e', 'e1'], ['a1', 'a2'], ['e1', 'e2'], ['a2', 'a3'], ['e2', 'e3']],
  },
  burnerScopes: {
    summary: '波かっこの中で宣言したフライパンは、その } で火を止めます。鍋は Cook の最後まで使うので、メソッドを抜けるときに火を止めます。',
    rows: [
      [{ id: 'pot', label: 'using var pot', detail: '鍋: 火をつけた' }],
      [{ id: 'pan', label: '{ の中で using var pan', detail: 'フライパン: 火をつけた' }],
      [{ id: 'fry', label: '野菜を炒める', detail: '鍋とフライパンの両方がついている' }],
      [{ id: 'close', label: '内側の } を抜ける', detail: 'フライパン: 火を止めた', tone: 'success' }],
      [{ id: 'stew', label: 'スープを煮込む', detail: '鍋だけがついている' }],
      [{ id: 'end', label: 'Cook を抜ける', detail: '鍋: 火を止めた', tone: 'success' }],
    ],
    edges: [['pot', 'pan'], ['pan', 'fry'], ['fry', 'close'], ['close', 'stew'], ['stew', 'end']],
  },
  brewOrder: {
    summary: 'BrewAsync は、お湯を沸かし始めたと表示してから boil を呼び、await で一度戻ります。確かめる側の boil は、呼ばれると、やかんを火にかけたと表示します。その間に呼び出した側がカップを出し、沸いた合図を出します。合図を受けてから、続きの表示が出ます。合図は確かめる側が出すので、時計の速さで順番が変わることはありません。',
    rows: [
      [{ id: 'call', label: 'BrewAsync("緑茶", boil)', detail: '緑茶: お湯を沸かし始める' }],
      [{ id: 'boil', label: 'boil() を呼ぶ', detail: '確かめる側の boil が、やかんを火にかけたと表示して合図の Task を返す' }],
      [{ id: 'await', label: 'その Task を await', detail: '合図がまだなので、呼び出した側へ一度戻る', tone: 'accent' }],
      [{ id: 'cup', label: '呼び出した側の続き', detail: 'カップを出す' }],
      [{ id: 'signal', label: 'greenWater.SetResult()', detail: '沸いた合図を出す', tone: 'accent' }],
      [{ id: 'resume', label: 'BrewAsync の続き', detail: '緑茶: お湯が沸いた' }],
      [{ id: 'done', label: 'await green の結果', detail: '緑茶 ができた', tone: 'success' }],
    ],
    edges: [['call', 'boil'], ['boil', 'await'], ['await', 'cup'], ['cup', 'signal'], ['signal', 'resume'], ['resume', 'done']],
  },
  firstReply: {
    summary: 'WhenAny は、先に終わった Task を返します。どちらが先かは、渡した順ではなく、確かめる側が先に届けたほうで決まります。先に届いた返事で決まったあと、遅いほうは休みの失敗で届きます。先に終わったほうだけを await していれば、その失敗は答えに入らず、確かめる側の catch が受け取ります。',
    rows: [
      [{ id: 'a', label: 'B 店を先に届ける', detail: 'A 店はまだ', tone: 'value' }, { id: 'c', label: 'C 店を先に届ける', detail: 'D 店はまだ', tone: 'value' }, { id: 'e', label: 'F 店はもう終わっている', detail: 'E 店はまだ', tone: 'value' }],
      [{ id: 'a1', label: 'WhenAny が返す', detail: 'B 店の Task' }, { id: 'c1', label: 'WhenAny が返す', detail: 'C 店の Task' }, { id: 'e1', label: 'WhenAny が返す', detail: 'F 店の Task' }],
      [{ id: 'a2', label: 'await first', detail: 'B 店', tone: 'success' }, { id: 'c2', label: 'await first', detail: 'C 店', tone: 'success' }, { id: 'e2', label: 'await first', detail: 'F 店', tone: 'success' }],
      [{ id: 'a3', label: 'A 店はあとで失敗', detail: '確かめる側の catch: A 店は休み', tone: 'warning' }, { id: 'c3', label: 'D 店はあとで失敗', detail: '確かめる側の catch: D 店は休み', tone: 'warning' }, { id: 'e3', label: 'E 店はあとで失敗', detail: '確かめる側の catch: E 店は休み', tone: 'warning' }],
    ],
    edges: [['a', 'a1'], ['c', 'c1'], ['e', 'e1'], ['a1', 'a2'], ['c1', 'c2'], ['e1', 'e2'], ['a2', 'a3'], ['c2', 'c3'], ['e2', 'e3']],
  },
  packCancel: {
    summary: '詰める前に毎回確かめるので、2 箱目のあとで頼むと 3 箱目の前で止まり、2 箱で中止を返します。4 箱目のあとなら 4 箱で中止です。最後の 5 箱目のあとで頼んでも、もう次の箱がないので、5 箱すべて詰めたを返します。始める前から頼んであれば、0 箱で中止です。',
    rows: [
      [{ id: 'two', label: '2 箱目のあとで頼む', detail: '1 → 2 箱目を詰めた', tone: 'accent' }, { id: 'last', label: '5 箱目のあとで頼む', detail: '1 → 5 箱目を詰めた', tone: 'accent' }, { id: 'early', label: '始める前に頼む', detail: 'early.Cancel()', tone: 'accent' }],
      [{ id: 'two1', label: 'i = 3 の最初', detail: 'IsCancellationRequested は true', tone: 'warning' }, { id: 'last1', label: 'i = 6', detail: 'ループの条件で、もう終わる' }, { id: 'early1', label: 'i = 1 の最初', detail: 'IsCancellationRequested は true', tone: 'warning' }],
      [{ id: 'two2', label: 'return', detail: '2 箱で中止', tone: 'success' }, { id: 'last2', label: 'return', detail: '5 箱すべて詰めた', tone: 'success' }, { id: 'early2', label: 'return', detail: '0 箱で中止', tone: 'success' }],
    ],
    edges: [['two', 'two1'], ['last', 'last1'], ['early', 'early1'], ['two1', 'two2'], ['last1', 'last2'], ['early1', 'early2']],
  },
  uploadDispose: {
    summary: 'await using で宣言すると、メソッドの終わりで DisposeAsync を待ちます。送り終えて切ったと表示されるまで、次の動画には進みません。3 つ目の音声は check が例外を投げますが、それでも後片付けを待ってから catch へ進みます。',
    rows: [
      [{ id: 'open', label: 'await using var upload', detail: '写真: つなぐ' }, { id: 'open3', label: 'await using var upload', detail: '音声: つなぐ' }],
      [{ id: 'send', label: 'SendAsync の本体', detail: '写真 を送る → check()' }, { id: 'send3', label: 'SendAsync の本体', detail: '音声 を送る → check() が例外', tone: 'warning' }],
      [{ id: 'end', label: 'メソッドの終わり', detail: 'DisposeAsync を await する', tone: 'accent' }, { id: 'end3', label: '例外で抜ける前', detail: 'DisposeAsync を await する', tone: 'accent' }],
      [{ id: 'wait', label: '10 ミリ秒待つ', detail: '写真: 送り終えて切った' }, { id: 'wait3', label: '10 ミリ秒待つ', detail: '音声: 送り終えて切った' }],
      [{ id: 'next', label: 'await SendAsync が終わる', detail: '次の 動画 へ進む', tone: 'success' }, { id: 'next3', label: '確かめる側の catch', detail: '音声 は途中で切れた', tone: 'success' }],
    ],
    edges: [['open', 'send'], ['open3', 'send3'], ['send', 'end'], ['send3', 'end3'], ['end', 'wait'], ['end3', 'wait3'], ['wait', 'next'], ['wait3', 'next3']],
  },
  countersThree: {
    summary: '上限の違う 4 つのカウンターを 5 回ずつ増やします。上限 3 は 3 回目、上限 1 は 1 回目、上限 5 は 5 回目に 1 度だけ知らせ、上限 10 は 5 回では届かないので知らせません。知らせを受けた時点の値は、どれも上限と同じです。',
    rows: [
      [{ id: 'c3', label: 'Counter(3)', detail: '5 回増やす', tone: 'value' }, { id: 'c1', label: 'Counter(1)', detail: '5 回増やす', tone: 'value' }, { id: 'c10', label: 'Counter(10)', detail: '5 回増やす', tone: 'value' }, { id: 'c5', label: 'Counter(5)', detail: '5 回増やす', tone: 'value' }],
      [{ id: 'c3a', label: 'Value が 3 の回', detail: '3 回目だけ', tone: 'accent' }, { id: 'c1a', label: 'Value が 1 の回', detail: '1 回目だけ', tone: 'accent' }, { id: 'c10a', label: 'Value が 10 の回', detail: 'ない', tone: 'warning' }, { id: 'c5a', label: 'Value が 5 の回', detail: '最後の 5 回目', tone: 'accent' }],
      [{ id: 'c3b', label: '表示', detail: '上限 3 に到達(このときの値 3)→ 最終値 5', tone: 'success' }, { id: 'c1b', label: '表示', detail: '上限 1 に到達(このときの値 1)→ 最終値 5', tone: 'success' }, { id: 'c10b', label: '表示', detail: '最終値 5 だけ', tone: 'success' }, { id: 'c5b', label: '表示', detail: '上限 5 に到達(このときの値 5)→ 最終値 5', tone: 'success' }],
    ],
    edges: [['c3', 'c3a'], ['c1', 'c1a'], ['c10', 'c10a'], ['c5', 'c5a'], ['c3a', 'c3b'], ['c1a', 'c1b'], ['c10a', 'c10b'], ['c5a', 'c5b']],
  },
  stockSetSteps: {
    summary: 'りんごの Set(2) では、今の 5 を old に控えてから _count を 2 に書き換えます。控えた 5 と新しい 2 を EventArgs に入れて知らせるので、Print は 5 個から 2 個への変化を表示できます。',
    rows: [
      [{ id: 'call', label: 'apple.Set(2)', detail: '_count は 5' }],
      [{ id: 'check', label: '2 は 5 と違う', detail: '知らせる側へ進む' }],
      [{ id: 'keep', label: '前の数を控える', detail: 'old = 5', tone: 'value' }],
      [{ id: 'write', label: '書き換える', detail: '_count = 2', tone: 'accent' }],
      [{ id: 'args', label: 'EventArgs を作る', detail: 'りんご ／ 5 ／ 2' }],
      [{ id: 'print', label: 'Print が表示', detail: 'りんご: 5 個 -> 2 個', tone: 'success' }],
    ],
    edges: [['call', 'check'], ['check', 'keep'], ['keep', 'write'], ['write', 'args'], ['args', 'print']],
  },
  evenNegative: {
    summary: 'マイナスの奇数を 2 で割った余りは -1 です。余りが 0 かどうかで調べれば、-3 も -8 も正しく判定できます。クラス名から呼んでも、同じメソッドが動きます。',
    rows: [
      [{ id: 'a', label: '(-3).IsEven()', detail: 'n = -3', tone: 'value' }, { id: 'b', label: '(-8).IsEven()', detail: 'n = -8', tone: 'value' }, { id: 'c', label: 'IntExtensions.IsEven(11)', detail: 'n = 11', tone: 'value' }],
      [{ id: 'a1', label: 'n % 2', detail: '-1' }, { id: 'b1', label: 'n % 2', detail: '0' }, { id: 'c1', label: 'n % 2', detail: '1' }],
      [{ id: 'a2', label: '0 と同じか', detail: 'False', tone: 'success' }, { id: 'b2', label: '0 と同じか', detail: 'True', tone: 'success' }, { id: 'c2', label: '0 と同じか', detail: 'False', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']],
  },
  truncateEdges: {
    summary: '6 文字の 123456 は 5 文字を 1 文字だけ超えるので切り詰めます。最大 3 文字なら先頭 3 文字、最大 0 文字なら点だけが残ります。',
    rows: [
      [{ id: 'a', label: '"123456" と 5', detail: '6 文字', tone: 'value' }, { id: 'b', label: '"こんにちは世界" と 3', detail: '7 文字', tone: 'value' }, { id: 'c', label: '"abc" と 0', detail: '3 文字', tone: 'value' }],
      [{ id: 'a1', label: '最大を超える', detail: '6 > 5' }, { id: 'b1', label: '最大を超える', detail: '7 > 3' }, { id: 'c1', label: '最大を超える', detail: '3 > 0' }],
      [{ id: 'a2', label: '先頭 5 文字 + 点', detail: '12345...', tone: 'success' }, { id: 'b2', label: '先頭 3 文字 + 点', detail: 'こんに...', tone: 'success' }, { id: 'c2', label: '先頭 0 文字 + 点', detail: '...', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']],
  },
  palindromeEdges: {
    summary: '1 文字の a は比べる組がないので回文です。ab は最初の組で違います。abca は両端が同じでも、内側の b と c で違うので回文ではありません。',
    rows: [
      [{ id: 'a', label: '"a"', detail: '1 文字', tone: 'value' }, { id: 'b', label: '"ab"', detail: '2 文字', tone: 'value' }, { id: 'c', label: '"abca"', detail: '4 文字', tone: 'value' }],
      [{ id: 'a1', label: '比べる組', detail: '0 組' }, { id: 'b1', label: '両端', detail: 'a ≠ b', tone: 'warning' }, { id: 'c1', label: '両端', detail: 'a = a' }],
      [{ id: 'a2', label: '違いがない', detail: 'True', tone: 'success' }, { id: 'b2', label: 'ここで終わる', detail: 'False', tone: 'success' }, { id: 'c2', label: '一つ内側', detail: 'b ≠ c', tone: 'warning' }],
      [{ id: 'c3', label: 'ここで終わる', detail: 'False', tone: 'success' }],
    ],
    edges: [['a', 'a1'], ['b', 'b1'], ['c', 'c1'], ['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2'], ['c2', 'c3']],
  },
  lastMatchLoop: {
    summary: 't >= 25 の場合を 1 つずつ追います。result は -1 から始まり、25 と 30 で覚え直します。合わない 18 と 22 では変わらないので、最後に 30 が残ります。',
    rows: [
      [{ id: 'start', label: '始め', detail: 'result = -1' }],
      [{ id: 'v12', label: '12', detail: '合わない → -1 のまま' }],
      [{ id: 'v25', label: '25', detail: '合う → result = 25', tone: 'accent' }],
      [{ id: 'v18', label: '18', detail: '合わない → 25 のまま' }],
      [{ id: 'v30', label: '30', detail: '合う → result = 30', tone: 'accent' }],
      [{ id: 'v22', label: '22', detail: '合わない → 30 のまま' }],
      [{ id: 'end', label: '返す値', detail: '30', tone: 'success' }],
    ],
    edges: [['start', 'v12'], ['v12', 'v25'], ['v25', 'v18'], ['v18', 'v30'], ['v30', 'v22'], ['v22', 'end']],
  },
  doorException: {
    summary: '2 回目の Visit では、中にいる間に例外が起きます。using のブロックを抜けるときに Dispose が先に呼ばれ、ドアを閉じてから catch へ進みます。',
    rows: [
      [{ id: 'open', label: 'Visit(true)', detail: 'ドアを開けた' }],
      [{ id: 'in', label: 'using の中', detail: '中に入る' }],
      [{ id: 'throw', label: 'throw', detail: '忘れ物', tone: 'warning' }],
      [{ id: 'close', label: 'ブロックを抜ける前', detail: 'Dispose → ドアを閉じた', tone: 'accent' }],
      [{ id: 'catch', label: '確かめる側の catch', detail: '忘れ物に気づいた' }],
      [{ id: 'out', label: 'その後', detail: '外に出た', tone: 'success' }],
    ],
    edges: [['open', 'in'], ['in', 'throw'], ['throw', 'close'], ['close', 'catch'], ['catch', 'out']],
  },
  burnerCompare: {
    summary: '波かっこがないと、フライパンも鍋と一緒にメソッドの終わりまで火がついたままです。波かっこで囲むと、炒め終えたところで火を止めます。',
    rows: [
      [{ id: 'none', label: '波かっこなし', detail: 'pan もメソッドの終わりまで', tone: 'warning' }, { id: 'brace', label: '波かっこで囲む', detail: 'pan は } まで', tone: 'success' }],
      [{ id: 'none1', label: '野菜を炒める', detail: '鍋とフライパン' }, { id: 'brace1', label: '野菜を炒める', detail: '鍋とフライパン' }],
      [{ id: 'none2', label: 'スープを煮込む', detail: 'フライパンもまだついている', tone: 'warning' }, { id: 'brace2', label: '} を抜ける', detail: 'フライパン: 火を止めた', tone: 'success' }],
      [{ id: 'none3', label: 'メソッドの終わり', detail: 'フライパン → 鍋 の順に止める' }, { id: 'brace3', label: 'スープを煮込む', detail: '鍋だけがついている' }],
    ],
    edges: [['none', 'none1'], ['brace', 'brace1'], ['none1', 'none2'], ['brace1', 'brace2'], ['none2', 'none3'], ['brace2', 'brace3']],
  },
  pendingCheck: {
    summary: 'await wait() では、まず確かめる側の wait が呼ばれて、合図を待ちに入ると表示します。確かめる側が合図を出すまで、メソッドは待ちの途中で一度戻るので、合図の前の IsCompleted は False です。待たずに足すと、戻る前に終わってしまい True になります。合図は確かめる側が出すので、パソコンの速さで結果が変わることはありません。',
    rows: [
      [{ id: 'wait', label: 'await wait() あり', detail: 'AddAfterWaitAsync(2, 9, ...)', tone: 'success' }, { id: 'nowait', label: '待たずに足す', detail: 'AddAfterWaitAsync(2, 9, ...)', tone: 'warning' }],
      [{ id: 'wait0', label: 'wait が呼ばれる', detail: '2 + 9: 合図を待ちに入る' }, { id: 'nowait0', label: 'wait を呼ばない', detail: '待ちに入るの表示が出ない', tone: 'warning' }],
      [{ id: 'wait1', label: '合図がまだ', detail: 'await で一度戻る。まだ途中' }, { id: 'nowait1', label: '最後まで一気に進む', detail: 'もう 11 が出ている' }],
      [{ id: 'wait2', label: '合図の前の IsCompleted', detail: 'False', tone: 'success' }, { id: 'nowait2', label: '合図の前の IsCompleted', detail: 'True', tone: 'warning' }],
      [{ id: 'wait3', label: 'SetResult() で合図', detail: '続きから再開 → 2 + 9 = 11', tone: 'success' }],
    ],
    edges: [['wait', 'wait0'], ['nowait', 'nowait0'], ['wait0', 'wait1'], ['nowait0', 'nowait1'], ['wait1', 'wait2'], ['nowait1', 'nowait2'], ['wait2', 'wait3']],
  },
  catchFive: {
    summary: '5 つの文字列のうち、abc と x1 は数に変換できません。ShowAsync の中の catch が受け止めて表示するので、確かめる側は止まらずに最後まで進みます。',
    rows: [
      [{ id: 't1', label: '12', detail: '24' }, { id: 't2', label: 'abc', detail: '失敗', tone: 'warning' }, { id: 't3', label: '7', detail: '14' }, { id: 't4', label: 'x1', detail: '失敗', tone: 'warning' }, { id: 't5', label: '-3', detail: '-6' }],
      [{ id: 'ok', label: 'await の結果を表示', detail: '12 -> 24 ／ 7 -> 14 ／ -3 -> -6', tone: 'success' }, { id: 'ng', label: 'catch で受け止める', detail: '変換できません: abc ／ x1', tone: 'accent' }],
      [{ id: 'end', label: '5 つとも終えた', detail: '最後まで進んだ', tone: 'success' }],
    ],
    edges: [['t1', 'ok'], ['t3', 'ok'], ['t5', 'ok'], ['t2', 'ng'], ['t4', 'ng'], ['ok', 'end'], ['ng', 'end']],
  },
  powersRestart: {
    summary: '1 回目は、1000 以上の 1024 が来たところで止めました。Powers() をもう一度呼ぶと、続きの 2048 からではなく、新しく 1 から数え直します。3 個集めたところで break するので、4 個目は作りません。',
    rows: [
      [{ id: 'first', label: '1 回目の Powers()', detail: '1,2,4,…,512 を集めた' }],
      [{ id: 'stop1', label: '1024 で止めた', detail: '止めた値: 1024', tone: 'accent' }],
      [{ id: 'call', label: 'もう一度 Powers()', detail: 'value はまた 1 から' }],
      [{ id: 'take', label: '1 ／ 2 ／ 4 を受け取る', detail: 'リストの数が 3 になる' }],
      [{ id: 'stop', label: 'break', detail: '8 は作らない', tone: 'accent' }],
      [{ id: 'out', label: '表示', detail: '1,2,4', tone: 'success' }],
    ],
    edges: [['first', 'stop1'], ['stop1', 'call'], ['call', 'take'], ['take', 'stop'], ['stop', 'out']],
  },
  lambdaRemove: {
    summary: '-= に reader を渡すと、登録した関数そのものが外れます。同じ形のラムダ式を新しく書いて渡しても、別の関数なので何も外れず、読者にも届き続けます。',
    rows: [
      [{ id: 'same', label: '-= reader', detail: '登録したのと同じ関数', tone: 'success' }, { id: 'other', label: '-= 新しく書いたラムダ式', detail: '形は同じでも別の関数', tone: 'warning' }],
      [{ id: 'same1', label: '外れるもの', detail: 'reader', tone: 'success' }, { id: 'other1', label: '外れるもの', detail: 'なし', tone: 'warning' }],
      [{ id: 'same2', label: '速報 3', detail: '記録: 速報 3 だけ' }, { id: 'other2', label: '速報 3', detail: '読者にも記録にも届く' }],
    ],
    edges: [['same', 'same1'], ['other', 'other1'], ['same1', 'same2'], ['other1', 'other2']],
  },
  traysTwice: {
    summary: 'Work を呼ぶたびに、A、B、C の順に取得し、処理のあとで C、B、A の順に解放します。2 回目は処理の途中で例外が起きますが、using 宣言なので、解放を済ませてから確かめる側の catch へ進みます。',
    rows: [
      [{ id: 'w1', label: 'Work("1 回目", ...)', detail: 'A → B → C を取得' }, { id: 'w2', label: 'Work("2 回目", ...)', detail: 'A → B → C を取得' }],
      [{ id: 'w1a', label: '処理', detail: '1 回目の処理 → step() は何もしない' }, { id: 'w2a', label: '処理', detail: '2 回目の処理 → step() が例外', tone: 'warning' }],
      [{ id: 'w1b', label: 'メソッドを抜ける前', detail: 'C → B → A を解放', tone: 'success' }, { id: 'w2b', label: '例外で抜ける前', detail: 'C → B → A を解放', tone: 'success' }],
      [{ id: 'next', label: '確かめる側', detail: '次へ', tone: 'accent' }, { id: 'catch', label: '確かめる側の catch', detail: 'トレーを落とした', tone: 'accent' }],
    ],
    edges: [['w1', 'w1a'], ['w2', 'w2a'], ['w1a', 'w1b'], ['w2a', 'w2b'], ['w1b', 'next'], ['w2b', 'catch']],
  },
  anyOrAll: {
    summary: 'B 店がうまく届き、遅れた A 店は休みの失敗で届く場合を比べます。WhenAny なら、先に届いた B 店で決まり、A 店の失敗は答えに入りません。WhenAll では両方を待つので、A 店の失敗まで待ち、その例外が投げ直されて止まります。',
    rows: [
      [{ id: 'any', label: 'WhenAny(a, b) を await', detail: 'どちらか 1 つが終わるまで', tone: 'success' }, { id: 'all', label: 'WhenAll(a, b) を await', detail: '両方が終わるまで', tone: 'warning' }],
      [{ id: 'any1', label: 'B 店が届く', detail: 'ここで決まる' }, { id: 'all1', label: 'B 店が届く', detail: 'A 店をまだ待つ', tone: 'warning' }],
      [{ id: 'any2', label: 'await first', detail: 'B 店', tone: 'success' }, { id: 'all2', label: 'A 店が失敗で届く', detail: 'A 店は休み が投げ直される', tone: 'warning' }],
      [{ id: 'any3', label: 'A 店の失敗', detail: '確かめる側の catch が受け取る', tone: 'success' }, { id: 'all3', label: '結果', detail: '例外で止まる', tone: 'warning' }],
    ],
    edges: [['any', 'any1'], ['all', 'all1'], ['any1', 'any2'], ['all1', 'all2'], ['any2', 'any3'], ['all2', 'all3']],
  },
  replyDeadline: {
    summary: '確かめる側は、答えの Task と 1 秒の待ちを WhenAny で比べます。先に終わったほうだけを待つ答案は、すぐ決まるので『遅い店を待ってしまった』は表示されません。両方を待つ答案は 1 秒たっても決まらないので、「遅い店を待ってしまった」と表示されます。',
    rows: [
      [{ id: 'any', label: 'WhenAny で待つ答案', detail: '先に終わったほうを使う', tone: 'success' }, { id: 'all', label: 'WhenAll で待つ答案', detail: '両方がそろうまで待つ', tone: 'warning' }],
      [{ id: 'any1', label: 'B 店の返事が届く', detail: 'SetResult("B 店")', tone: 'value' }, { id: 'all1', label: 'B 店の返事が届く', detail: 'SetResult("B 店")', tone: 'value' }],
      [{ id: 'any2', label: '答えの Task', detail: 'B 店で決まった' }, { id: 'all2', label: '答えの Task', detail: 'A 店がまだなので終わらない', tone: 'warning' }],
      [{ id: 'any3', label: '1 秒の待ちと比べる', detail: '答えのほうが先に終わる', tone: 'accent' }, { id: 'all3', label: '1 秒の待ちと比べる', detail: '1 秒の待ちが先に終わる', tone: 'accent' }],
      [{ id: 'any4', label: 'done != answer', detail: 'false → 何も表示しない', tone: 'success' }, { id: 'all4', label: 'done != answer', detail: 'true → 遅い店を待ってしまった', tone: 'warning' }],
      [{ id: 'any5', label: 'A 店が失敗で届く', detail: '答えはもう決まっている' }, { id: 'all5', label: 'A 店が失敗で届く', detail: '両方そろい、A 店の例外が答えに入る', tone: 'warning' }],
      [{ id: 'any6', label: 'await answer', detail: 'B 店 と表示', tone: 'success' }, { id: 'all6', label: 'await answer', detail: '例外が投げ直されて止まる', tone: 'warning' }],
    ],
    edges: [['any', 'any1'], ['all', 'all1'], ['any1', 'any2'], ['all1', 'all2'], ['any2', 'any3'], ['all2', 'all3'], ['any3', 'any4'], ['all3', 'all4'], ['any4', 'any5'], ['all4', 'all5'], ['any5', 'any6'], ['all5', 'all6']],
  },
  forgetAwait: {
    summary: '同じ FailAsync の失敗でも、await すれば、その行で例外が投げ直されて catch に届きます。await を忘れると、例外は Task の中に残ったままで、失敗に気づけません。',
    rows: [
      [{ id: 'wait', label: 'await を付けて呼ぶ', detail: 'await FailAsync();', tone: 'success' }, { id: 'forget', label: 'await を付け忘れる', detail: 'FailAsync();', tone: 'warning' }],
      [{ id: 'wait1', label: 'Task が返る', detail: '終わるまで、ここで待つ' }, { id: 'forget1', label: 'Task が返る', detail: '受け取らずに、次の行へ進む', tone: 'warning' }],
      [{ id: 'wait2', label: '10 ミリ秒後に失敗', detail: '例外が Task の中に入る' }, { id: 'forget2', label: '10 ミリ秒後に失敗', detail: '例外が Task の中に入る' }],
      [{ id: 'wait3', label: 'await の行', detail: '例外が投げ直される', tone: 'accent' }, { id: 'forget3', label: '取り出す行がない', detail: '例外は Task の中に残ったまま', tone: 'warning' }],
      [{ id: 'wait4', label: 'catch が動く', detail: '在庫がない と表示できる', tone: 'success' }, { id: 'forget4', label: 'catch は動かない', detail: '失敗に気づけない', tone: 'warning' }],
    ],
    edges: [['wait', 'wait1'], ['forget', 'forget1'], ['wait1', 'wait2'], ['forget1', 'forget2'], ['wait2', 'wait3'], ['forget2', 'forget3'], ['wait3', 'wait4'], ['forget3', 'forget4']],
  },
  returnMark: {
    summary: '図鑑の Dispose は、自分で 1 回、using を抜けるときに 1 回の、合わせて 2 回呼ばれます。先に返した印を付けてから本を返せば、2 回目は何もしません。印がないと、1 冊の本を 2 回返したことになり、棚が 3 冊に増えます。',
    rows: [
      [{ id: 'mark', label: '返した印を付ける', detail: '棚: 1 冊', tone: 'success' }, { id: 'none', label: '印を付けない', detail: '棚: 1 冊', tone: 'warning' }],
      [{ id: 'mark1', label: 'a.Dispose() を自分で呼ぶ', detail: 'まだ返していないので、先へ進む' }, { id: 'none1', label: 'a.Dispose() を自分で呼ぶ', detail: '返したかどうかを調べない' }],
      [{ id: 'mark2', label: '先に印を付ける', detail: '_disposed = true', tone: 'accent' }, { id: 'none2', label: '何も覚えない', detail: '返したかどうか、あとで分からない', tone: 'warning' }],
      [{ id: 'mark3', label: 'それから本を返す', detail: '図鑑 を返す → 棚: 2 冊' }, { id: 'none3', label: '本を返す', detail: '図鑑 を返す → 棚: 2 冊' }],
      [{ id: 'mark4', label: 'using を抜ける', detail: '2 回目の Dispose はすぐ return' }, { id: 'none4', label: 'using を抜ける', detail: '2 回目の Dispose でまた返す', tone: 'warning' }],
      [{ id: 'mark5', label: '最後の棚', detail: '棚: 2 冊', tone: 'success' }, { id: 'none5', label: '最後の棚', detail: '棚: 3 冊。元の 2 冊より多い', tone: 'warning' }],
    ],
    edges: [['mark', 'mark1'], ['none', 'none1'], ['mark1', 'mark2'], ['none1', 'none2'], ['mark2', 'mark3'], ['none2', 'none3'], ['mark3', 'mark4'], ['none3', 'none4'], ['mark4', 'mark5'], ['none4', 'none5']],
  },
  traysSkipped: {
    summary: '2 回目の Work では、処理の途中で例外が起きます。using 宣言なら、抜ける前に C、B、A を解放します。メソッドの最後に自分で Dispose を書くと、その行まで進めないので、3 つとも解放されません。',
    rows: [
      [{ id: 'decl', label: 'using var で作る', detail: 'A → B → C を取得', tone: 'success' }, { id: 'hand', label: 'var で作り、最後に Dispose', detail: 'A → B → C を取得', tone: 'warning' }],
      [{ id: 'decl1', label: '2 回目の処理', detail: 'step() が例外', tone: 'warning' }, { id: 'hand1', label: '2 回目の処理', detail: 'step() が例外', tone: 'warning' }],
      [{ id: 'decl2', label: 'メソッドを抜ける前', detail: 'C → B → A を解放', tone: 'accent' }, { id: 'hand2', label: '最後の Dispose の行', detail: '進めないので飛ばされる', tone: 'warning' }],
      [{ id: 'decl3', label: '確かめる側の catch', detail: 'トレーを落とした' }, { id: 'hand3', label: '確かめる側の catch', detail: 'トレーを落とした' }],
      [{ id: 'decl4', label: '残っているもの', detail: 'なし。全部解放した', tone: 'success' }, { id: 'hand4', label: '残っているもの', detail: 'A と B と C が取得したまま', tone: 'warning' }],
    ],
    edges: [['decl', 'decl1'], ['hand', 'hand1'], ['decl1', 'decl2'], ['hand1', 'hand2'], ['decl2', 'decl3'], ['hand2', 'hand3'], ['decl3', 'decl4'], ['hand3', 'hand4']],
  },
  packCheckTiming: {
    summary: '始める前から中止を頼んである場合を比べます。詰める前に調べれば、1 箱も詰めずに止まります。詰めたあとで調べると、もう頼まれているのに 1 箱目を詰めてしまいます。',
    rows: [
      [{ id: 'before', label: '詰める前に調べる', detail: 'early.Cancel() は済んでいる', tone: 'success' }, { id: 'after', label: '詰めたあとで調べる', detail: 'early.Cancel() は済んでいる', tone: 'warning' }],
      [{ id: 'before1', label: 'i = 1 の最初', detail: 'token を調べる → true', tone: 'accent' }, { id: 'after1', label: 'i = 1 の最初', detail: 'まだ調べない', tone: 'warning' }],
      [{ id: 'before2', label: 'ここで return', detail: '箱には手を付けない' }, { id: 'after2', label: '1 箱目を詰める', detail: '1 箱目を詰めた と表示', tone: 'warning' }],
      [{ id: 'before3', label: '詰め終えた数', detail: 'i - 1 で 0 箱' }, { id: 'after3', label: 'ここで token を調べる', detail: 'true → return', tone: 'accent' }],
      [{ id: 'before4', label: '返す文字列', detail: '0 箱で中止', tone: 'success' }, { id: 'after4', label: '詰め終えた数', detail: '0 箱のはずが、1 箱になる', tone: 'warning' }],
    ],
    edges: [['before', 'before1'], ['after', 'after1'], ['before1', 'before2'], ['after1', 'after2'], ['before2', 'before3'], ['after2', 'after3'], ['before3', 'before4'], ['after3', 'after4']],
  },
  shippingOrder: {
    summary: '3000 円の注文で、調べる順番を比べます。3000 円は 1000 円以上にも当てはまります。低い境目を先に調べると、そこで return してしまい、3000 円以上の行まで進みません。',
    rows: [
      [{ id: 'high', label: '高い境目から調べる', detail: 'total = 3000', tone: 'success' }, { id: 'low', label: '低い境目から調べる', detail: 'total = 3000', tone: 'warning' }],
      [{ id: 'high1', label: 'total >= 3000', detail: 'true', tone: 'accent' }, { id: 'low1', label: 'total >= 1000', detail: 'true。3000 も当てはまる', tone: 'accent' }],
      [{ id: 'high2', label: 'return 0;', detail: 'ここで終わる' }, { id: 'low2', label: 'return 300;', detail: 'ここで終わってしまう', tone: 'warning' }],
      [{ id: 'high3', label: 'total >= 1000 の行', detail: '調べない' }, { id: 'low3', label: 'total >= 3000 の行', detail: '調べる機会がない', tone: 'warning' }],
      [{ id: 'high4', label: '3000 円の送料', detail: '0 円', tone: 'success' }, { id: 'low4', label: '3000 円の送料', detail: '300 円。0 円にならない', tone: 'warning' }],
    ],
    edges: [['high', 'high1'], ['low', 'low1'], ['high1', 'high2'], ['low1', 'low2'], ['high2', 'high3'], ['low2', 'low3'], ['high3', 'high4'], ['low3', 'low4']],
  },
  notifyTiming: {
    summary: 'りんごの Set(5) で、知らせる順番を比べます。_count を書き換えてから知らせれば、受け取った側が読む Count は 5 です。先に知らせると、受け取った側にはまだ 0 が見えます。',
    rows: [
      [{ id: 'write', label: '書き換えてから知らせる', detail: '_count は 0', tone: 'success' }, { id: 'notify', label: '先に知らせる', detail: '_count は 0', tone: 'warning' }],
      [{ id: 'write1', label: '_count = 5', detail: '新しい数にする', tone: 'accent' }, { id: 'notify1', label: 'Changed で知らせる', detail: '_count はまだ 0', tone: 'warning' }],
      [{ id: 'write2', label: 'Changed で知らせる', detail: '_count はもう 5' }, { id: 'notify2', label: '受け取り手が Count を読む', detail: '0 が返る', tone: 'warning' }],
      [{ id: 'write3', label: '受け取り手が Count を読む', detail: '5 が返る' }, { id: 'notify3', label: '_count = 5', detail: '知らせたあとで書き換わる', tone: 'accent' }],
      [{ id: 'write4', label: '受け取り手の表示', detail: 'りんごの Count: 5 個', tone: 'success' }, { id: 'notify4', label: '受け取り手の表示', detail: 'りんごの Count: 0 個 のまま', tone: 'warning' }],
    ],
    edges: [['write', 'write1'], ['notify', 'notify1'], ['write1', 'write2'], ['notify1', 'notify2'], ['write2', 'write3'], ['notify2', 'notify3'], ['write3', 'write4'], ['notify3', 'notify4']],
  },
  noSubscriber: {
    summary: '最後の登録を外した Ticked は null です。?. を付けて呼ぶと、null のときは呼び出しを飛ばして次の行へ進みます。付けずに呼ぶと、呼ぶ相手がいないので例外で止まります。',
    rows: [
      [{ id: 'safe', label: '?. を付けて呼ぶ', detail: 'Ticked?.Invoke(...)', tone: 'success' }, { id: 'raw', label: '?. を付けずに呼ぶ', detail: 'Ticked.Invoke(...)', tone: 'warning' }],
      [{ id: 'safe1', label: 'Ticked の中身', detail: '登録が 0 件なので null' }, { id: 'raw1', label: 'Ticked の中身', detail: '登録が 0 件なので null' }],
      [{ id: 'safe2', label: 'null か調べる', detail: 'null なので呼ばない', tone: 'accent' }, { id: 'raw2', label: 'そのまま呼ぶ', detail: 'NullReferenceException', tone: 'warning' }],
      [{ id: 'safe3', label: '次の行', detail: '終了 と表示', tone: 'success' }, { id: 'raw3', label: '次の行', detail: '進めずに止まる', tone: 'warning' }],
    ],
    edges: [['safe', 'safe1'], ['raw', 'raw1'], ['safe1', 'safe2'], ['raw1', 'raw2'], ['safe2', 'safe3'], ['raw2', 'raw3']],
  },
  extensionLookup: {
    summary: 'greeter に続けてメソッドを呼ぶと、まず Greeter の中を探します。名前と引数の合うものがなければ、見えている拡張メソッドを探します。どちらにもなければ、コンパイルエラーになります。',
    rows: [
      [{ id: 'call', label: 'greeter に続けて呼ぶ', detail: '名前と引数を見て、相手を探す', tone: 'value' }],
      [{ id: 'inside', label: 'Greeter の中を探す', detail: '名前と引数の合うメソッドがあるか', tone: 'accent' }],
      [{ id: 'own', label: 'ある: greeter.Hello()', detail: '中の Hello() を呼ぶ', tone: 'success' }, { id: 'next', label: 'ない: greeter.Hello("世界")', detail: '拡張メソッドを探す' }],
      [{ id: 'visible', label: '見えている拡張メソッドを探す', detail: '別の名前空間にあるなら、using で取り込んでおく', tone: 'accent' }],
      [{ id: 'found', label: 'ある', detail: 'greeter を最初の引数に入れて呼ぶ', tone: 'success' }, { id: 'missing', label: 'ない', detail: 'メソッドが見つからず、コンパイルエラー', tone: 'warning' }],
    ],
    edges: [['call', 'inside'], ['inside', 'own'], ['inside', 'next'], ['next', 'visible'], ['visible', 'found'], ['visible', 'missing']],
  },
  evenRemainder: {
    summary: '-3 を 2 で割った余りは 1 ではなく -1 です。余りが 0 かどうかで調べれば、奇数だと分かります。余りが 1 でなければ偶数だと考えると、-3 まで偶数になってしまいます。',
    rows: [
      [{ id: 'zero', label: '余りが 0 かを調べる', detail: 'n % 2 == 0', tone: 'success' }, { id: 'one', label: '余りが 1 でないかを調べる', detail: 'n % 2 != 1', tone: 'warning' }],
      [{ id: 'zero1', label: '-3 % 2', detail: '-1', tone: 'value' }, { id: 'one1', label: '-3 % 2', detail: '-1', tone: 'value' }],
      [{ id: 'zero2', label: '-1 は 0 と同じか', detail: '同じではない → False' }, { id: 'one2', label: '-1 は 1 と違うか', detail: '違う → True', tone: 'warning' }],
      [{ id: 'zero3', label: '(-3).IsEven()', detail: 'False。-3 は奇数', tone: 'success' }, { id: 'one3', label: '(-3).IsEven()', detail: 'True。奇数なのに偶数になる', tone: 'warning' }],
    ],
    edges: [['zero', 'zero1'], ['one', 'one1'], ['zero1', 'zero2'], ['one1', 'one2'], ['zero2', 'zero3'], ['one2', 'one3']],
  },
  saveSequence: {
    summary: '同じ seq を 2 回 foreach すると、Numbers の本体も 2 回動きます。1 回目に取り出した値をリストに保存すれば、2 回目はリストを読むだけなので、本体は 1 回しか動きません。',
    rows: [
      [{ id: 'again', label: 'seq を 2 回取り出す', detail: 'seq = Numbers()' }, { id: 'save', label: 'リストに保存して使う', detail: 'seq = Numbers()', tone: 'success' }],
      [{ id: 'again1', label: '1 回目の foreach', detail: '[開始] → 1 → 2' }, { id: 'save1', label: 'foreach でリストに入れる', detail: '[開始] → 1 と 2 を保存', tone: 'accent' }],
      [{ id: 'again2', label: '2 回目の foreach', detail: 'また [開始] → 1 → 2', tone: 'warning' }, { id: 'save2', label: 'リストを foreach で読む', detail: '1 → 2。[開始] は出ない' }],
      [{ id: 'again3', label: '本体が動いた回数', detail: '2 回', tone: 'warning' }, { id: 'save3', label: '本体が動いた回数', detail: '1 回', tone: 'success' }],
    ],
    edges: [['again', 'again1'], ['save', 'save1'], ['again1', 'again2'], ['save1', 'save2'], ['again2', 'again3'], ['save2', 'save3']],
  },
  unreadStop: {
    summary: 'Unread は、3 つ目を読もうとすると例外を投げます。1 つずつ渡せば、melon を受け取って表示し、break した所で終わるので、3 つ目は読みません。先に全部集めると、渡す前に 3 つ目を読んでしまいます。',
    rows: [
      [{ id: 'lazy', label: '1 つずつ yield return', detail: '頼まれた分だけ読む', tone: 'success' }, { id: 'eager', label: '先にリストへ全部集める', detail: '最後まで読んでから渡す', tone: 'warning' }],
      [{ id: 'lazy1', label: '1 つ目の "" を読む', detail: '空なので飛ばす' }, { id: 'eager1', label: '1 つ目の "" を読む', detail: '空なので飛ばす' }],
      [{ id: 'lazy2', label: '2 つ目の "melon" を読む', detail: 'すぐに渡す', tone: 'accent' }, { id: 'eager2', label: '2 つ目の "melon" を読む', detail: 'リストに入れて、次へ進む' }],
      [{ id: 'lazy3', label: '受け取った側が表示', detail: '最初: [melon]', tone: 'success' }, { id: 'eager3', label: '3 つ目を読もうとする', detail: '例外が投げられる', tone: 'warning' }],
      [{ id: 'lazy4', label: '表示したあとで break', detail: '3 つ目は読まずに終わる', tone: 'success' }, { id: 'eager4', label: '表示', detail: '最初: は出ずに止まる', tone: 'warning' }],
    ],
    edges: [['lazy', 'lazy1'], ['eager', 'eager1'], ['lazy1', 'lazy2'], ['eager1', 'eager2'], ['lazy2', 'lazy3'], ['eager2', 'eager3'], ['lazy3', 'lazy4'], ['eager3', 'eager4']],
  },
  powersLimit: {
    summary: 'Powers の値は、2 の 30 乗までは正しく増えます。次の 2 倍は int で表せるいちばん大きな数を 1 だけ超えるので、マイナスの値に変わります。さらに 2 倍すると 0 になり、その先はずっと 0 です。',
    rows: [
      [{ id: 'limit', label: '2 の 30 乗', detail: '1073741824', tone: 'success' }],
      [{ id: 'limit1', label: '次に欲しい値', detail: '1073741824 × 2 = 2147483648', tone: 'value' }],
      [{ id: 'limit2', label: 'int で表せるいちばん大きな数', detail: '2147483647。1 だけ足りない', tone: 'accent' }],
      [{ id: 'limit3', label: '実際に value に入る値', detail: '-2147483648', tone: 'warning' }],
      [{ id: 'limit4', label: 'さらに 2 倍', detail: '0', tone: 'warning' }],
      [{ id: 'limit5', label: 'その先', detail: '何回 2 倍しても 0', tone: 'warning' }],
    ],
    edges: [['limit', 'limit1'], ['limit1', 'limit2'], ['limit2', 'limit3'], ['limit3', 'limit4'], ['limit4', 'limit5']],
  },
  earlyToList: {
    summary: 'everyone をそのまま持つか、先に ToList で保存するかを比べます。白のチームを足す前の表示は同じです。足したあとは、teams から取り出し直すほうにだけ、キとクが入ります。',
    rows: [
      [{ id: 'query', label: 'SelectMany のまま持つ', detail: '取り出す手順だけを持つ', tone: 'success' }, { id: 'saved', label: 'すぐに ToList()', detail: '6 人の名前を保存する', tone: 'warning' }],
      [{ id: 'query1', label: '1 回目の表示', detail: 'ア,イ,ウ,エ,オ,カ' }, { id: 'saved1', label: '1 回目の表示', detail: 'ア,イ,ウ,エ,オ,カ' }],
      [{ id: 'query2', label: 'teams に白を足す', detail: 'キ と ク が増える', tone: 'accent' }, { id: 'saved2', label: 'teams に白を足す', detail: '保存したリストは変わらない', tone: 'accent' }],
      [{ id: 'query3', label: '2 回目に取り出す', detail: '今の teams から作り直す' }, { id: 'saved3', label: '2 回目に取り出す', detail: '保存したリストを読む', tone: 'warning' }],
      [{ id: 'query4', label: '2 回目の表示', detail: 'ア,イ,ウ,エ,オ,カ,キ,ク', tone: 'success' }, { id: 'saved4', label: '2 回目の表示', detail: 'ア,イ,ウ,エ,オ,カ のまま', tone: 'warning' }],
    ],
    edges: [['query', 'query1'], ['saved', 'saved1'], ['query1', 'query2'], ['saved1', 'saved2'], ['query2', 'query3'], ['saved2', 'saved3'], ['query3', 'query4'], ['saved3', 'saved4']],
  },
  taxOverflow: {
    summary: '20 億円に 1 割の 2 億円を足します。先に long にしておけば 22 億円になります。int のまま足すと、int で表せるいちばん大きな数を超えて、マイナスの値に変わります。',
    rows: [
      [{ id: 'long', label: '先に long にする', detail: '(long)p + p / 10', tone: 'success' }, { id: 'int', label: 'int のまま足す', detail: 'p + p / 10', tone: 'warning' }],
      [{ id: 'long1', label: '足す 2 つの数', detail: '2000000000 と 200000000', tone: 'value' }, { id: 'int1', label: '足す 2 つの数', detail: '2000000000 と 200000000', tone: 'value' }],
      [{ id: 'long2', label: '表せるいちばん大きな数', detail: '9223372036854775807' }, { id: 'int2', label: '表せるいちばん大きな数', detail: '2147483647。22 億には足りない', tone: 'warning' }],
      [{ id: 'long3', label: '税込みの値段', detail: '2200000000', tone: 'success' }, { id: 'int3', label: '税込みの値段', detail: '-2094967296', tone: 'warning' }],
    ],
    edges: [['long', 'long1'], ['int', 'int1'], ['long1', 'long2'], ['int1', 'int2'], ['long2', 'long3'], ['int2', 'int3']],
  },
  brewNoAwait: {
    summary: 'boil() の Task を await すれば、合図が出るまで続きは動かず、カップを出すほうが先です。await を忘れると、沸いた合図を待たずに最後まで進むので、カップを出す前に、お湯が沸いたと表示されます。',
    rows: [
      [{ id: 'wait', label: 'await を付ける', detail: 'await boil();', tone: 'success' }, { id: 'skip', label: 'await を忘れる', detail: 'boil();', tone: 'warning' }],
      [{ id: 'wait1', label: 'boil が呼ばれる', detail: 'やかんを火にかけた' }, { id: 'skip1', label: 'boil が呼ばれる', detail: 'やかんを火にかけた' }],
      [{ id: 'wait2', label: '合図がまだ', detail: '呼び出した側へ一度戻る', tone: 'accent' }, { id: 'skip2', label: '合図を待たずに進む', detail: '緑茶: お湯が沸いた', tone: 'warning' }],
      [{ id: 'wait3', label: '呼び出した側の続き', detail: 'カップを出す' }, { id: 'skip3', label: '呼び出した側へ戻る', detail: 'カップを出す' }],
      [{ id: 'wait4', label: '合図のあとで再開', detail: '緑茶: お湯が沸いた', tone: 'success' }, { id: 'skip4', label: 'あとから合図が出る', detail: 'もう待っている所がない', tone: 'warning' }],
    ],
    edges: [['wait', 'wait1'], ['skip', 'skip1'], ['wait1', 'wait2'], ['skip1', 'skip2'], ['wait2', 'wait3'], ['skip2', 'skip3'], ['wait3', 'wait4'], ['skip3', 'skip4']],
  },
} satisfies Record<string, ConceptDiagram>;
