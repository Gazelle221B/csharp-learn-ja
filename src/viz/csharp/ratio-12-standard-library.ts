import type { ConceptDiagram } from '../reference/concept-diagram';

export const sharedValueDiagrams = {
  lastOne: {
    summary: '残りを調べてから減らすまでを、同じ鍵の中で終えます。後から来た係員は、減った後の残りを読みます。',
    rows: [
      [{ id: 'stock', label: '残りの数', detail: '1 個', tone: 'value' }],
      [{ id: 'a', label: '係員A', detail: '鍵を取る' }, { id: 'b', label: '係員B', detail: '鍵を待つ' }],
      [{ id: 'a1', label: 'A が残りを読む', detail: '1 個ある' }, { id: 'b1', label: '係員B', detail: 'まだ読まない' }],
      [{ id: 'a2', label: 'A が残りを減らす', detail: '0 個にして鍵を返す' }, { id: 'b2', label: '係員B', detail: '鍵を受け取る' }],
      [{ id: 'after', label: '残りの数', detail: '0 個', tone: 'value' }],
      [{ id: 'a3', label: 'A の注文', detail: '受け付けた', tone: 'success' }, { id: 'b3', label: 'B が残りを読む', detail: '0 個なので断る', tone: 'success' }],
    ],
    edges: [['stock', 'a'], ['stock', 'b'], ['a', 'a1'], ['b', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'after'], ['after', 'a3'], ['after', 'b3']],
  },
  dictionaryGap: {
    summary: '読む操作と書く操作が別々だと、その間に割り込まれます。2 冊増えたのに 1 冊分を失う一例です。',
    rows: [
      [{ id: 'start', label: '辞書の中', detail: '本 → 10', tone: 'value' }],
      [{ id: 'a1', label: '係員A が読む', detail: '10' }, { id: 'b1', label: '係員B が読む', detail: '10' }],
      [{ id: 'a2', label: '手元で 1 を足す', detail: '11' }, { id: 'b2', label: '手元で 1 を足す', detail: '11' }],
      [{ id: 'a3', label: 'A が書く', detail: '本 → 11' }, { id: 'b3', label: 'B が後から書く', detail: '本 → 11' }],
      [{ id: 'lost', label: '辞書の中', detail: '本 → 11（12 になるはずだった）', tone: 'danger' }],
      [{ id: 'fix', label: '読んで足して書くまでを任せる', detail: 'AddOrUpdate', code: true, tone: 'success' }],
    ],
    edges: [['start', 'a1'], ['start', 'b1'], ['a1', 'a2'], ['b1', 'b2'], ['a2', 'a3'], ['b2', 'b3'], ['a3', 'lost'], ['b3', 'lost']],
  },
  lockScope: {
    summary: '時間のかかる待ちは、鍵を取る前に済ませます。鍵を持つのは、共有する値を直す短い間です。',
    rows: [
      [{ id: 'wait', label: '1. 鍵の外で待つ', detail: '通信の返事を受け取る' }],
      [{ id: 'calc', label: '2. 鍵の外で計算する', detail: '足す数を決める' }],
      [{ id: 'take', label: '3. 鍵を取る', detail: 'lock (gate)', code: true, tone: 'reference' }],
      [{ id: 'write', label: '4. 共有する値を直す', detail: '読む、足す、書く', tone: 'value' }],
      [{ id: 'back', label: '5. 鍵を返す', detail: '次の係員が取れる', tone: 'reference' }],
      [{ id: 'show', label: '6. 鍵の外で続ける', detail: '残りの仕事を進める' }],
    ],
    edges: [['wait', 'calc'], ['calc', 'take'], ['take', 'write'], ['write', 'back'], ['back', 'show']],
  },
  chooseGuard: {
    summary: 'まず、値を共有せずに済むかを考えます。共有するなら、守りたい範囲に合わせて道具を選びます。',
    rows: [
      [{ id: 'share', label: '同じ値を書き換える必要がある？' }],
      [{ id: 'no', label: 'いいえ', detail: '仕事ごとに結果を返す' }, { id: 'yes', label: 'はい', detail: '守る範囲を考える' }],
      [{ id: 'gather', label: '最後に結果を集める', tone: 'success' }, { id: 'range', label: '何を守る？' }],
      [{ id: 'one', label: '数を 1 つ', detail: '完了の件数' }, { id: 'names', label: '名前ごと', detail: '商品別の件数' }, { id: 'many', label: 'まとめて', detail: '調べて減らす' }],
      [{ id: 'i', label: '数を足す', detail: 'Interlocked', tone: 'value' }, { id: 'd', label: '辞書に任せる', detail: 'Concurrent\nDictionary', tone: 'value' }, { id: 'l', label: '鍵で囲む', detail: 'lock', tone: 'value' }],
    ],
    edges: [['share', 'no'], ['share', 'yes'], ['no', 'gather'], ['yes', 'range'], ['range', 'one'], ['range', 'names'], ['range', 'many'], ['one', 'i'], ['names', 'd'], ['many', 'l']],
  },
} satisfies Record<string, ConceptDiagram>;

export const immutableTextTimeDiagrams = {
  sharedList: {
    summary: '表の置き場所は 1 つです。借りた側が毛布を足すと、貸した側から見ても 3 件になります。',
    rows: [
      [{ id: 'owner', label: '貸した側', detail: '元の表を見る', tone: 'reference' }, { id: 'borrower', label: '借りた側', detail: '同じ表を見る', tone: 'reference' }],
      [{ id: 'list', label: '1 つの表', detail: '星図\nライト' }],
      [{ id: 'add', label: '借りた側が Add', detail: '毛布を書き足す' }],
      [{ id: 'after', label: '同じ 1 つの表', detail: '星図\nライト\n毛布', tone: 'danger' }],
      [{ id: 'seen1', label: '貸した側が読む', detail: '3 件ある', tone: 'danger' }, { id: 'seen2', label: '借りた側が読む', detail: '3 件ある' }],
    ],
    edges: [['owner', 'list'], ['borrower', 'list'], ['list', 'add'], ['add', 'after'], ['after', 'seen1'], ['after', 'seen2']],
  },
  readOnlyWindow: {
    summary: '読むだけの窓から見える中身は、元の表と一緒に変わります。変更できない表の並びは変わりません。',
    rows: [
      [{ id: 'window', label: '読むだけの窓', detail: 'IReadOnlyList', code: true, tone: 'reference' }, { id: 'fixed', label: '変更できない表', detail: 'ImmutableList', code: true, tone: 'value' }],
      [{ id: 'w0', label: '見える中身', detail: '星図\nライト' }, { id: 'f0', label: '見える中身', detail: '星図\nライト' }],
      [{ id: 'w2', label: '元の List に足す', detail: '毛布' }, { id: 'f2', label: '表に足す', detail: '新しい表ができる' }],
      [{ id: 'w3', label: '窓から見ると', detail: '星図\nライト\n毛布', tone: 'danger' }, { id: 'f3', label: '前の表を見ると', detail: '星図\nライト', tone: 'success' }],
    ],
    edges: [['window', 'w0'], ['fixed', 'f0'], ['w0', 'w2'], ['f0', 'f2'], ['w2', 'w3'], ['f2', 'f3']],
  },
  printedCopy: {
    summary: '配布版は、作った時点の並びを写したものです。後で下書きに土星を足しても、2 件のままです。',
    rows: [
      [{ id: 'draft', label: '下書き', detail: '月\n木星', tone: 'reference' }],
      [{ id: 'to', label: '今の並びを写す', detail: 'ToImmutableArray()', code: true }],
      [{ id: 'same', label: '下書き', detail: '月\n木星', tone: 'reference' }, { id: 'copy', label: '配布版', detail: '月\n木星', tone: 'value' }],
      [{ id: 'edit', label: '下書きに足す', detail: '土星' }, { id: 'keep', label: '配布版', detail: '何もしない' }],
      [{ id: 'three', label: '下書き', detail: '月\n木星\n土星', tone: 'reference' }, { id: 'two', label: '配布版', detail: '月\n木星', tone: 'success' }],
    ],
    edges: [['draft', 'to'], ['to', 'same'], ['to', 'copy'], ['same', 'edit'], ['copy', 'keep'], ['edit', 'three'], ['keep', 'two']],
  },
  arrayOrList: {
    summary: '読むことが多いなら ImmutableArray、要素が多くて新しい版を何度も作るなら ImmutableList が候補です。',
    rows: [
      [{ id: 'ask', label: '作った後の主な仕事は？' }],
      [{ id: 'read', label: '順に読む', detail: '足すのはまれ' }, { id: 'update', label: '足す・外す', detail: '要素も多い' }],
      [{ id: 'ex1', label: '例', detail: '配る持ち物表' }, { id: 'ex2', label: '例', detail: '変わり続ける大きな名簿' }],
      [{ id: 'all', label: '足すとき', detail: '全部の要素を写す' }, { id: 'share', label: '足すとき', detail: '前の版と多くを共用' }],
      [{ id: 'fast', label: '番号で 1 件読む', detail: '手間は少ない' }, { id: 'slow', label: '番号で 1 件読む', detail: '配列より手間が多い' }],
      [{ id: 'array', label: '候補', detail: 'ImmutableArray', code: true, tone: 'value' }, { id: 'list', label: '候補', detail: 'ImmutableList', code: true, tone: 'reference' }],
    ],
    edges: [['ask', 'read'], ['ask', 'update'], ['read', 'ex1'], ['update', 'ex2'], ['ex1', 'all'], ['ex2', 'share'], ['all', 'fast'], ['share', 'slow'], ['fast', 'array'], ['slow', 'list']],
  },
  shallow: {
    summary: '守られるのは札の並びです。札が書き換えられるクラスなら、並びを変えずに札の文字が変わります。',
    rows: [
      [{ id: 'list', label: '変更できない名簿', detail: '札 1: アキ\n札 2: ソラ', tone: 'value' }],
      [{ id: 'order', label: '名簿に札 3 を足す' }, { id: 'card', label: '札 1 の文字を直す' }],
      [{ id: 'new', label: '新しい名簿ができる' }, { id: 'edit', label: '同じ札が書き換わる' }],
      [{ id: 'same', label: '元の名簿', detail: '札 1: アキ\n札 2: ソラ', tone: 'success' }, { id: 'changed', label: '元の名簿', detail: '札 1: レン\n札 2: ソラ', tone: 'danger' }],
    ],
    edges: [['list', 'order'], ['list', 'card'], ['order', 'new'], ['card', 'edit'], ['new', 'same'], ['edit', 'changed']],
  },
  seatVersions: {
    summary: 'SetItem は望遠鏡A を 3 人にした新しい版を返します。1 つ目の版は 4 人のままです。',
    rows: [
      [{ id: 'first', label: '1 つ目の版', detail: '望遠鏡A: 4 人\n望遠鏡B: 6 人', tone: 'value' }],
      [{ id: 'set', label: '望遠鏡A を 3 人にする', detail: 'SetItem', code: true }],
      [{ id: 'old', label: '1 つ目の版', detail: '望遠鏡A: 4 人\n望遠鏡B: 6 人', tone: 'value' }, { id: 'second', label: '2 つ目の版', detail: '望遠鏡A: 3 人\n望遠鏡B: 6 人', tone: 'success' }],
      [{ id: 'u1', label: '昨日の表として読む' }, { id: 'u2', label: '今日の表として読む' }],
    ],
    edges: [['first', 'set'], ['set', 'old'], ['set', 'second'], ['old', 'u1'], ['second', 'u2']],
  },
  frozenLife: {
    summary: '凍結した辞書は、一度だけ手間をかけて作り、その後は何度も探して使います。',
    rows: [
      [{ id: 'draft', label: '下書きの辞書', detail: 'M31: アンドロメダ銀河\nM42: オリオン大星雲', tone: 'reference' }],
      [{ id: 'make', label: '一度だけ作る', detail: '探しやすい形に整える' }],
      [{ id: 'catalog', label: '早見表', detail: 'M31: アンドロメダ銀河\nM42: オリオン大星雲', tone: 'value' }],
      [{ id: 'q1', label: '探す', detail: 'M42' }, { id: 'q2', label: '探す', detail: 'M200' }],
      [{ id: 'a1', label: '見つかる', detail: 'オリオン大星雲', tone: 'success' }, { id: 'a2', label: '見つからない', detail: '表にない' }],
    ],
    edges: [['draft', 'make'], ['make', 'catalog'], ['catalog', 'q1'], ['catalog', 'q2'], ['q1', 'a1'], ['q2', 'a2']],
  },
  choose: {
    summary: 'その場で直すなら普通の List や Dictionary、版を残すなら Immutable、探すだけなら Frozen を考えます。',
    rows: [
      [{ id: 'ask', label: '作った後、どう使う？' }],
      [{ id: 'edit', label: '直す', detail: 'その場で' }, { id: 'version', label: '版を残す', detail: '前も読む' }, { id: 'lookup', label: '探すだけ', detail: '何度も' }],
      [{ id: 'normal', label: '例', detail: '受付中の名簿' }, { id: 'immutable', label: '例', detail: '日ごとの席の数' }, { id: 'frozen', label: '例', detail: '天体の早見表' }],
      [{ id: 'h1', label: '足すと', detail: '同じ物が変わる' }, { id: 'h2', label: '足すと', detail: '新しい版が返る' }, { id: 'h3', label: '足すには', detail: '作り直す' }],
      [{ id: 'n', label: '普通の型', detail: 'List など' }, { id: 'i', label: 'Immutable', detail: 'で始まる型', tone: 'value' }, { id: 'f', label: 'Frozen', detail: 'で始まる型', tone: 'success' }],
    ],
    edges: [['ask', 'edit'], ['ask', 'version'], ['ask', 'lookup'], ['edit', 'normal'], ['version', 'immutable'], ['lookup', 'frozen'], ['normal', 'h1'], ['immutable', 'h2'], ['frozen', 'h3'], ['h1', 'n'], ['h2', 'i'], ['h3', 'f']],
  },
  stringCopies: {
    summary: '+= のたびに、前の文字まで写した新しい文字列ができます。回数が増えるほど、写す量も増えます。',
    rows: [
      [{ id: 'one', label: '1 つ目の文字列', detail: 'ベガ' }],
      [{ id: 'c1', label: '前の文字を写す', detail: 'ベガ', tone: 'danger' }, { id: 'a1', label: '続きを書く', detail: 'アルタイル' }],
      [{ id: 'two', label: '2 つ目の文字列', detail: 'ベガ アルタイル' }],
      [{ id: 'c2', label: '前の文字を写す', detail: 'ベガ アルタイル', tone: 'danger' }, { id: 'a2', label: '続きを書く', detail: 'デネブ' }],
      [{ id: 'three', label: '3 つ目の文字列', detail: 'ベガ アルタイル デネブ' }],
    ],
    edges: [['one', 'c1'], ['one', 'a1'], ['c1', 'two'], ['a1', 'two'], ['two', 'c2'], ['two', 'a2'], ['c2', 'three'], ['a2', 'three']],
  },
  builderFlow: {
    summary: '左の操作を上から順に行うと、右の下書き帳が伸びます。合計まで書いたら、ToString で文字列にします。',
    rows: [
      [{ id: 'o1', label: '1. 下書き帳を作る' }, { id: 's1', label: '下書き帳', detail: '何もない', tone: 'reference' }],
      [{ id: 'o2', label: '2. Append', detail: '「・」を続けて書く' }, { id: 's2', label: '下書き帳', detail: '・', tone: 'reference' }],
      [{ id: 'o3', label: '3. AppendLine', detail: '「ベガ」を書いて改行' }, { id: 's3', label: '下書き帳', detail: '・ベガ', tone: 'reference' }],
      [{ id: 'o4', label: '4. 残りの星も 2 と 3', detail: 'アルタイル、デネブ' }, { id: 's4', label: '下書き帳', detail: '・ベガ\n・アルタイル\n・デネブ', tone: 'reference' }],
      [{ id: 'o5', label: '5. Append', detail: '「合計 3 個」を書く' }, { id: 's5', label: '下書き帳', detail: '・ベガ\n・アルタイル\n・デネブ\n合計 3 個', tone: 'reference' }],
      [{ id: 'text', label: '6. 1 つの文字列にする', detail: 'ToString()', code: true, tone: 'success' }],
    ],
    edges: [['o1', 'o2'], ['s1', 's2'], ['o2', 'o3'], ['s2', 's3'], ['o3', 'o4'], ['s3', 's4'], ['o4', 'o5'], ['s4', 's5'], ['s5', 'text']],
  },
  compareRules: {
    summary: 'Orion-7 と ORION-7 を 1 文字ずつ比べます。決まりによって、r と R の扱いが変わります。',
    rows: [
      [{ id: 'saved', label: '控え', detail: 'Orion-7', code: true, tone: 'reference' }, { id: 'typed', label: '入力', detail: 'ORION-7', code: true, tone: 'reference' }],
      [{ id: 'ord', label: 'Ordinal', detail: '文字の番号で比べる' }, { id: 'ign', label: 'OrdinalIgnoreCase', detail: '大文字小文字を無視' }],
      [{ id: 'o1', label: 'O と O', detail: '同じ' }, { id: 'i1', label: 'O と O', detail: '同じ' }],
      [{ id: 'o2', label: 'r と R', detail: '違う番号', tone: 'danger' }, { id: 'i2', label: 'r と R', detail: '同じとみなす' }],
      [{ id: 'no', label: 'False', detail: '違う合言葉', tone: 'danger' }, { id: 'yes', label: 'True', detail: '同じ合言葉', tone: 'success' }],
    ],
    edges: [['ord', 'o1'], ['ign', 'i1'], ['o1', 'o2'], ['i1', 'i2'], ['o2', 'no'], ['i2', 'yes']],
  },
  whichRule: {
    summary: '目印として比べるなら Ordinal の仲間、人に見せる順に並べるなら、その人のカルチャを使います。',
    rows: [
      [{ id: 'ask', label: '何のために比べる？' }],
      [{ id: 'symbol', label: '目印として同じか' }, { id: 'people', label: '人に見せる順番' }],
      [{ id: 'ex1', label: '例', detail: '合言葉\nファイル名の .jpg' }, { id: 'ex2', label: '例', detail: '参加者の名簿の\n並べ替え' }],
      [{ id: 'fixed', label: 'ほしい結果', detail: 'どの設定でも同じ' }, { id: 'local', label: 'ほしい結果', detail: '読む人の地域に合う' }],
      [{ id: 'o', label: 'Ordinal の仲間', tone: 'success' }, { id: 'c', label: 'CurrentCulture', tone: 'reference' }],
    ],
    edges: [['ask', 'symbol'], ['ask', 'people'], ['symbol', 'ex1'], ['people', 'ex2'], ['ex1', 'fixed'], ['ex2', 'local'], ['fixed', 'o'], ['local', 'c']],
  },
  omittedRule: {
    summary: '比べ方を省くと、Contains と StartsWith で決まりが違います。どちらにも書いておきます。',
    rows: [
      [{ id: 'contains', label: 'Contains("i")', detail: '比べ方を省く' }, { id: 'starts', label: 'StartsWith("i")', detail: '比べ方を省く' }],
      [{ id: 'number', label: '文字の番号で比べる' }, { id: 'culture', label: 'PC のカルチャで比べる' }],
      [{ id: 'one', label: '番号は', detail: 'どの PC でも同じ' }, { id: 'many', label: 'カルチャは', detail: '日本語、トルコ語など' }],
      [{ id: 'always', label: '決まりは 1 つ', tone: 'success' }, { id: 'depends', label: '決まりが変わる', tone: 'danger' }],
    ],
    edges: [['contains', 'number'], ['starts', 'culture'], ['number', 'one'], ['culture', 'many'], ['one', 'always'], ['many', 'depends']],
  },
  passwordSet: {
    summary: '集合を作るときに渡した比べ方が、探すときにも使われます。',
    rows: [
      [{ id: 'words', label: '合言葉', detail: 'Orion-7\nLyra-2' }, { id: 'rule', label: '比べ方', detail: '大文字小文字を\n無視する' }],
      [{ id: 'set', label: '凍結した集合', detail: 'FrozenSet', code: true, tone: 'value' }],
      [{ id: 'q1', label: '探す', detail: 'lyra-2', code: true }, { id: 'q2', label: '探す', detail: 'lyra2', code: true }],
      [{ id: 'r1', label: 'Lyra-2 との違い', detail: '大文字と小文字' }, { id: 'r2', label: 'Lyra-2 との違い', detail: '「-」もない' }],
      [{ id: 'hit', label: 'True', detail: '見つかる', tone: 'success' }, { id: 'miss', label: 'False', detail: '見つからない', tone: 'danger' }],
    ],
    edges: [['words', 'set'], ['rule', 'set'], ['set', 'q1'], ['set', 'q2'], ['q1', 'r1'], ['q2', 'r2'], ['r1', 'hit'], ['r2', 'miss']],
  },
  dateParts: {
    summary: '日付だけ、時刻だけ、その両方、長さ。知りたいものに合わせて型を選びます。',
    rows: [
      [{ id: 'day', label: '何日に開く？', detail: '1 月 31 日' }, { id: 'time', label: '毎晩、何時から？', detail: '22:30' }],
      [{ id: 'dateonly', label: '日付だけ', detail: 'DateOnly', code: true, tone: 'value' }, { id: 'timeonly', label: '時刻だけ', detail: 'TimeOnly', code: true, tone: 'value' }],
      [{ id: 'bothq', label: '何日の何時？', detail: '1 月 31 日 22:30' }, { id: 'long', label: 'どれだけ続く？', detail: '150 分間' }],
      [{ id: 'both', label: '日付と時刻の組', detail: 'DateTime', code: true, tone: 'reference' }, { id: 'len', label: '長さ', detail: 'TimeSpan', code: true, tone: 'success' }],
    ],
    edges: [['day', 'dateonly'], ['time', 'timeonly'], ['bothq', 'both'], ['long', 'len']],
  },
  midnight: {
    summary: '22:30 から 150 分進むと、0 時を越えます。TimeOnly に残るのは時刻だけです。',
    rows: [
      [{ id: 'start', label: '始まり', detail: '22:30', tone: 'reference' }],
      [{ id: 'a', label: '90 分進む' }],
      [{ id: 'mid', label: '0:00', detail: 'ここで次の日になる', tone: 'danger' }],
      [{ id: 'b', label: '残りの 60 分を進む' }],
      [{ id: 'end', label: '終わり', detail: '次の日の 01:00' }],
      [{ id: 'only', label: 'TimeOnly に残る', detail: '01:00', tone: 'value' }, { id: 'lost', label: '残らない', detail: '次の日であること' }],
    ],
    edges: [['start', 'a'], ['a', 'mid'], ['mid', 'b'], ['b', 'end'], ['end', 'only'], ['end', 'lost']],
  },
  minutes: {
    summary: 'Minutes は時間に分けた残りの 30、TotalMinutes は全体の 150 です。',
    rows: [
      [{ id: 'span', label: '長さ', detail: '150 分', tone: 'value' }],
      [{ id: 'h1', label: '60 分' }, { id: 'h2', label: '60 分' }, { id: 'rest', label: '30 分' }],
      [{ id: 'one', label: '1 時間' }, { id: 'two', label: '1 時間' }, { id: 'left', label: '残り' }],
      [{ id: 'hours', label: 'Hours', detail: '2' }, { id: 'min', label: 'Minutes', detail: '30', tone: 'danger' }],
      [{ id: 'total', label: 'TotalMinutes', detail: '分けずに全部で 150', tone: 'success' }],
    ],
    edges: [['span', 'h1'], ['span', 'h2'], ['span', 'rest'], ['h1', 'one'], ['h2', 'two'], ['rest', 'left'], ['one', 'hours'], ['two', 'hours'], ['left', 'min']],
  },
  clockOnly: {
    summary: 'この DateTime には、どの場所の時計かが入っていません。21 時と 2 時という数字だけを比べます。',
    rows: [
      [{ id: 'moment', label: '本当は同じ瞬間' }],
      [{ id: 'tokyo', label: '東京の時計', detail: '21:00', tone: 'reference' }, { id: 'hawaii', label: 'ハワイの時計', detail: '02:00', tone: 'reference' }],
      [{ id: 'dt', label: '場所を書かずに記録', detail: 'DateTime', code: true }],
      [{ id: 'eq', label: '21 と 2 を比べる' }, { id: 'sub', label: '21 − 2 を計算する' }],
      [{ id: 'no', label: '等しくない', detail: 'False', tone: 'danger' }, { id: 'wrong', label: '差がある', detail: '19 時間', tone: 'danger' }],
    ],
    edges: [['moment', 'tokyo'], ['moment', 'hawaii'], ['tokyo', 'dt'], ['hawaii', 'dt'], ['dt', 'eq'], ['dt', 'sub'], ['eq', 'no'], ['sub', 'wrong']],
  },
  offsetOrZone: {
    summary: 'パリの時計のずれは、冬と夏で変わります。+01:00 という数字だけでは、夏のずれまでは分かりません。',
    rows: [
      [{ id: 'paris', label: 'パリという場所', detail: '季節の決まりがある', tone: 'reference' }],
      [{ id: 'winter', label: '冬', detail: 'UTC より 1 時間進む' }, { id: 'summer', label: '夏', detail: 'UTC より 2 時間進む' }],
      [{ id: 'w', label: '冬のずれ', detail: '+01:00' }, { id: 's', label: '夏のずれ', detail: '+02:00' }],
      [{ id: 'number', label: '数字だけを残すと', detail: 'どの季節の決まりかは分からない', tone: 'danger' }],
      [{ id: 'offset', label: 'ある時点のずれを持つ', detail: 'DateTimeOffset', code: true, tone: 'value' }],
      [{ id: 'zone', label: '場所の決まりを持つ', detail: 'TimeZoneInfo', code: true, tone: 'success' }],
    ],
    edges: [['paris', 'winter'], ['paris', 'summer'], ['winter', 'w'], ['summer', 's'], ['w', 'number'], ['s', 'number']],
  },
  guestVersions: {
    summary: 'レンはまだいないので、新しい版に足します。ソラはもういるので、受け取った版をそのまま返します。',
    rows: [
      [{ id: 'first', label: '1 つ目の版', detail: 'アキ、ソラ' }],
      [{ id: 'ren', label: 'レンはいる？', detail: 'いない → 足す' }],
      [{ id: 'second', label: '2 つ目の版', detail: 'アキ、ソラ、レン', tone: 'value' }],
      [{ id: 'sora', label: 'ソラはいる？', detail: 'いる → 足さない' }],
      [{ id: 'third', label: '3 つ目の版', detail: 'アキ、ソラ、レン', tone: 'success' }],
    ],
    edges: [['first', 'ren'], ['ren', 'second'], ['second', 'sora'], ['sora', 'third']],
  },
  collectNotes: {
    summary: 'Vega で集めるときの流れです。大文字と小文字が違っても選び、Deneb の行は選びません。',
    rows: [
      [{ id: 'take', label: 'メモを 1 行取り出す' }],
      [{ id: 'rule', label: 'Vega で始まる？', detail: '大文字小文字は無視' }],
      [{ id: 'a', label: 'はい', detail: 'VEGA 明るい' }, { id: 'b', label: 'いいえ', detail: 'Deneb 白い' }],
      [{ id: 'write', label: '「- 」を付けて書く', tone: 'success' }, { id: 'skip', label: '書かずに次へ' }],
      [{ id: 'end', label: '全部見たら「おわり」' }],
    ],
    edges: [['take', 'rule'], ['rule', 'a'], ['rule', 'b'], ['a', 'write'], ['b', 'skip'], ['write', 'end'], ['skip', 'end']],
  },
  announceClock: {
    summary: '開始時刻を相手の時計で読む仕事と、残り時間を引き算で求める仕事に分けます。',
    rows: [
      [{ id: 'start', label: '東京の開始時刻', detail: '東京のずれ\n+09:00', tone: 'reference' }, { id: 'now', label: '相手の今の時刻', detail: 'パリの\n8 月 12 日のずれ\n+02:00', tone: 'reference' }],
      [{ id: 'read', label: '開始を +02:00 で読む', detail: '瞬間は変わらない' }, { id: 'sub', label: '開始 − 今', detail: '長さになる' }],
      [{ id: 'clock', label: '相手の時計の時刻', detail: '13:00' }, { id: 'total', label: '全体で何分か', detail: '150 分' }],
      [{ id: 'msg', label: '2 つをつないで知らせる', tone: 'success' }],
    ],
    edges: [['start', 'read'], ['now', 'read'], ['now', 'sub'], ['start', 'sub'], ['read', 'clock'], ['sub', 'total'], ['clock', 'msg'], ['total', 'msg']],
  },
} satisfies Record<string, ConceptDiagram>;

export const httpJsonDiagrams = {
  letter: {
    summary: 'プログラムが URL へ問い合わせを送ると、相手のコンピューターが番号と本文の入った返事を返します。',
    rows: [
      [{ id: 'app', label: 'あなたのプログラム', detail: '今夜の空を知りたい', tone: 'value' }],
      [{ id: 'request', label: '問い合わせを送る', detail: '宛先は URL' }],
      [{ id: 'server', label: '相手のコンピューター', detail: '空を見張っている', tone: 'reference' }],
      [{ id: 'number', label: '番号', detail: '200' }, { id: 'body', label: '本文', detail: '今夜は晴れ' }],
      [{ id: 'back', label: 'あなたのプログラム', detail: '返事を受け取る', tone: 'value' }],
    ],
    edges: [['app', 'request'], ['request', 'server'], ['server', 'number'], ['server', 'body'], ['number', 'back'], ['body', 'back']],
  },
  whereToRead: {
    summary: 'ファイルは 2 つの部分に分かれます。今読むのは、左の問い合わせです。右の練習用の返事は、後で読めば足ります。',
    rows: [
      [{ id: 'now', label: '今読む', detail: 'ファイルの上の部分', tone: 'success' }, { id: 'later', label: '後で読む', detail: 'ファイルの下の部分' }],
      [{ id: 'n1', label: '窓口を作る', detail: 'new HttpClient(…)', code: true }, { id: 'l1', label: '届け係の決まり', detail: 'class FakeSky', code: true }],
      [{ id: 'n2', label: '尋ねて、返事を待つ', detail: 'GetStringAsync', code: true }, { id: 'l2', label: '問い合わせを受け取る', detail: 'SendAsync', code: true }],
      [{ id: 'n3', label: '本文を変数に入れる', detail: 'string answer', code: true }, { id: 'l3', label: '決まった返事を作る', detail: '今夜は晴れ' }],
      [{ id: 'n4', label: '表示する', detail: '今夜は晴れ', tone: 'value' }, { id: 'l4', label: '窓口へ返す', detail: '外とは通信しない' }],
    ],
    edges: [['now', 'n1'], ['later', 'l1'], ['n1', 'n2'], ['l1', 'l2'], ['n2', 'n3'], ['l2', 'l3'], ['n3', 'n4'], ['l3', 'l4']],
  },
  fakeSky: {
    summary: 'HttpClient は届け係に問い合わせを渡します。練習では、決まった返事をする届け係を使います。',
    rows: [
      [{ id: 'client', label: '問い合わせの窓口', detail: 'HttpClient', code: true, tone: 'value' }],
      [{ id: 'usual', label: '普段の作り方', detail: '何も渡さない' }, { id: 'practice', label: '練習の作り方', detail: 'FakeSky を渡す' }],
      [{ id: 'real', label: '標準の届け係', tone: 'reference' }, { id: 'fake', label: '練習の届け係', tone: 'success' }],
      [{ id: 'out', label: '外と通信する' }, { id: 'in', label: '外と通信しない' }],
      [{ id: 'net', label: '返事', detail: '時によって変わる' }, { id: 'same', label: '返事', detail: '毎回同じ' }],
    ],
    edges: [['client', 'usual'], ['client', 'practice'], ['usual', 'real'], ['practice', 'fake'], ['real', 'out'], ['fake', 'in'], ['out', 'net'], ['in', 'same']],
  },
  reuseClient: {
    summary: 'new HttpClient() で届け係ごと毎回作ると、つながりの準備も 3 回分です。使い回すと、もう一度使えます。',
    rows: [
      [{ id: 'each', label: '毎回作る', detail: '届け係も新しくなる' }, { id: 'one', label: '1 つを使い回す', detail: '届け係も同じまま' }],
      [{ id: 'e1', label: '北の空を尋ねる', detail: '窓口 1 を作る' }, { id: 'o1', label: '北の空を尋ねる', detail: '窓口 1 を作る' }],
      [{ id: 'e2', label: '南の空を尋ねる', detail: '窓口 2 を作る' }, { id: 'o2', label: '南の空を尋ねる', detail: '窓口 1 のまま' }],
      [{ id: 'e3', label: '東の空を尋ねる', detail: '窓口 3 を作る' }, { id: 'o3', label: '東の空を尋ねる', detail: '窓口 1 のまま' }],
      [{ id: 'again', label: 'つながり', detail: '3 回準備する', tone: 'danger' }, { id: 'keep', label: 'つながり', detail: 'もう一度使える', tone: 'success' }],
    ],
    edges: [['each', 'e1'], ['one', 'o1'], ['e1', 'e2'], ['o1', 'o2'], ['e2', 'e3'], ['o2', 'o3'], ['e3', 'again'], ['o3', 'keep']],
  },
  statusGroups: {
    summary: '番号の最初の数字が、返事の大まかな種類を表します。種類によって、次にすることも変わります。',
    rows: [
      [{ id: 'n', label: '番号の最初の数字は？' }],
      [{ id: 'two', label: '2', detail: '200 など', tone: 'success' }, { id: 'four', label: '4', detail: '404 など', tone: 'warning' }, { id: 'five', label: '5', detail: '503 など', tone: 'danger' }],
      [{ id: 'ok', label: '成功', detail: '頼みが通った' }, { id: 'ask', label: '断り', detail: '頼み方の都合' }, { id: 'busy', label: '断り', detail: '相手側の都合' }],
      [{ id: 'd1', label: '次は', detail: '本文を読む' }, { id: 'd2', label: '次は', detail: '宛先を見直す' }, { id: 'd3', label: '次は', detail: '後で尋ねる' }],
    ],
    edges: [['n', 'two'], ['n', 'four'], ['n', 'five'], ['two', 'ok'], ['four', 'ask'], ['five', 'busy'], ['ok', 'd1'], ['ask', 'd2'], ['busy', 'd3']],
  },
  wholeOrBody: {
    summary: 'GetAsync は返事を丸ごと渡し、GetStringAsync は本文だけを渡します。404 のときの動きは違い、つながらないときはどちらも例外です。',
    rows: [
      [{ id: 'whole', label: 'GetAsync', tone: 'reference' }, { id: 'only', label: 'GetStringAsync', tone: 'value' }],
      [{ id: 'w1', label: '受け取る物', detail: '番号と本文' }, { id: 'o1', label: '受け取る物', detail: '本文だけ' }],
      [{ id: 'w2', label: '404 のとき', detail: '例外にせず返事を渡す' }, { id: 'o2', label: '404 のとき', detail: '例外が届く' }],
      [{ id: 'w5', label: 'つながらないとき', detail: '例外が届く' }, { id: 'o5', label: 'つながらないとき', detail: '例外が届く' }],
      [{ id: 'w3', label: '404 の分け方', detail: 'if で番号を見る' }, { id: 'o3', label: '404 の分け方', detail: 'catch で捕まえる' }],
      [{ id: 'w4', label: '向く場面', detail: '番号で動きを変える' }, { id: 'o4', label: '向く場面', detail: '本文だけあればよい' }],
    ],
    edges: [['whole', 'w1'], ['only', 'o1'], ['w1', 'w2'], ['o1', 'o2'], ['w2', 'w5'], ['o2', 'o5'], ['w5', 'w3'], ['o5', 'o3'], ['w3', 'w4'], ['o3', 'o4']],
  },
  twoFailures: {
    summary: '断りの返事が理由なら、StatusCode に番号があります。null は番号が付いていない印で、回線の不通は一例です。',
    rows: [
      [{ id: 'send', label: '問い合わせを送る' }],
      [{ id: 'reply', label: '断りの返事が来た' }, { id: 'none', label: 'ほかの理由で失敗した' }],
      [{ id: 'r1', label: '例', detail: '宛先では見つからない' }, { id: 'x1', label: '例', detail: '相手へつながらない\n本文が上限より大きい' }],
      [{ id: 'ex', label: '同じ種類の例外が届く', detail: 'HttpRequestException', code: true, tone: 'danger' }],
      [{ id: 'has', label: 'StatusCode', detail: '404 が入っている' }, { id: 'null', label: 'StatusCode', detail: 'null(番号がない)' }],
      [{ id: 'fix1', label: '次は', detail: '宛先を見直す', tone: 'success' }, { id: 'fix2', label: '次は', detail: 'Message も読んで\n原因を探す', tone: 'success' }],
    ],
    edges: [['send', 'reply'], ['send', 'none'], ['reply', 'r1'], ['none', 'x1'], ['r1', 'ex'], ['x1', 'ex'], ['ex', 'has'], ['ex', 'null'], ['has', 'fix1'], ['null', 'fix2']],
  },
  shorterWins: {
    summary: '窓口の上限と自分の合図を両方使うと、先に来たほうで待つのをやめます。',
    rows: [
      [{ id: 'ask', label: '急ぎの問い合わせを 1 回送る' }],
      [{ id: 'limit', label: '窓口の上限', detail: '100 秒で止める' }, { id: 'mine', label: '自分の合図', detail: '3 秒で止める' }],
      [{ id: 'three', label: '3 秒たった', detail: 'まだ返事がない' }],
      [{ id: 'stop', label: '自分の合図が先に来た', detail: '待つのをやめる', tone: 'success' }],
      [{ id: 'mark', label: '届いた例外の見分け方', detail: '自分の token が取り消し済み' }],
    ],
    edges: [['ask', 'limit'], ['ask', 'mine'], ['limit', 'three'], ['mine', 'three'], ['three', 'stop'], ['stop', 'mark']],
  },
  serverGoesOn: {
    summary: '待つのをやめても、相手が予約を済ませていることがあります。そのまま送り直すと、重なることがあります。',
    rows: [
      [{ id: 'send', label: '予約の問い合わせを送る' }],
      [{ id: 'me', label: 'こちら', detail: '時間切れでやめる', tone: 'value' }, { id: 'you', label: '相手', detail: '予約を書き込む', tone: 'reference' }],
      [{ id: 'think', label: 'こちらの見え方', detail: '返事がない' }, { id: 'done', label: '実際', detail: '予約が 1 件ある' }],
      [{ id: 'again', label: 'もう一度送ると', detail: '予約が 2 件になるかもしれない', tone: 'danger' }],
    ],
    edges: [['send', 'me'], ['send', 'you'], ['me', 'think'], ['you', 'done'], ['think', 'again'], ['done', 'again']],
  },
  jsonShape: {
    summary: 'この例の JSON では、項目の名前と値が組になっています。同じ名前のプロパティへ、値が入ります。',
    rows: [
      [{ id: 'all', label: 'JSON の文字列', detail: '{"Place":"Sea","Cloud":20}', code: true }],
      [{ id: 'j1', label: '名前は Place', detail: '値は "Sea"' }, { id: 'j2', label: '名前は Cloud', detail: '値は 20' }],
      [{ id: 'p1', label: '同じ名前の項目へ', detail: 'string Place', code: true, tone: 'reference' }, { id: 'p2', label: '同じ名前の項目へ', detail: 'int Cloud', code: true, tone: 'value' }],
      [{ id: 'obj', label: 'C# の値', detail: '場所は Sea、雲の量は 20', tone: 'success' }],
    ],
    edges: [['all', 'j1'], ['all', 'j2'], ['j1', 'p1'], ['j2', 'p2'], ['p1', 'obj'], ['p2', 'obj']],
  },
  roundTrip: {
    summary: 'Serialize で文字列に直し、Deserialize で型のある値に戻します。送る側と受け取る側で向きが逆です。',
    rows: [
      [{ id: 'sent', label: '送る側の値', detail: 'Sea、20', tone: 'value' }],
      [{ id: 'ser', label: '文字列に直す', detail: 'Serialize', code: true }],
      [{ id: 'json', label: '行き来する文字列', detail: '{"Place":"Sea","Cloud":20}', code: true, tone: 'reference' }],
      [{ id: 'de', label: '型のある値に直す', detail: 'Deserialize', code: true }],
      [{ id: 'got', label: '受け取る側の値', detail: 'Sea、20', tone: 'value' }],
    ],
    edges: [['sent', 'ser'], ['ser', 'json'], ['json', 'de'], ['de', 'got']],
  },
  nameMatch: {
    summary: '届いた名前は cloud、C# の名前は Cloud です。決まりによって、値が入るかどうかが変わります。',
    rows: [
      [{ id: 'text', label: '届いた項目', detail: '"cloud": 20', code: true, tone: 'reference' }, { id: 'prop', label: 'C# の項目', detail: 'int Cloud', code: true, tone: 'reference' }],
      [{ id: 'default', label: '指定なし', detail: 'c と C を区別する' }, { id: 'web', label: 'Web 用の設定', detail: 'c と C を区別しない' }],
      [{ id: 'other', label: '別の名前' }, { id: 'same', label: '同じ名前' }],
      [{ id: 'zero', label: '値が入らない', detail: '雲 0 %', tone: 'danger' }, { id: 'twenty', label: '値が入る', detail: '雲 20 %', tone: 'success' }],
    ],
    edges: [['default', 'other'], ['web', 'same'], ['other', 'zero'], ['same', 'twenty']],
  },
  webOptions: {
    summary: 'Web 用の設定は、名前の大文字と小文字を区別せずに読み、引用符で囲まれた数字も数として読みます。書く名前は小文字で始めます。',
    rows: [
      [{ id: 'read', label: '名前を読む' }, { id: 'number', label: '数を読む' }, { id: 'write', label: '名前を書く' }],
      [{ id: 'r1', label: '届いた名前', detail: 'cloud\nCloud\nCLOUD', code: true }, { id: 'n1', label: '届いた値', detail: '4\n"4"', code: true }, { id: 'w1', label: 'C# の名前', detail: 'Cloud', code: true }],
      [{ id: 'ra', label: '大小を区別しない' }, { id: 'na', label: '引用符があってもよい' }, { id: 'wa', label: '小文字で始める' }],
      [{ id: 'r2', label: 'C# の名前', detail: 'Cloud', code: true, tone: 'success' }, { id: 'n2', label: 'int の値', detail: '4', code: true, tone: 'success' }, { id: 'w2', label: '書かれる名前', detail: 'cloud', code: true, tone: 'success' }],
    ],
    edges: [['read', 'r1'], ['number', 'n1'], ['write', 'w1'], ['r1', 'ra'], ['n1', 'na'], ['w1', 'wa'], ['ra', 'r2'], ['na', 'n2'], ['wa', 'w2']],
  },
  looseReading: {
    summary: '既定の読み方では、欠けた項目に気付けません。0 が入ったように見え、例外も起きません。',
    rows: [
      [{ id: 'extra', label: '余分', detail: 'wind がある' }, { id: 'missing', label: '欠け', detail: 'cloud がない' }, { id: 'shape', label: '形が違う', detail: 'int に null' }],
      [{ id: 'skip', label: '読み方', detail: 'wind を捨てる' }, { id: 'zero', label: '読み方', detail: '0 のままにする' }, { id: 'error', label: '読み方', detail: '例外にする' }],
      [{ id: 's1', label: '結果', detail: '雲 20 %', tone: 'success' }, { id: 's2', label: '結果', detail: '雲 0 %', tone: 'danger' }, { id: 's3', label: '結果', detail: '読めない' }],
      [{ id: 't1', label: '困る？', detail: '困らない', tone: 'success' }, { id: 't2', label: '困る？', detail: '気付けない', tone: 'danger' }, { id: 't3', label: '困る？', detail: '気付ける', tone: 'success' }],
    ],
    edges: [['extra', 'skip'], ['missing', 'zero'], ['shape', 'error'], ['skip', 's1'], ['zero', 's2'], ['error', 's3'], ['s1', 't1'], ['s2', 't2'], ['s3', 't3']],
  },
  missingOrNull: {
    summary: '項目がない、null を許さない項目が null、本文全体が null の 3 つは別です。見つける方法も、分かり方も違います。',
    rows: [
      [{ id: 'gone', label: '項目がない', detail: '欄がない' }, { id: 'nul', label: '項目が null', detail: '? のない項目なのに空' }, { id: 'all', label: '全体が null', detail: '中身がない' }],
      [{ id: 'g1', label: '例', detail: 'cloud がない' }, { id: 'n1', label: '例', detail: '"place": null', code: true }, { id: 'a1', label: '例', detail: 'null', code: true }],
      [{ id: 'req', label: '見つける印', detail: 'required', code: true, tone: 'value' }, { id: 'opt', label: '見つける設定', detail: 'Respect\nNullable\nAnnotations', code: true, tone: 'value' }, { id: 'if', label: '見つける文', detail: '戻り値を\nif で調べる', tone: 'value' }],
      [{ id: 'e1', label: '分かり方', detail: '例外が届く', tone: 'danger' }, { id: 'e2', label: '分かり方', detail: '例外が届く', tone: 'danger' }, { id: 'e3', label: '分かり方', detail: '例外は起きない', tone: 'warning' }],
    ],
    edges: [['gone', 'g1'], ['nul', 'n1'], ['all', 'a1'], ['g1', 'req'], ['n1', 'opt'], ['a1', 'if'], ['req', 'e1'], ['opt', 'e2'], ['if', 'e3']],
  },
  optionalMemo: {
    summary: '雲の量は、会を開くか決めるために欠かせません。メモはなくても困らないので、ないことを許します。',
    rows: [
      [{ id: 'ask', label: 'ないと仕事が進まない？' }],
      [{ id: 'yes', label: 'はい', detail: '雲の量' }, { id: 'no', label: 'いいえ', detail: 'メモ' }],
      [{ id: 'req', label: '書き方', detail: 'required int', code: true }, { id: 'q', label: '書き方', detail: 'string?', code: true }],
      [{ id: 'r1', label: 'なければ', detail: '約束と違う', tone: 'danger' }, { id: 'r2', label: 'なければ', detail: '「なし」と表示', tone: 'success' }],
    ],
    edges: [['ask', 'yes'], ['ask', 'no'], ['yes', 'req'], ['no', 'q'], ['req', 'r1'], ['q', 'r2']],
  },
  rangeCheck: {
    summary: '型に直せても、値が正しいとは限りません。使う前に、あり得る範囲かを自分で確かめます。',
    rows: [
      [{ id: 'json', label: '届いた雲の量', detail: '500' }],
      [{ id: 'type', label: 'int に直せる？', detail: '直せる' }],
      [{ id: 'quiet', label: 'ここまで例外は起きない', detail: 'でも、雲の量は 100 % まで', tone: 'warning' }],
      [{ id: 'range', label: '0 以上 100 以下？' }],
      [{ id: 'ng', label: 'いいえ', detail: '500 は使わない', tone: 'danger' }, { id: 'ok', label: 'はい', detail: '20 なら使う', tone: 'success' }],
    ],
    edges: [['json', 'type'], ['type', 'quiet'], ['quiet', 'range'], ['range', 'ng'], ['range', 'ok']],
  },
  oneCall: {
    summary: 'GetFromJsonAsync は、尋ねてから型に直すまでをまとめます。どちらも、本文を型に直すのは成功の番号のときです。',
    rows: [
      [{ id: 'own', label: '自分で確かめる', tone: 'reference' }, { id: 'all', label: 'まとめて頼む', tone: 'value' }],
      [{ id: 'o1', label: '返事を受け取る', detail: 'GetAsync', code: true }, { id: 'a1', label: '尋ねて型に直す', detail: 'GetFromJsonAsync', code: true }],
      [{ id: 'o2', label: '自分で番号を見る', detail: '断りなら番号を知らせる' }, { id: 'a2', label: '番号も任せる', detail: '断りなら例外が届く' }],
      [{ id: 'ng1', label: '断り', detail: '終わる', tone: 'danger' }, { id: 'ok1', label: '成功', detail: '進む', tone: 'success' }, { id: 'ng2', label: '断り', detail: '終わる', tone: 'danger' }, { id: 'ok2', label: '成功', detail: '進む', tone: 'success' }],
      [{ id: 'o3', label: '本文を型に直す', detail: 'Deserialize', code: true }, { id: 'a3', label: '本文を型に直す', detail: '任せる' }],
    ],
    edges: [['own', 'o1'], ['all', 'a1'], ['o1', 'o2'], ['a1', 'a2'], ['o2', 'ng1'], ['o2', 'ok1'], ['a2', 'ng2'], ['a2', 'ok2'], ['ok1', 'o3'], ['ok2', 'a3']],
  },
  moonDesk: {
    summary: '404 だけは「その案内はない」と伝え、ほかの失敗は「いまは使えない」とまとめます。',
    rows: [
      [{ id: 'reply', label: '返事の番号を見る' }],
      [{ id: 'nf', label: '404？', detail: 'はい', tone: 'warning' }, { id: 'rest', label: '404？', detail: 'いいえ' }],
      [{ id: 'none', label: '返す文', detail: 'その案内はない' }, { id: 'ok', label: '成功の番号？', detail: '200〜299' }],
      [{ id: 'body', label: 'はい', detail: '本文を返す', tone: 'success' }, { id: 'later', label: 'いいえ', detail: 'いまは使えない', tone: 'danger' }],
      [{ id: 'e1', label: '例', detail: 'moon は 200\nmemo は 203' }, { id: 'e2', label: '例', detail: 'sun は 503' }],
    ],
    edges: [['reply', 'nf'], ['reply', 'rest'], ['nf', 'none'], ['rest', 'ok'], ['ok', 'body'], ['ok', 'later'], ['body', 'e1'], ['later', 'e2']],
  },
  bookingCheck: {
    summary: '約束と違えば例外が届き、全体が null なら戻り値が null です。0 席と書いた予約や、案内係の欄がない予約は受け取ります。',
    rows: [
      [{ id: 'read', label: '予約の JSON を読む', detail: 'Deserialize', code: true }],
      [{ id: 'ex', label: '例外', detail: 'が届いた' }, { id: 'nul', label: '戻り値', detail: 'が null' }, { id: 'got', label: '予約', detail: 'が入っている' }],
      [{ id: 'e1', label: '例', detail: 'star がない\nseats がない\nstar が null' }, { id: 'n1', label: '例', detail: '本文が\nnull だけ' }, { id: 'g1', label: '例', detail: 'seats が 0\nguide がない' }],
      [{ id: 'a', label: '断る', tone: 'danger' }, { id: 'b', label: '断る', tone: 'danger' }, { id: 'c', label: '受け取る', tone: 'success' }],
    ],
    edges: [['read', 'ex'], ['read', 'nul'], ['read', 'got'], ['ex', 'e1'], ['nul', 'n1'], ['got', 'g1'], ['e1', 'a'], ['n1', 'b'], ['g1', 'c']],
  },
  threeEndings: {
    summary: 'まず例外の種類で分けます。取り消しの例外は、自分の合図と TimeoutException を順に確かめ、どちらでもなければ渡します。',
    rows: [
      [{ id: 'ask', label: '問い合わせて例外が届いた' }],
      [{ id: 'ng', label: '通信などの例外', detail: '問い合わせに失敗', tone: 'danger' }, { id: 'stop', label: '取り消しの例外', detail: '待つのをやめた' }],
      [{ id: 'who', label: '自分の合図は取り消し済み？' }],
      [{ id: 'yes', label: 'はい', detail: '取りやめた', tone: 'success' }, { id: 'no', label: 'いいえ', detail: 'まだ決めない' }],
      [{ id: 'inner', label: 'InnerException は TimeoutException？' }],
      [{ id: 'time', label: 'はい', detail: '時間切れ', tone: 'warning' }, { id: 'other', label: 'いいえ', detail: '呼んだ側へ渡す' }],
    ],
    edges: [['ask', 'ng'], ['ask', 'stop'], ['stop', 'who'], ['who', 'yes'], ['who', 'no'], ['no', 'inner'], ['inner', 'time'], ['inner', 'other']],
  },
} satisfies Record<string, ConceptDiagram>;
