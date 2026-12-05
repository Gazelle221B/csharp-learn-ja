import type { ConceptDiagram } from './concept-diagram';

export const entryBasicsDiagrams = {
  greeting: {
    summary: '「はじめてのプログラム」の例では、好物としてカレーと書くと、その文字があいさつの中へ入り、あなたの好物は カレー ですねと表示されます。',
    rows: [
      [{ id: 'lesson', label: 'はじめてのプログラム', detail: '文字を受け取って返す例' }],
      [{ id: 'input', label: '好物として書く文字', detail: 'カレー', tone: 'value' }],
      [{ id: 'before', label: '前に付ける文字', detail: 'あなたの好物は ' }, { id: 'food', label: '受け取った文字', detail: 'カレー', tone: 'value' }, { id: 'after', label: '後ろに付ける文字', detail: ' ですね' }],
      [{ id: 'screen', label: '画面に返る言葉', detail: 'あなたの好物は カレー ですね', tone: 'success' }],
    ],
    edges: [['lesson', 'input'], ['input', 'food'], ['before', 'screen'], ['food', 'screen'], ['after', 'screen']],
  },
  textAndNumber: {
    summary: '「型変換」の例では文字の123を計算できる数に直してから1を足すと124になり、受け取った文字を計算へつなげられます。',
    rows: [
      [{ id: 'lesson', label: '型変換', detail: '文字から計算へ進む例' }],
      [{ id: 'text', label: '文字として書いたもの', detail: '123', tone: 'value' }],
      [{ id: 'number', label: '計算できる数に直す', detail: '123', tone: 'value' }],
      [{ id: 'add', label: '1 を足す', detail: '123 + 1' }],
      [{ id: 'screen', label: '画面に出る結果', detail: '124', tone: 'success' }],
    ],
    edges: [['lesson', 'text'], ['text', 'number'], ['number', 'add'], ['add', 'screen']],
  },
  numberCopy: {
    summary: '「値型と参照型」の例で10をAddOneに渡すと、渡した先のxだけが11になり、呼び出し元のnは10のままなので、どちらの値を変えたかを区別できます。',
    rows: [
      [{ id: 'lesson', label: '値型と参照型', detail: '数を渡したあとの変化' }],
      [{ id: 'original', label: '呼び出す前', detail: 'n = 10', tone: 'value' }],
      [{ id: 'caller', label: '呼び出し元に残る値', detail: 'n = 10', tone: 'value' }, { id: 'copy', label: 'AddOne に渡るコピー', detail: 'x = 10', tone: 'value' }],
      [{ id: 'unchanged', label: 'こちらはそのまま', detail: 'n = 10' }, { id: 'increment', label: 'x に 1 を足す', detail: 'x = 11' }],
      [{ id: 'screen', label: '呼び出したあとで表示', detail: 'AddOne の後: 10', tone: 'success' }],
    ],
    edges: [['lesson', 'original'], ['original', 'caller'], ['original', 'copy'], ['caller', 'unchanged'], ['copy', 'increment'], ['unchanged', 'screen']],
  },
  sharedBox: {
    summary: '「値型と参照型」の例で同じBoxを指す変数をChangeBoxに渡すと元の中身も99になりますが、ReplaceBoxで渡した先だけを新しい箱へ向けても元の中身は99のままです。',
    rows: [
      [{ id: 'original', label: '呼び出し元の box', detail: 'Value = 10', tone: 'reference' }],
      [{ id: 'passed', label: 'ChangeBox へ渡す', detail: 'b も同じ箱を指す', tone: 'reference' }],
      [{ id: 'changed', label: '同じ箱の中身を変更', detail: 'Value = 99', tone: 'value' }],
      [{ id: 'keep', label: '呼び出し元の box', detail: '元の箱を指す' }, { id: 'replace', label: '次の ReplaceBox の b', detail: '新しい箱を指す' }],
      [{ id: 'same', label: '元の箱の中身', detail: '99', tone: 'success' }, { id: 'new', label: '新しい箱の中身', detail: '-1', tone: 'value' }],
    ],
    edges: [['original', 'passed'], ['passed', 'changed'], ['changed', 'keep'], ['changed', 'replace'], ['keep', 'same'], ['replace', 'new']],
  },
  book: {
    summary: '「クラスとオブジェクト」の本の例では、C# 入門というタイトルと320というページ数を同じ本に持たせ、表示する処理がその二つを読み取って1行にまとめます。',
    rows: [
      [{ id: 'lesson', label: 'クラスとオブジェクト', detail: '1 冊の本の情報と処理' }],
      [{ id: 'title', label: '本のタイトル', detail: 'C# 入門', tone: 'value' }, { id: 'pages', label: '本のページ数', detail: '320', tone: 'value' }],
      [{ id: 'book', label: '同じ 1 冊の本が持つ', detail: 'タイトルとページ数' }],
      [{ id: 'read', label: '表示する処理が読む', detail: 'C# 入門 ／ 320' }],
      [{ id: 'output', label: '表示される 1 行', detail: '「C# 入門」は 320 ページです', tone: 'success' }],
    ],
    edges: [['lesson', 'title'], ['lesson', 'pages'], ['title', 'book'], ['pages', 'book'], ['book', 'read'], ['read', 'output']],
  },
  lights: {
    summary: '「クラスとオブジェクト」の照明の例では、同じ作りの照明を二つ用意し、キッチンを点灯させても寝室は消灯したままで、それぞれが別の状態を持ちます。',
    rows: [
      [{ id: 'plan', label: 'クラスとオブジェクト', detail: '同じ作りの照明を二つ用意' }],
      [{ id: 'kitchen', label: 'キッチンの照明', detail: '消灯' }, { id: 'bedroom', label: '寝室の照明', detail: '消灯' }],
      [{ id: 'on', label: 'キッチンだけを操作', detail: '明かりをつける' }, { id: 'stay', label: '寝室は操作しない', detail: 'そのまま' }],
      [{ id: 'kitchenResult', label: 'キッチンの結果', detail: '点灯', tone: 'success' }, { id: 'bedroomResult', label: '寝室の結果', detail: '消灯' }],
    ],
    edges: [['plan', 'kitchen'], ['plan', 'bedroom'], ['kitchen', 'on'], ['bedroom', 'stay'], ['on', 'kitchenResult'], ['stay', 'bedroomResult']],
  },
  fare: {
    summary: '「条件分岐 if」の料金の例では70歳を上から順に調べ、5歳以下、12歳以下、64歳以下のどれにも入らないので、最後の700円が選ばれます。',
    rows: [
      [{ id: 'age', label: '条件分岐 if', detail: '年齢は 70 歳', tone: 'value' }],
      [{ id: 'first', label: '70 は 5 以下か', detail: 'いいえ → 0 円を選ばない' }],
      [{ id: 'second', label: '70 は 12 以下か', detail: 'いいえ → 500 円を選ばない' }],
      [{ id: 'third', label: '70 は 64 以下か', detail: 'いいえ → 1000 円を選ばない' }],
      [{ id: 'last', label: '残った場合の料金', detail: '700 円', tone: 'success' }],
    ],
    edges: [['age', 'first'], ['first', 'second'], ['second', 'third'], ['third', 'last']],
  },
  sum: {
    summary: '「繰り返し」の例では合計0から始め、1、2、3を順に一つずつ足すので、同じ足し算の手順を繰り返すたびに合計が1、3、6へ変わります。',
    rows: [
      [{ id: 'lesson', label: '繰り返し', detail: '足す手順を何度も使う' }],
      [{ id: 'start', label: '始める前の合計', detail: '0', tone: 'value' }],
      [{ id: 'one', label: '1 を足す回', detail: '0 + 1 → 1', tone: 'value' }],
      [{ id: 'two', label: '2 を足す回', detail: '1 + 2 → 3', tone: 'value' }],
      [{ id: 'three', label: '3 を足す回', detail: '3 + 3 → 6', tone: 'success' }],
    ],
    edges: [['lesson', 'start'], ['start', 'one'], ['one', 'two'], ['two', 'three']],
  },
} satisfies Record<string, ConceptDiagram>;
