import type { ConceptDiagram } from '../reference/concept-diagram';

export const week8Diagrams = {
  cards: {
    summary: '二つの new で別々のカードができ、first に入れた12ページは first の表示だけに現れます。',
    rows: [
      [{ id: 'form', label: 'ReadingCard', detail: '本の名前と読んだページ数を持つ' }],
      [
        { id: 'make-first', label: '最初の new', detail: 'first が指す一枚', tone: 'reference' },
        { id: 'make-second', label: '次の new', detail: 'second が指す一枚', tone: 'reference' },
      ],
      [
        { id: 'first-start', label: 'できた直後の first', detail: '空文字列・0ページ' },
        { id: 'second-start', label: 'できた直後の second', detail: '空文字列・0ページ' },
      ],
      [
        { id: 'first-title', label: 'first の本の名前を書く', detail: '雨の日の図鑑' },
        { id: 'second-title', label: 'second の本の名前を書く', detail: '町の坂道' },
      ],
      [
        { id: 'first-pages', label: 'first のページ数を書く', detail: '0 → 12', tone: 'value' },
        { id: 'second-pages', label: 'second のページ数', detail: '0のまま' },
      ],
      [
        { id: 'first-output', label: '1行目の表示', detail: '雨の日の図鑑 12ページ', tone: 'success' },
        { id: 'second-output', label: '2行目の表示', detail: '町の坂道 0ページ', tone: 'success' },
      ],
    ],
    edges: [
      ['form', 'make-first'], ['form', 'make-second'], ['make-first', 'first-start'], ['make-second', 'second-start'],
      ['first-start', 'first-title'], ['second-start', 'second-title'], ['first-title', 'first-pages'],
      ['second-title', 'second-pages'], ['first-pages', 'first-output'], ['second-pages', 'second-output'],
    ],
  },
  guarded: {
    summary: '同じカードに12と−3を順に渡すと、最初だけ ReadPages が増え、二度目は更新の前に戻ります。',
    rows: [
      [{ id: 'start', label: '新しい card', detail: 'ReadPages は 0', tone: 'reference' }],
      [{ id: 'positive', label: 'Read(12) に入る', detail: 'pages は 12' }],
      [{ id: 'pass', label: '12 は 0 以下？', detail: 'いいえ → 更新へ' }],
      [{ id: 'add', label: 'ReadPages に 12 を足す', detail: '0 → 12', tone: 'value' }],
      [{ id: 'negative', label: '次の Read(-3) に入る', detail: 'pages は -3' }],
      [{ id: 'stop', label: '-3 は 0 以下？', detail: 'はい → return', tone: 'warning' }],
      [{ id: 'unchanged', label: '呼び出し元に戻る', detail: 'ReadPages は 12 のまま' }],
      [{ id: 'output', label: '最後の表示', detail: '12ページ', tone: 'success' }],
    ],
    edges: [['start', 'positive'], ['positive', 'pass'], ['pass', 'add'], ['add', 'negative'], ['negative', 'stop'], ['stop', 'unchanged'], ['unchanged', 'output']],
  },
  prepared: {
    summary: 'new に渡した本の名前と80ページは、コンストラクターの別々の引数を通って一枚のカードに入ります。',
    rows: [
      [
        { id: 'name', label: 'new に渡す名前', detail: '小さな森の散歩', tone: 'value' },
        { id: 'total', label: 'new に渡す総ページ数', detail: '80', tone: 'value' },
      ],
      [
        { id: 'title-argument', label: '名前を受け取る引数', detail: 'title', code: true },
        { id: 'pages-argument', label: '総ページ数を受け取る引数', detail: 'totalPages', code: true },
      ],
      [
        { id: 'title-property', label: 'Title に保存', detail: '小さな森の散歩' },
        { id: 'pages-property', label: 'TotalPages に保存', detail: '80' },
      ],
      [{ id: 'card', label: '準備ができた card', detail: '名前と総ページ数は読み取り用', tone: 'reference' }],
    ],
    edges: [['name', 'title-argument'], ['total', 'pages-argument'], ['title-argument', 'title-property'], ['pages-argument', 'pages-property'], ['title-property', 'card'], ['pages-property', 'card']],
  },
  remaining: {
    summary: '同じカードを25ページ、さらに100ページと進めても ReadPages は80で止まり、表示するときに残り55と0を求めます。',
    rows: [
      [{ id: 'start', label: 'Read の前', detail: '総ページ数 80・読んだページ数 0' }],
      [{ id: 'first-add', label: 'Read(25) で増やす候補', detail: '0 + 25 = 25' }],
      [{ id: 'first-min', label: 'Math.Min で 80 と 25 を比べる', detail: 'ReadPages は 25', tone: 'value' }],
      [{ id: 'first-output', label: 'Remaining を読む → 80 − 25', detail: '小さな森の散歩 残り55ページ', tone: 'success' }],
      [{ id: 'second-add', label: 'Read(100) で増やす候補', detail: '25 + 100 = 125' }],
      [{ id: 'second-min', label: 'Math.Min で 80 と 125 を比べる', detail: 'ReadPages は 80', tone: 'value' }],
      [{ id: 'second-output', label: 'Remaining を読む → 80 − 80', detail: '小さな森の散歩 残り0ページ', tone: 'success' }],
    ],
    edges: [['start', 'first-add'], ['first-add', 'first-min'], ['first-min', 'first-output'], ['first-output', 'second-add'], ['second-add', 'second-min'], ['second-min', 'second-output']],
  },
  bags: {
    summary: 'カードや袋を作らず3回とも同じ CountBags を呼び、枚数に5を足したあとの整数の割り算で0袋・1袋・2袋を求めます。',
    rows: [
      [{ id: 'rule', label: 'BookmarkRule.CountBags', detail: '枚数を受け取る共通の処理' }],
      [
        { id: 'zero', label: '1回目', detail: '0枚', tone: 'value' },
        { id: 'six', label: '2回目', detail: '6枚', tone: 'value' },
        { id: 'seven', label: '3回目', detail: '7枚', tone: 'value' },
      ],
      [
        { id: 'zero-plus', label: '5を足す', detail: '0 + 5 = 5' },
        { id: 'six-plus', label: '5を足す', detail: '6 + 5 = 11' },
        { id: 'seven-plus', label: '5を足す', detail: '7 + 5 = 12' },
      ],
      [
        { id: 'zero-div', label: '6で割る', detail: '0 あまり 5' },
        { id: 'six-div', label: '6で割る', detail: '1 あまり 5' },
        { id: 'seven-div', label: '6で割る', detail: '2 あまり 0' },
      ],
      [
        { id: 'zero-return', label: '戻り値', detail: '0' },
        { id: 'six-return', label: '戻り値', detail: '1' },
        { id: 'seven-return', label: '戻り値', detail: '2' },
      ],
      [
        { id: 'zero-output', label: '1行目', detail: '0枚なら0袋', tone: 'success' },
        { id: 'six-output', label: '2行目', detail: '6枚なら1袋', tone: 'success' },
        { id: 'seven-output', label: '3行目', detail: '7枚なら2袋', tone: 'success' },
      ],
    ],
    edges: [
      ['rule', 'zero'], ['rule', 'six'], ['rule', 'seven'], ['zero', 'zero-plus'], ['six', 'six-plus'], ['seven', 'seven-plus'],
      ['zero-plus', 'zero-div'], ['six-plus', 'six-div'], ['seven-plus', 'seven-div'], ['zero-div', 'zero-return'],
      ['six-div', 'six-return'], ['seven-div', 'seven-return'], ['zero-return', 'zero-output'], ['six-return', 'six-output'], ['seven-return', 'seven-output'],
    ],
  },
  tickets: {
    summary: '配列の二枚を同じ ticket.Price() で順に呼び出すと、取り出した券の種類ごとの処理が600円と300円を返します。',
    rows: [
      [{ id: 'array', label: 'tickets', detail: 'Ticket を入れる配列' }],
      [
        { id: 'normal', label: '通常券', detail: 'Ticket', code: true, tone: 'reference' },
        { id: 'junior', label: '子ども券', detail: 'JuniorTicket', code: true, tone: 'reference' },
      ],
      [
        { id: 'normal-turn', label: 'foreach の1回目', detail: 'ticket は通常券を指す' },
        { id: 'junior-turn', label: 'foreach の2回目', detail: 'ticket は子ども券を指す' },
      ],
      [
        { id: 'normal-call', label: '呼び出す式', detail: 'ticket.Price()', code: true },
        { id: 'junior-call', label: '呼び出す式', detail: 'ticket.Price()', code: true },
      ],
      [
        { id: 'normal-price', label: 'Ticket の処理', detail: '600 を返す', tone: 'value' },
        { id: 'junior-price', label: 'JuniorTicket の処理', detail: '300 を返す', tone: 'value' },
      ],
      [
        { id: 'normal-output', label: '1行目の表示', detail: '通常券 600円', tone: 'success' },
        { id: 'junior-output', label: '2行目の表示', detail: '子ども券 300円', tone: 'success' },
      ],
    ],
    edges: [
      ['array', 'normal'], ['array', 'junior'], ['normal', 'normal-turn'], ['junior', 'junior-turn'],
      ['normal-turn', 'normal-call'], ['junior-turn', 'junior-call'], ['normal-call', 'normal-price'],
      ['junior-call', 'junior-price'], ['normal-price', 'normal-output'], ['junior-price', 'junior-output'],
    ],
  },
  plans: {
    summary: 'with で作った longer だけが60分になり、original を same と比べると二項目とも等しく、longer とは分数が異なります。',
    rows: [
      [
        { id: 'same', label: 'same を別に作る', detail: '公民館・45分', tone: 'reference' },
        { id: 'original', label: 'original を作る', detail: '公民館・45分', tone: 'reference' },
      ],
      [
        { id: 'same-value', label: 'same の値', detail: '公民館・45分' },
        { id: 'keep', label: 'original の値を保つ', detail: '公民館・45分' },
        { id: 'longer', label: 'with で longer を作る', detail: '公民館・60分', tone: 'value' },
      ],
      [
        { id: 'compare-same', label: 'original == same' },
        { id: 'compare-longer', label: 'original == longer' },
      ],
      [
        { id: 'same-place', label: 'Place は同じ', detail: '公民館 ↔ 公民館' },
        { id: 'longer-place', label: 'Place は同じ', detail: '公民館 ↔ 公民館' },
      ],
      [
        { id: 'same-minutes', label: 'Minutes も同じ', detail: '45分 ↔ 45分' },
        { id: 'longer-minutes', label: 'Minutes は違う', detail: '45分 ↔ 60分' },
      ],
      [
        { id: 'true', label: '3行目の表示', detail: 'True', code: true, tone: 'success' },
        { id: 'false', label: '4行目の表示', detail: 'False', code: true, tone: 'warning' },
      ],
    ],
    edges: [
      ['original', 'keep'], ['original', 'longer'], ['same', 'same-value'], ['keep', 'compare-same'], ['same-value', 'compare-same'],
      ['keep', 'compare-longer'], ['longer', 'compare-longer'], ['compare-same', 'same-place'], ['compare-longer', 'longer-place'],
      ['same-place', 'same-minutes'], ['longer-place', 'longer-minutes'], ['same-minutes', 'true'], ['longer-minutes', 'false'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
