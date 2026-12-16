import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

type Stage = [label: string, detail: string, tone?: DiagramNode['tone']];

function lanes(summary: string, ...paths: Stage[][]): ConceptDiagram {
  const rows: DiagramNode[][] = [];
  const edges: NonNullable<ConceptDiagram['edges']> = [];
  paths.forEach((stages, lane) => {
    stages.forEach(([label, detail, tone], index) => {
      const id = String(lane) + '-' + index;
      (rows[index] ??= []).push({ id, label, detail, tone });
      if (index > 0) edges.push([String(lane) + '-' + (index - 1), id]);
    });
  });
  return { summary, rows, edges };
}

export const variablesDiagrams = {
  ageAndNext: {
    summary: 'age を20から21に入れ直すと次の表示も変わり、さらに1を足した22は別の箱 next に入ります。',
    rows: [
      [{ id: 'declare', label: '作った箱', detail: 'int age に 20', tone: 'value' }],
      [{ id: 'first', label: '最初の表示', detail: '20' }],
      [{ id: 'replace', label: '同じ箱に入れ直す', detail: 'age: 20 → 21', tone: 'value' }],
      [{ id: 'second', label: '2 行目の表示', detail: '21' }, { id: 'read', label: '式が age を読む', detail: '21 + 1' }],
      [{ id: 'age', label: 'age はそのまま', detail: '21', tone: 'value' }, { id: 'next', label: '別の箱 next に入る', detail: '22', tone: 'value' }],
      [{ id: 'last', label: 'next を表示', detail: '22', tone: 'success' }],
    ],
    edges: [['declare', 'first'], ['first', 'replace'], ['replace', 'second'], ['replace', 'read'], ['read', 'age'], ['read', 'next'], ['next', 'last']],
  },
  missingScore: lanes('score の箱を作ったあとに値を入れる行がないので、コンパイラが表示の呼び出しを止めます。', [
    ['int score', '整数用の箱を作る', 'value'],
    ['最初の代入', 'まだ値は入っていない'],
    ['表示するために読む', 'score に値がない'],
    ['コンパイル時に止まる', '出力まで進まない', 'warning'],
  ]),
  integers: lanes('42 は int の count に入り、int に収まらない 30 億は long の big に入るため、どちらも値を保って表示できます。', [
    ['右側に書いた数', '42'],
    ['int の範囲', '42 は収まる'],
    ['count の中身', '42', 'value'],
    ['count を表示', '42', 'success'],
  ], [
    ['右側に書いた数', '3_000_000_000'],
    ['int の範囲', '30 億は収まらない'],
    ['long の big に入る', '3000000000', 'value'],
    ['big を表示', '3000000000', 'success'],
  ]),
  fractions: lanes('小数の値は pi と price のそれぞれに入り、末尾の m は値を decimal として扱う指示なので表示に現れません。', [
    ['コードの値', '3.14159'],
    ['印のない小数', 'double の値'],
    ['pi の箱に入れる', '3.14159', 'value'],
    ['pi を読む表示', '3.14159', 'success'],
  ], [
    ['コードの値', '1980.50m'],
    ['m が決める型', 'decimal の値'],
    ['price の箱に入れる', '1980.50', 'value'],
    ['price を読む表示', '1980.50', 'success'],
  ]),
  displayValues: lanes('引用符は型を読み分ける目印で、表示は変数に入った中身を使い、bool の true は True と表示します。', [
    ['右側の値', 'true'],
    ['bool の箱', 'isOpen', 'value'],
    ['しまってある中身', 'true'],
    ['表示する文字', 'True', 'success'],
  ], [
    ['右側の値', "'C'"],
    ['char の箱', 'initial', 'value'],
    ['しまってある中身', '1 文字の C'],
    ['表示する文字', 'C', 'success'],
  ], [
    ['右側の値', '"C# 入門"'],
    ['string の箱', 'title', 'value'],
    ['しまってある中身', 'C# 入門'],
    ['表示する文字', 'C# 入門', 'success'],
  ]),
  incompatibleValues: lanes('代入の前に左右の型を確かめるため、数字に見える文字列も、整数の1も、型が合わない箱には入りません。', [
    ['右側を読む', '"20"'],
    ['引用符で囲んだ値', '文字列'],
    ['age が受け取る型', 'int'],
    ['コンパイルエラー', 'age に入らない', 'warning'],
  ], [
    ['右側を読む', '1'],
    ['引用符のない整数', 'int'],
    ['ok が受け取る型', 'bool'],
    ['コンパイルエラー', 'ok に入らない', 'warning'],
  ]),
  groupedDigits: lanes('下線は桁を読みやすくするだけなので、million に入る値や表示には残りません。', [
    ['コードの値', '1_000_000'],
    ['下線を除いて読む', '1 000 000'],
    ['million の中身', '1000000', 'value'],
    ['画面の 1 行目', '1000000', 'success'],
  ]),
  placeValues: lanes('先頭の印で1桁ぶんの重みが変わり、16進数の FF は255、2進数の1010は10として箱に入ります。', [
    ['先頭の印 0x', '16 進数で読む'],
    ['FF の各桁', '左の F は 15 × 16\n右の F は 15 × 1'],
    ['桁の値を足す', '240 + 15'],
    ['hex に入る', '255', 'value'],
    ['画面の 2 行目', '255', 'success'],
  ], [
    ['先頭の印 0b', '2 進数で読む'],
    ['1010 の各桁', '左から 8、4、2、1'],
    ['1 の桁を足す', '8 + 2'],
    ['bin に入る', '10', 'value'],
    ['画面の 3 行目', '10', 'success'],
  ]),
  suffixes: lanes('L、f、m は右側の値の型を決めますが、変数を表示すると型を示す印は外れます。', [
    ['コードの値', '10L'],
    ['L の働き', 'long にする'],
    ['l の型と値', 'long の 10', 'value'],
    ['表示', '10', 'success'],
  ], [
    ['コードの値', '1.5f'],
    ['f の働き', 'float にする'],
    ['f の型と値', 'float の 1.5', 'value'],
    ['表示', '1.5', 'success'],
  ], [
    ['コードの値', '0.1m'],
    ['m の働き', 'decimal にする'],
    ['d の型と値', 'decimal の 0.1', 'value'],
    ['表示', '0.1', 'success'],
  ]),
  decimalAssignment: lanes('小数に m を付けると price の型と合い、付け忘れると値を入れる前にコンパイルが止まります。', [
    ['右側の値', '1980.50'],
    ['末尾に印がない', 'double'],
    ['price の型と照らす', 'decimal と合わない'],
    ['コンパイルエラー', '代入に進めない', 'warning'],
  ], [
    ['例の右側の値', '1980.50m'],
    ['末尾の m を読む', 'decimal'],
    ['price の型と照らす', 'decimal 同士で合う'],
    ['price に値を入れる', '1980.50', 'value'],
  ]),
  inferredTypes: lanes('var で作った各変数は最初の値で型が決まり、count の中身を12に替えても型は int のままです。', [
    ['count の最初の値', '10'],
    ['型が決まる', 'int', 'value'],
    ['12 を代入する', '型は int のまま'],
    ['表示', '12', 'success'],
  ], [
    ['name の最初の値', '"はな"'],
    ['型が決まる', 'string', 'value'],
    ['name を読む', 'はな'],
    ['表示', 'はな', 'success'],
  ], [
    ['temperature に入れる', '1.5'],
    ['型が決まる', 'double', 'value'],
    ['temperature を読む', '1.5'],
    ['表示', '1.5', 'success'],
  ]),
  readConstant: lanes('Pi は作ったときに3.14に決まり、表示のために読めますが、書き換える行を加えるとコンパイル時に止まります。', [
    ['const double Pi', '3.14 を決める'],
    ['例の最後の処理', 'Pi を読む'],
    ['読み取った値', '3.14', 'value'],
    ['表示', '3.14', 'success'],
  ], [
    ['同じ Pi を使う', '3.14 の定数'],
    ['書き換えようとする', '代入を追加'],
    ['const の決まり', 'あとから変えられない'],
    ['コンパイルエラー', '書き換えられない', 'warning'],
  ]),
  scope: {
    summary: '内側のブロックでは outer と inner を使って3を表示でき、外側に戻ったあとは outer の1だけを読めます。',
    rows: [
      [{ id: 'outer', label: '外側で宣言', detail: 'outer = 1', tone: 'value' }],
      [{ id: 'enter', label: '{ に入る', detail: 'outer は引き続き使える' }],
      [{ id: 'readOuter', label: '外側から読める値', detail: 'outer = 1' }, { id: 'inner', label: '中で作った値', detail: 'inner = 2', tone: 'value' }],
      [{ id: 'sum', label: 'ブロック内で両方読む', detail: '1 + 2 → 3 を表示', tone: 'success' }],
      [{ id: 'leave', label: '} から出る', detail: 'inner を使える範囲はここまで' }],
      [{ id: 'out', label: '外側で outer を読む', detail: '1 を表示', tone: 'success' }, { id: 'error', label: '外側で inner を読んだ場合', detail: 'コンパイルエラー', tone: 'warning' }],
    ],
    edges: [['outer', 'enter'], ['enter', 'readOuter'], ['enter', 'inner'], ['readOuter', 'sum'], ['inner', 'sum'], ['sum', 'leave'], ['leave', 'out'], ['leave', 'error']],
  },
  shipping: lanes('同じ decimal でも、商品価格を入れる price は代入でき、送料を入れる ShippingFee は定数のためあとから代入できません。', [
    ['商品価格を用意', '1200.50m'],
    ['decimal price に入る', '1200.50', 'value'],
    ['price は変数', 'あとから代入できる'],
    ['表示のために読む', '1200.50'],
    ['出力の 1 行目', '商品価格: 1200.50', 'success'],
  ], [
    ['一律送料を用意', '350m'],
    ['decimal ShippingFee に入る', '350', 'value'],
    ['ShippingFee は定数', 'あとから代入できない'],
    ['表示のために読む', '350'],
    ['出力の 2 行目', '送料: 350', 'success'],
  ]),
  resize: lanes('幅だけに代入するので、次に表示すると幅は8に変わり、高さは最初に入れた5のままです。', [
    ['width を用意', '12'],
    ['同じ箱に代入', '12 → 8', 'value'],
    ['width を読む', '8'],
    ['幅の表示', '幅: 8', 'success'],
  ], [
    ['height を用意', '5'],
    ['ここでは代入しない', '5 のまま', 'value'],
    ['height を読む', '5'],
    ['高さの表示', '高さ: 5', 'success'],
  ]),
  addToSame: lanes('= の右側を先に計算し、できた 22 を左の箱へ入れるので、同じ age という名前を両側に書けます。', [
    ['今の age', '21', 'value'],
    ['= の右側を先に計算', 'age + 1 → 21 + 1'],
    ['計算の答え', '22'],
    ['= の左側の箱へ入れる', 'age: 21 → 22', 'value'],
    ['age を表示', '22', 'success'],
  ]),
  placeOfBox: lanes('ブロックの中で作った箱は } で使えなくなり、{ の前で作った箱は、中で入れ直した値を持ったまま外でも使えます。', [
    ['{ に入る', '箱はまだない'],
    ['中で箱を作る', 'int count = 1;', 'value'],
    ['中で入れ直す', 'count: 1 → 2'],
    ['} から出る', '箱はもう使えない', 'warning'],
    ['外で count を読む', 'コンパイルエラー', 'warning'],
  ], [
    ['{ の前で箱を作る', 'int count = 1;', 'value'],
    ['{ に入る', 'count は使える'],
    ['中で入れ直す', 'count: 1 → 2'],
    ['} から出る', '箱は残っている', 'value'],
    ['外で count を読む', '2', 'success'],
  ]),
} satisfies Record<string, ConceptDiagram>;
