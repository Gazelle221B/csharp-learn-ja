export const bookmarks = {
  title: '2 組の関数と 2 つのしおり',
  summary: '縦に並ぶ Move と Read が同じ page を使います。A のしおりを 23 ページに移しても、B は 8 のままです。',
  rows: [
    [
      { id: 'a', label: '1 回目の組 A', detail: 'MakeBookmark(8)', code: true },
      { id: 'b', label: '2 回目の組 B', detail: 'MakeBookmark(8)', code: true },
    ],
    [
      { id: 'moveA', label: 'a.Move', detail: 'まだ動かさない' },
      { id: 'moveB', label: 'b.Move', detail: '使わない' },
    ],
    [
      { id: 'pageA', label: 'A の page', detail: '8', tone: 'reference' },
      { id: 'pageB', label: 'B の page', detail: '8', tone: 'reference' },
    ],
    [
      { id: 'readA', label: 'a.Read', detail: '呼ぶと 8' },
      { id: 'readB', label: 'b.Read', detail: '呼ぶと 8' },
    ],
  ],
  edges: [
    ['moveA', 'pageA'], ['moveB', 'pageB'],
    ['pageA', 'readA'], ['pageB', 'readB'],
  ],
  steps: [
    {
      note: '初めの位置はどちらも 8 です。左右の列に、それぞれの呼び出しで作った page があります。',
      active: ['a', 'b', 'pageA', 'pageB'],
    },
    {
      note: 'a.Move(23) が書き換えるのは左の page だけです。ここで左右の Read を呼ぶと何が返るでしょう？',
      active: ['moveA', 'pageA'],
      values: { moveA: '23 を書く', pageA: '8 → 23', readA: '呼ぶと？', readB: '呼ぶと？' },
    },
    {
      note: '左の Read は a.Move が書き換えた 23 を読みます。右の Read は別の page を読むので 8 です。',
      active: ['pageA', 'pageB', 'readA', 'readB'],
      values: { moveA: '移動済み', pageA: '23', readA: '23 を返す', readB: '8 を返す' },
    },
  ],
};

export const readTime = {
  title: 'A の位置をいつ読む？',
  summary: 'before は移動前に読んだ整数です。later は読む関数で、移動後に呼ぶと新しい位置を返します。',
  rows: [
    [{ id: 'start', label: 'A の現在位置', detail: 'page = 8', code: true }],
    [
      { id: 'call', label: '移動前に読む', detail: 'a.Read()', code: true },
      { id: 'keep', label: '関数を取っておく', detail: 'a.Read', code: true },
    ],
    [
      { id: 'before', label: 'int before', detail: '整数の 8', tone: 'value' },
      { id: 'later', label: 'Func<int> later', detail: '読む関数', tone: 'reference' },
    ],
    [
      { id: 'old', label: '控えを表示', detail: 'before', code: true },
      { id: 'new', label: '移動後に呼ぶ', detail: 'later()', code: true },
    ],
  ],
  edges: [
    ['start', 'call'], ['start', 'keep'],
    ['call', 'before'], ['keep', 'later'],
    ['before', 'old'], ['later', 'new'],
  ],
  steps: [
    {
      note: '左では () を付けて、今の位置を読みます。右では () を付けず、同じ関数を later に入れます。',
      active: ['call', 'before', 'keep', 'later'],
    },
    {
      note: 'しおりを移しても、before には 8 が残ります。later はまだ呼んでいません。',
      active: ['start', 'before', 'later'],
      values: { start: 'page = 23' },
    },
    {
      note: '表示の行では、左は控えをそのまま使います。右はここで初めて later() を呼んで 23 を読みます。',
      active: ['before', 'old', 'later', 'new'],
      values: { start: 'page = 23', old: 'before → 8', new: 'later() → 23' },
    },
  ],
};

export const prize = {
  title: '景品の式を 2 人の表で読む',
  summary: '12 から、コインと 2 の和を引きます。名前を読むときに表を使うので、A は 7、B は 4 になります。',
  rows: [
    [{ id: 'sub', label: 'Sub　引く', detail: '左 − 右', tone: 'accent' }],
    [
      { id: 'price', label: 'Num', detail: '12', tone: 'value' },
      { id: 'add', label: 'Add　足す', detail: '左 ＋ 右', tone: 'accent' },
    ],
    [
      { id: 'coins', label: 'Name', detail: 'コイン', tone: 'reference' },
      { id: 'bonus', label: 'Num', detail: '2', tone: 'value' },
    ],
    [
      { id: 'a', label: '表 a', detail: 'コイン → 3', tone: 'reference' },
      { id: 'b', label: '表 b', detail: 'コイン → 6', tone: 'reference' },
    ],
  ],
  edges: [['sub', 'price'], ['sub', 'add'], ['add', 'coins'], ['add', 'bonus']],
  steps: [
    {
      note: '一番上は引き算です。左は景品の値段、右は参加賞をもらったあとの枚数を求める枝です。',
      active: ['sub', 'price', 'add'],
    },
    {
      note: 'まず表 a で「コイン」を調べます。3 に 2 を足し、その 5 を値段の 12 から引きます。',
      active: ['a', 'coins', 'add', 'sub'],
      values: { coins: 'コイン → 3', add: '3 ＋ 2 = 5', sub: '12 − 5 = 7' },
    },
    {
      note: '同じ木に表 b を渡すと、コインの枝から上に向かって計算が変わります。12 と 2 はそのままです。',
      active: ['b', 'coins', 'add', 'sub'],
      values: { coins: 'コイン → 6', add: '6 ＋ 2 = 8', sub: '12 − 8 = 4' },
    },
  ],
};

export const prizeStack = {
  title: '式のどこを命令にしたか',
  summary: '12、コイン、2 の順に積み、足してから引きます。足し算が終わるまで、12 はスタックの底に残ります。',
  rows: [
    [{ id: 'branch', label: '木の中の場所', detail: '引き算の左' }],
    [{ id: 'ops', label: 'ここまでの命令', detail: '積む 12', tone: 'accent' }],
    [{ id: 'bytes', label: '命令の番号と、積む数', detail: '0 12', code: true }],
    [
      { id: 'stackA', label: 'A のスタック', detail: '[12]', tone: 'stack', code: true },
      { id: 'stackB', label: 'B のスタック', detail: '[12]', tone: 'stack', code: true },
    ],
  ],
  edges: [['branch', 'ops'], ['ops', 'bytes'], ['bytes', 'stackA'], ['bytes', 'stackB']],
  steps: [
    {
      note: '引き算の左を先に読みます。0 が「積む」の命令、続く 12 が積む数です。',
      active: ['branch', 'ops', 'bytes'],
    },
    {
      note: '右の足し算に移ります。左の「コイン」を読む命令は共通の 1 です。積む数は人によって変わります。',
      active: ['bytes', 'stackA', 'stackB'],
      values: {
        branch: '足し算の左', ops: '積む 12 → コイン', bytes: '0 12 ｜ 1',
        stackA: '[12, 3]', stackB: '[12, 6]',
      },
    },
    {
      note: '足し算の右は参加賞の 2 です。0 に続くので、この 2 は積む数です。',
      active: ['ops', 'bytes', 'stackA', 'stackB'],
      values: {
        branch: '足し算の右', ops: '積む 12 → コイン → 積む 2', bytes: '0 12 ｜ 1 ｜ 0 2',
        stackA: '[12, 3, 2]', stackB: '[12, 6, 2]',
      },
    },
    {
      note: '次の 2 は「足す」の命令です。上の 2 個を足して戻すと、12 の上に答えが載ります。',
      active: ['ops', 'bytes', 'stackA', 'stackB'],
      values: {
        branch: '足し算の両側がそろう', ops: '積む 12 → コイン → 積む 2 → 足す',
        bytes: '0 12 ｜ 1 ｜ 0 2 ｜ 2', stackA: '[12, 5]', stackB: '[12, 8]',
      },
    },
    {
      note: '先に取り出すのは右の数です。下で待っていた 12 から引くと、A は 12 − 5、B は 12 − 8 です。',
      active: ['branch', 'ops', 'bytes', 'stackA', 'stackB'],
      values: {
        branch: '引き算の両側がそろう', ops: '積む 12 → コイン → 積む 2 → 足す → 引く',
        bytes: '0 12 ｜ 1 ｜ 0 2 ｜ 2 ｜ 3', stackA: '[7]', stackB: '[4]',
      },
    },
  ],
};
