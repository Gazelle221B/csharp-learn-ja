import type { ConceptDiagram } from '../reference/concept-diagram';

export const conversionDiagrams = {
  widen: {
    summary: 'implicit.cs の i の 100 は long と double の別々の変数へ渡り、元の整数も含めて同じ大きさを保ちます。',
    rows: [
      [{ id: 'i', label: '元の変数 i', detail: 'int の 100', tone: 'value' }],
      [{ id: 'long', label: 'long l = i', detail: '整数の範囲を広げる' }, { id: 'double', label: 'double d = i', detail: '小数も扱える形へ' }],
      [{ id: 'l', label: 'l の中身', detail: '100', tone: 'value' }, { id: 'd', label: 'd の中身', detail: '100', tone: 'value' }],
      [{ id: 'out', label: '横に並べて表示', detail: '100 100', tone: 'success' }],
    ],
    edges: [['i', 'long'], ['i', 'double'], ['long', 'l'], ['double', 'd'], ['l', 'out'], ['d', 'out']],
  },
  division: {
    summary: '5 を 2 で割ってから小数にしても失った小数部は戻らず、割る前に 2.0 を使った場合だけ 2.5 が残ります。',
    rows: [
      [{ id: 'integer', label: '5 / 2 * 1.0', detail: '先に整数どうしで割る' }, { id: 'decimal', label: '5 / 2.0', detail: '割る前から小数を使う' }],
      [{ id: 'cut', label: '5 / 2 の結果', detail: '2', tone: 'value' }, { id: 'keep', label: '5 / 2.0 の結果', detail: '2.5', tone: 'value' }],
      [{ id: 'multiply', label: '2 * 1.0', detail: '小数部は戻らない' }, { id: 'finish', label: 'そのまま表示へ', detail: '2.5 を保つ' }],
      [{ id: 'out1', label: '表示', detail: '2', tone: 'success' }, { id: 'out2', label: '表示', detail: '2.5', tone: 'success' }],
    ],
    edges: [['integer', 'cut'], ['decimal', 'keep'], ['cut', 'multiply'], ['keep', 'finish'], ['multiply', 'out1'], ['finish', 'out2']],
  },
  rounding: {
    summary: 'pi の 3.99 を直接 int にすると 3、先に Math.Round へ渡すと 4 になり、整数に直す前の処理で結果が分かれます。',
    rows: [
      [{ id: 'pi', label: 'pi の中身', detail: 'double の 3.99', tone: 'value' }],
      [{ id: 'cast', label: '(int)pi', detail: '小数部を取り除く' }, { id: 'round', label: 'Math.Round(pi)', detail: '近い整数へ丸める' }],
      [{ id: 'three', label: 'truncated', detail: 'int の 3', tone: 'value' }, { id: 'four', label: '(int) で整数にする', detail: 'int の 4', tone: 'value' }],
      [{ id: 'out3', label: '表示', detail: '3', tone: 'success' }, { id: 'out4', label: '表示', detail: '4', tone: 'success' }],
    ],
    edges: [['pi', 'cast'], ['pi', 'round'], ['cast', 'three'], ['round', 'four'], ['three', 'out3'], ['four', 'out4']],
  },
  overflow: {
    summary: 'overflow.cs の max に 1 を足すと上限を超えて最小値へ戻り、nearMax に 1 を足す場合は上限ちょうどで止まります。',
    rows: [
      [{ id: 'max', label: 'max', detail: '2147483647' }, { id: 'near', label: 'nearMax', detail: '2147483646' }],
      [{ id: 'unchecked', label: 'unchecked で + 1', detail: '上限を超える' }, { id: 'checked', label: 'checked で + 1', detail: '範囲を確かめる' }],
      [{ id: 'wrap', label: '最小値へ一周', detail: '-2147483648', tone: 'warning' }, { id: 'within', label: '範囲内の最大値', detail: '2147483647', tone: 'success' }],
    ],
    edges: [['max', 'unchecked'], ['near', 'checked'], ['unchecked', 'wrap'], ['checked', 'within']],
  },
  byte: {
    summary: '300 を byte へ unchecked で変換すると、256 のまとまりが一周して、残りの 44 が small に入ります。',
    rows: [
      [{ id: 'big', label: 'big の中身', detail: 'long の 300' }],
      [{ id: 'turn', label: '256 ずつ一周', detail: '300 = 256 + 44' }],
      [{ id: 'lost', label: '一周分', detail: '256' }, { id: 'remaining', label: '一周後に残る値', detail: '44', tone: 'value' }],
      [{ id: 'small', label: 'small の中身', detail: 'byte の 44', tone: 'success' }],
    ],
    edges: [['big', 'turn'], ['turn', 'lost'], ['turn', 'remaining'], ['remaining', 'small']],
  },
  parse: {
    summary: '文字列の 123 を int.Parse で整数へ直してから 1 を足すので、文字の連結へ進まず 124 が表示されます。',
    rows: [
      [{ id: 'text', label: 'かっこの中の文字列', detail: '"123"' }],
      [{ id: 'parse', label: 'int.Parse', detail: '文字を整数として読む' }],
      [{ id: 'a', label: 'a の中身', detail: 'int の 123', tone: 'value' }],
      [{ id: 'add', label: 'a + 1', detail: '123 + 1 → 124' }],
      [{ id: 'out', label: '表示', detail: '124', tone: 'success' }],
    ],
    edges: [['text', 'parse'], ['parse', 'a'], ['a', 'add'], ['add', 'out']],
  },
  tryParse: {
    summary: 'TryParse は成功したかを bool へ、整数を out の変数へ別々に渡し、456 は True 456、12x は False 0 と表示されます。',
    rows: [
      [{ id: 'good', label: '文字列', detail: '"456"' }, { id: 'bad', label: '文字列', detail: '"12x"' }],
      [{ id: 'read1', label: 'int.TryParse', detail: '整数として読める' }, { id: 'read2', label: 'int.TryParse', detail: 'x が混ざっている' }],
      [{ id: 'ok', label: 'firstOk / firstNumber', detail: 'true / 456', tone: 'success' }, { id: 'fail', label: 'secondOk / secondNumber', detail: 'false / 0', tone: 'warning' }],
      [{ id: 'out1', label: '表示', detail: 'True 456' }, { id: 'out2', label: '表示', detail: 'False 0' }],
    ],
    edges: [['good', 'read1'], ['bad', 'read2'], ['read1', 'ok'], ['read2', 'fail'], ['ok', 'out1'], ['fail', 'out2']],
  },
  toText: {
    summary: '整数 42 を ToString で文字列へ変えると、感嘆符との足し算が文字の連結になり、42! が表示されます。',
    rows: [
      [{ id: 'number', label: '整数', detail: '42', tone: 'value' }],
      [{ id: 'convert', label: 'ToString()', detail: '数を文字に変える' }],
      [{ id: 'text', label: 'text の中身', detail: '"42"' }, { id: 'suffix', label: '後ろへ付ける文字', detail: '"!"' }],
      [{ id: 'join', label: 'text + "!"', detail: '"42!"' }],
      [{ id: 'out', label: '表示', detail: '42!', tone: 'success' }],
    ],
    edges: [['number', 'convert'], ['convert', 'text'], ['text', 'join'], ['suffix', 'join'], ['join', 'out']],
  },
  precision: {
    summary: 'double の合計と 0.3 は完全一致しませんが、差を許せる範囲と比べると True になり、decimal では合計そのものが 0.3 になります。',
    rows: [
      [{ id: 'double', label: 'double で足す', detail: '0.1 + 0.2' }, { id: 'decimal', label: 'decimal で足す', detail: '0.1m + 0.2m' }],
      [{ id: 'x', label: 'x の中身', detail: '0.30000000000000004', tone: 'value' }, { id: 'y', label: 'y の中身', detail: '0.3', tone: 'value' }],
      [{ id: 'difference', label: 'x から 0.3 を引く', detail: 'ごく小さい正の差' }, { id: 'equal', label: 'y == 0.3m', detail: 'True', tone: 'success' }],
      [{ id: 'range', label: '-0.000000001 < 差', detail: '差 < 0.000000001' }],
      [{ id: 'close', label: '両方の条件を満たす', detail: 'True', tone: 'success' }],
    ],
    edges: [['double', 'x'], ['decimal', 'y'], ['x', 'difference'], ['y', 'equal'], ['difference', 'range'], ['range', 'close']],
  },
  chooseWay: {
    summary: '何を何に変えたいかで道具を選びます。ここで扱う int から double への変換はそのまま、double から int への変換はキャストです。文字列から数へは TryParse、数から文字列へは ToString を使います。',
    rows: [
      [{ id: 'what', label: '変えたいものは何？' }],
      [{ id: 'number', label: '数を、別の型の数へ' }, { id: 'text', label: '文字列と数の間で' }],
      [{ id: 'wide', label: 'int → double', detail: '欠けない' }, { id: 'narrow', label: 'double → int', detail: '小数部が欠ける' }, { id: 'toNumber', label: '文字列 → 数', detail: '失敗しうる' }, { id: 'toText', label: '数 → 文字列', detail: '失敗しない' }],
      [{ id: 'auto', label: 'そのまま', detail: 'double d = i;', code: true, tone: 'success' }, { id: 'cast', label: 'キャスト', detail: '(int)d', code: true, tone: 'success' }, { id: 'try', label: '成否も聞く', detail: 'int.TryParse', code: true, tone: 'success' }, { id: 'string', label: '文字にする', detail: 'ToString()', code: true, tone: 'success' }],
    ],
    edges: [['what', 'number'], ['what', 'text'], ['number', 'wide'], ['number', 'narrow'], ['text', 'toNumber'], ['text', 'toText'], ['wide', 'auto'], ['narrow', 'cast'], ['toNumber', 'try'], ['toText', 'string']],
  },
} satisfies Record<string, ConceptDiagram>;
