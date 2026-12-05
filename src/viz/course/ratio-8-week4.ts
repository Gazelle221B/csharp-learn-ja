import type { ConceptDiagram } from '../reference/concept-diagram';

export const libraryDiagrams = {
  sheetCount: {
    summary: '26 人分を数えると、割る前に double にした場合だけ 2 シートを超えた端数が残り、切り上げて 3 枚にできます。',
    rows: [
      [{ id: 'given', label: '参加者とシール', detail: '26 人・1 シート 12 枚' }],
      [
        { id: 'decimal', label: '先に double にする', detail: '(double)visitors', code: true },
        { id: 'integer', label: '整数のまま', detail: '26 / 12', code: true },
      ],
      [
        { id: 'fraction', label: '割った結果', detail: '2.166…' },
        { id: 'whole', label: '割った結果', detail: '2' },
      ],
      [
        { id: 'ceilFull', label: 'Math.Ceiling', detail: '3', code: true },
        { id: 'ceilLost', label: 'Math.Ceiling', detail: '2', code: true },
      ],
      [
        { id: 'full', label: '用意するシート', detail: '3 枚', tone: 'success' },
        { id: 'short', label: '用意するシート', detail: '2 枚で不足', tone: 'warning' },
      ],
    ],
    edges: [
      ['given', 'decimal'], ['given', 'integer'],
      ['decimal', 'fraction'], ['integer', 'whole'],
      ['fraction', 'ceilFull'], ['whole', 'ceilLost'],
      ['ceilFull', 'full'], ['ceilLost', 'short'],
    ],
  },
  sheetEdges: {
    summary: '26 人だけ余りが出て、24 人と 0 人は割り切れるので、切り上げても商が増えません。',
    rows: [
      [
        { id: 'a', label: '26 人' },
        { id: 'b', label: '24 人' },
        { id: 'c', label: '0 人' },
      ],
      [
        { id: 'ad', label: '12 で割る', detail: '2.166…' },
        { id: 'bd', label: '12 で割る', detail: '2' },
        { id: 'cd', label: '12 で割る', detail: '0' },
      ],
      [
        { id: 'ac', label: '端数あり', detail: '次の整数へ' },
        { id: 'bc', label: '端数なし', detail: 'そのまま' },
        { id: 'cc', label: '端数なし', detail: 'そのまま' },
      ],
      [
        { id: 'aa', label: '用意する', detail: '3 枚', tone: 'success' },
        { id: 'bb', label: '用意する', detail: '2 枚', tone: 'success' },
        { id: 'ccout', label: '用意する', detail: '0 枚', tone: 'success' },
      ],
    ],
    edges: [
      ['a', 'ad'], ['b', 'bd'], ['c', 'cd'],
      ['ad', 'ac'], ['bd', 'bc'], ['cd', 'cc'],
      ['ac', 'aa'], ['bc', 'bb'], ['cc', 'ccout'],
    ],
  },
  stampLimit: {
    summary: '各回の希望数が 0〜5 のどこにあるかを見れば、下限の 0、そのままの 3、上限の 5 に分かれる理由が分かります。',
    rows: [
      [{ id: 'range', label: '押せる数', detail: '下限 0・上限 5' }],
      [
        { id: 'low', label: '1 回目', detail: '-2' },
        { id: 'in', label: '2 回目', detail: '3' },
        { id: 'high', label: '3 回目', detail: '8' },
      ],
      [
        { id: 'lift', label: '0 より小さい', detail: '下限へ' },
        { id: 'keep', label: '範囲内', detail: 'そのまま' },
        { id: 'lower', label: '5 より大きい', detail: '上限へ' },
      ],
      [
        { id: 'outLow', label: '1 行目', detail: '-2 → 0', code: true, tone: 'success' },
        { id: 'outIn', label: '2 行目', detail: '3 → 3', code: true, tone: 'success' },
        { id: 'outHigh', label: '3 行目', detail: '8 → 5', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['range', 'low'], ['range', 'in'], ['range', 'high'],
      ['low', 'lift'], ['in', 'keep'], ['high', 'lower'],
      ['lift', 'outLow'], ['keep', 'outIn'], ['lower', 'outHigh'],
    ],
  },
  sticker: {
    summary: '番号の 7 にゼロを補い、重さの 12.5 に小数点以下のゼロを補って、元の数を保ったまま 1 行の表示を作ります。',
    rows: [
      [
        { id: 'number', label: '受付番号', detail: 'deskNumber: 7', code: true },
        { id: 'weight', label: '台紙の重さ', detail: 'grams: 12.5', code: true },
      ],
      [
        { id: 'd3', label: 'D3', detail: '整数を 3 桁以上' },
        { id: 'f2', label: 'F2', detail: '小数点以下 2 桁' },
      ],
      [
        { id: 'nFmt', label: '表示する文字', detail: '007', code: true },
        { id: 'wFmt', label: '表示する文字', detail: '12.50', code: true },
      ],
      [{ id: 'invariant', label: '共通の書式で 1 行に', detail: '小数点は .' }],
      [{ id: 'label', label: '画面', detail: '受付 007 / 台紙 12.50 g', code: true, tone: 'success' }],
    ],
    edges: [
      ['number', 'd3'], ['weight', 'f2'],
      ['d3', 'nFmt'], ['f2', 'wFmt'],
      ['nFmt', 'invariant'], ['wFmt', 'invariant'],
      ['invariant', 'label'],
    ],
  },
  replay: {
    summary: '二つのくじが同じ 42 から始まり、どちらも一回ずつ進めるため、各回で同じ絵柄になって「一致」が表示されます。',
    rows: [
      [
        { id: 'first', label: '1 つ目のくじ', detail: 'first: 42', code: true },
        { id: 'again', label: '2 つ目のくじ', detail: 'replay: 42', code: true },
      ],
      [
        { id: 'first1', label: '1 回目の番号', detail: '2 → 雲' },
        { id: 'again1', label: '1 回目の番号', detail: '2 → 雲' },
      ],
      [{ id: 'out1', label: '1 回目: 一致', tone: 'success' }],
      [
        { id: 'first2', label: '2 回目の番号', detail: '0 → 星' },
        { id: 'again2', label: '2 回目の番号', detail: '0 → 星' },
      ],
      [{ id: 'out2', label: '2 回目: 一致', tone: 'success' }],
      [
        { id: 'first3', label: '3 回目の番号', detail: '0 → 星' },
        { id: 'again3', label: '3 回目の番号', detail: '0 → 星' },
      ],
      [{ id: 'out3', label: '3 回目: 一致', tone: 'success' }],
    ],
    edges: [
      ['first', 'first1'], ['again', 'again1'],
      ['first1', 'out1'], ['again1', 'out1'],
      ['out1', 'first2'], ['out1', 'again2'],
      ['first2', 'out2'], ['again2', 'out2'],
      ['out2', 'first3'], ['out2', 'again3'],
      ['first3', 'out3'], ['again3', 'out3'],
    ],
  },
  stock: {
    summary: '一つの JSON のまとまりから paper と ribbon を項目名で選ぶと、それぞれ 18 と 7 が取り出されて一行に並びます。',
    rows: [
      [{ id: 'json', label: '届いた JSON', detail: '{"paper": 18, "ribbon": 7}', code: true }],
      [{ id: 'parse', label: 'JsonDocument.Parse', detail: '項目を読める形にする' }],
      [{ id: 'root', label: 'RootElement', detail: '外側の { } の中身' }],
      [
        { id: 'paper', label: '台紙の項目', detail: '"paper"', code: true },
        { id: 'ribbon', label: 'リボンの項目', detail: '"ribbon"', code: true },
      ],
      [
        { id: 'paperCount', label: '整数として読む', detail: '18', code: true },
        { id: 'ribbonCount', label: '整数として読む', detail: '7', code: true },
      ],
      [{ id: 'out', label: '画面', detail: '台紙 18 枚 / リボン 7 本', code: true, tone: 'success' }],
    ],
    edges: [
      ['json', 'parse'],
      ['parse', 'root'],
      ['root', 'paper'], ['root', 'ribbon'],
      ['paper', 'paperCount'], ['ribbon', 'ribbonCount'],
      ['paperCount', 'out'], ['ribbonCount', 'out'],
    ],
  },
  packageAdd: {
    summary: 'StickerLabels に Humanizer.Core を追加すると、その道具を使う案内では、1 枚の bookmark と 3 枚の bookmarks を順に表示できます。',
    rows: [
      [{ id: 'folder', label: '作業用フォルダー', detail: 'StickerLabels', code: true }],
      [{ id: 'package', label: '追加する道具', detail: 'Humanizer.Core 2.14.1', code: true }],
      [{ id: 'code', label: 'Program.cs', detail: 'Humanizer の道具を使う', code: true }],
      [
        { id: 'one', label: '1 枚の案内', detail: 'そのまま' },
        { id: 'three', label: '3 枚の案内', detail: '複数の形へ' },
      ],
      [
        { id: 'outone', label: '1 行目', detail: '1 bookmark', code: true, tone: 'success' },
        { id: 'outthree', label: '2 行目', detail: '3 bookmarks', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['folder', 'package'],
      ['package', 'code'],
      ['code', 'one'], ['code', 'three'],
      ['one', 'outone'], ['three', 'outthree'],
    ],
  },
  materialSets: {
    summary: '台紙と袋を一組に一つずつ使うため、袋を 7 枚使い切った時点で組を作れなくなり、台紙は 11 枚残ります。',
    rows: [
      [
        { id: 'paper', label: '台紙', detail: '18 枚' },
        { id: 'bags', label: '袋', detail: '7 枚' },
      ],
      [{ id: 'pair', label: '1 組に必要', detail: '台紙 1 枚 ＋ 袋 1 枚' }],
      [{ id: 'limit', label: '小さい方で決まる', detail: 'Math.Min(18, 7) = 7', code: true }],
      [{ id: 'sets', label: '7 組を作る', detail: '台紙 7 枚と袋 7 枚を使う' }],
      [
        { id: 'extra', label: '残りの台紙', detail: '11 枚' },
        { id: 'empty', label: '残りの袋', detail: '0 枚', tone: 'warning' },
      ],
    ],
    edges: [
      ['paper', 'pair'], ['bags', 'pair'],
      ['pair', 'limit'],
      ['limit', 'sets'],
      ['sets', 'extra'], ['sets', 'empty'],
    ],
  },
  whatToClamp: {
    summary: '同じ負の数でも、スタンプの希望なら 0 に調整し、負の入場者数を誤りとする受付では入力の扱いが分かれます。',
    rows: [
      [{ id: 'negative', label: '受け取った数', detail: '0 より小さい' }],
      [
        { id: 'stamp', label: 'スタンプの希望数', detail: '調整してよい' },
        { id: 'visitors', label: '入場者数', detail: '負は受け付けない' },
      ],
      [
        { id: 'clamp', label: 'Math.Clamp', detail: '下限に合わせる' },
        { id: 'condition', label: 'if', detail: 'おかしい入力だと判断' },
      ],
      [
        { id: 'adjusted', label: '受付で扱う数', detail: '0 個', tone: 'success' },
        { id: 'rejected', label: '受付で知らせる', detail: '入力に誤りがある', tone: 'warning' },
      ],
    ],
    edges: [
      ['negative', 'stamp'], ['negative', 'visitors'],
      ['stamp', 'clamp'], ['visitors', 'condition'],
      ['clamp', 'adjusted'], ['condition', 'rejected'],
    ],
  },
  formatWidths: {
    summary: 'D3 で 7 にゼロが補われても、107 の表示はそのままで、4 桁ある 1007 も桁を残したまま表示されます。',
    rows: [
      [
        { id: 'short', label: '番号 7' },
        { id: 'exact', label: '番号 107' },
        { id: 'long', label: '番号 1007' },
      ],
      [
        { id: 'len1', label: '3 桁に足りない', detail: '1 桁' },
        { id: 'len3', label: 'ちょうど 3 桁', detail: '3 桁' },
        { id: 'len4', label: '3 桁を超える', detail: '4 桁' },
      ],
      [
        { id: 'pad', label: 'D3', detail: '左に 0 を二つ' },
        { id: 'preserve3', label: 'D3', detail: 'そのまま' },
        { id: 'preserve4', label: 'D3', detail: 'そのまま' },
      ],
      [
        { id: 'out1', label: '表示', detail: '007', code: true, tone: 'success' },
        { id: 'out3', label: '表示', detail: '107', code: true, tone: 'success' },
        { id: 'out4', label: '表示', detail: '1007', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['short', 'len1'], ['exact', 'len3'], ['long', 'len4'],
      ['len1', 'pad'], ['len3', 'preserve3'], ['len4', 'preserve4'],
      ['pad', 'out1'], ['preserve3', 'out3'], ['preserve4', 'out4'],
    ],
  },
  stockChecks: {
    summary: 'JSON の形、paper の有無、値が数かの確認は別々なので、paper の値が引用符付きの「18」でも JSON 自体は読めます。',
    rows: [
      [{ id: 'source', label: '届いた文字' }],
      [
        { id: 'broken', label: 'JSON の形が壊れている' },
        { id: 'valid', label: 'JSON の形が合っている' },
      ],
      [
        { id: 'error', label: 'Parse が知らせる', detail: 'JsonException', code: true, tone: 'warning' },
        { id: 'look', label: 'paper があるか', detail: 'TryGetProperty', code: true },
      ],
      [
        { id: 'missing', label: 'paper がない', detail: '値を取り出せない', tone: 'warning' },
        { id: 'kind', label: 'paper がある', detail: 'ValueKind', code: true },
      ],
      [
        { id: 'text', label: '引用符あり', detail: '"18" は文字列', code: true, tone: 'warning' },
        { id: 'number', label: '引用符なし', detail: '18 は数', code: true, tone: 'success' },
      ],
    ],
    edges: [
      ['source', 'broken'], ['source', 'valid'],
      ['broken', 'error'], ['valid', 'look'],
      ['look', 'missing'], ['look', 'kind'],
      ['kind', 'text'], ['kind', 'number'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
