import type { ConceptDiagram } from '../reference/concept-diagram';

export const operatorDiagrams = {
  arithmetic: {
    summary: '7 に 3 を足す、7 から 3 を取る、7 を 3 組作ると、同じ二つの数から 10、4、21 ができます。',
    rows: [
      [{ id: 'seven', label: '元の 7 個', detail: '• • • • • • •', tone: 'value' }],
      [
        { id: 'add', label: '3 個を足す', detail: '7 + 3', code: true },
        { id: 'subtract', label: '3 個を取る', detail: '7 - 3', code: true },
        { id: 'multiply', label: '同じ組を 3 つ', detail: '7 * 3', code: true },
      ],
      [
        { id: 'joined', label: '元の組 ＋ 新しい組', detail: '•••••••\n＋ •••' },
        { id: 'removed', label: '◦ は取り除いた分', detail: '••••◦◦◦' },
        { id: 'groups', label: '1 行に 7 個', detail: '•••••••\n•••••••\n•••••••' },
      ],
      [
        { id: 'ten', label: '全部で', detail: '10', tone: 'success' },
        { id: 'four', label: '残りは', detail: '4', tone: 'success' },
        { id: 'twentyOne', label: '全部で', detail: '21', tone: 'success' },
      ],
    ],
    edges: [['seven', 'add'], ['seven', 'subtract'], ['seven', 'multiply'], ['add', 'joined'],
      ['subtract', 'removed'], ['multiply', 'groups'], ['joined', 'ten'], ['removed', 'four'], ['groups', 'twentyOne']],
  },
  decimalDivision: {
    summary: '整数の割り算は商の 2 で止まり、7.0 を使う割り算は 1 ÷ 3 にあたる小数部分まで答えに含めます。',
    rows: [
      [{ id: 'start', label: '3 が 2 組、あと 1 余る', detail: '7 = 3 × 2 + 1', tone: 'value' }],
      [
        { id: 'int', label: '左が整数', detail: '7 / 3', code: true },
        { id: 'decimal', label: '左が小数', detail: '7.0 / 3', code: true },
      ],
      [
        { id: 'whole', label: '2 組まで数える', detail: '2', code: true },
        { id: 'part', label: '2 組と、1 を 3 で割った分', detail: '2 + 1 ÷ 3' },
      ],
      [
        { id: 'intResult', label: '整数の表示', detail: '2', code: true, tone: 'success' },
        { id: 'decimalResult', label: '小数の表示', detail: '2.3333333333333335', code: true, tone: 'success' },
      ],
    ],
    edges: [['start', 'int'], ['start', 'decimal'], ['int', 'whole'], ['decimal', 'part'],
      ['whole', 'intResult'], ['part', 'decimalResult']],
  },
  division: {
    summary: '整数の −7 ÷ 2 は 0 に近い整数 −3 までで止まり、−7 から −6 を引いた −1 が余ります。',
    rows: [
      [{ id: 'division', label: '負の数を割る', detail: '-7 ÷ 2', code: true, tone: 'value' }],
      [{ id: 'between', label: '割り切ると −4 と −3 の間', detail: '−4 ── −3.5 ── −3 → 0' }],
      [{ id: 'quotient', label: '0 に近い整数を取る', detail: '-7 / 2 → -3', code: true }],
      [{ id: 'product', label: '2 を 3 組分、負の向きへ', detail: '2 * -3 → -6', code: true }],
      [{ id: 'remainder', label: '元の −7 に戻すための差', detail: '-7 - (-6) → -1', code: true, tone: 'warning' }],
      [{ id: 'printed', label: '余りとして表示', detail: '-7 % 2 → -1', code: true, tone: 'success' }],
    ],
    edges: [['division', 'between'], ['between', 'quotient'], ['quotient', 'product'], ['product', 'remainder'], ['remainder', 'printed']],
  },
  time: {
    summary: '135 分を 60 分ずつのまとまりに分けると、まとまりは時間に、残りは分になります。',
    rows: [
      [{ id: 'total', label: '分で持っている時間', detail: 'total = 135', code: true, tone: 'value' }],
      [
        { id: 'hour1', label: '1 まとまり目', detail: '60 分' },
        { id: 'hour2', label: '2 まとまり目', detail: '60 分' },
        { id: 'rest', label: '残り', detail: '15 分', tone: 'warning' },
      ],
      [
        { id: 'hours', label: 'まとまりの数', detail: 'total / 60 → 2', code: true },
        { id: 'minutes', label: '残りの分', detail: 'total % 60 → 15', code: true },
      ],
      [{ id: 'show', label: '表示する 1 行', detail: '2 時間 15 分', tone: 'success' }],
    ],
    edges: [['total', 'hour1'], ['total', 'hour2'], ['total', 'rest'], ['hour1', 'hours'], ['hour2', 'hours'],
      ['rest', 'minutes'], ['hours', 'show'], ['minutes', 'show']],
  },
  conditions: {
    summary: '20 歳で券があると、年齢の比較結果が異なる二つの式は、券の有無を使ってどちらも true になります。',
    rows: [
      [
        { id: 'age', label: '年齢', detail: 'age = 20', code: true, tone: 'value' },
        { id: 'ticket', label: '券がある', detail: 'hasTicket = true', code: true, tone: 'value' },
      ],
      [
        { id: 'adult', label: '18 以上か', detail: '20 >= 18\ntrue', code: true },
        { id: 'minor', label: '18 未満か', detail: '20 < 18\nfalse', code: true },
        { id: 'has', label: '券の値', detail: 'true', code: true },
      ],
      [
        { id: 'and', label: '両方が当てはまるか', detail: 'true && true', code: true },
        { id: 'or', label: 'どちらかが当てはまるか', detail: 'false || true', code: true },
      ],
      [
        { id: 'andOut', label: '&& の表示', detail: 'True', code: true, tone: 'success' },
        { id: 'orOut', label: '|| の表示', detail: 'True', code: true, tone: 'success' },
      ],
    ],
    edges: [['age', 'adult'], ['age', 'minor'], ['ticket', 'has'], ['adult', 'and'], ['minor', 'or'],
      ['has', 'and'], ['has', 'or'], ['and', 'andOut'], ['or', 'orOut']],
  },
  compareOrAssign: {
    summary: 'age への代入で 20 が保存され、続く二つの比較は age の中身を変えずに反対の結果を返します。',
    rows: [
      [{ id: 'assign', label: '代入する =', detail: 'age = 20', code: true }],
      [{ id: 'saved', label: 'age に 20 が入る', detail: 'age → 20', code: true, tone: 'value' }],
      [
        { id: 'equal', label: '同じ値か', detail: 'age == 20', code: true },
        { id: 'notEqual', label: '違う値か', detail: 'age != 20', code: true },
      ],
      [
        { id: 'yes', label: '同じなので', detail: 'True', code: true, tone: 'success' },
        { id: 'no', label: '違わないので', detail: 'False', code: true, tone: 'success' },
      ],
      [{ id: 'kept', label: '二つの比較の後にも残る値', detail: 'age = 20', code: true, tone: 'value' }],
    ],
    edges: [['assign', 'saved'], ['saved', 'equal'], ['saved', 'notEqual'], ['equal', 'yes'],
      ['notEqual', 'no'], ['yes', 'kept'], ['no', 'kept']],
  },
  stringComparison: {
    summary: 'ab と c をつないだ b は a と同じ三文字になり、文字の並びを比べると true になります。',
    rows: [
      [
        { id: 'literal', label: 'a に入れる文字列', detail: '"abc"', code: true, tone: 'value' },
        { id: 'join', label: 'b に入れる前につなぐ', detail: '"ab" + "c"', code: true, tone: 'value' },
      ],
      [
        { id: 'a', label: 'a の中身', detail: 'a · b · c' },
        { id: 'b', label: 'b の中身', detail: 'a · b · c' },
      ],
      [{ id: 'compare', label: '順番も文字も同じ', detail: 'a == b → true', code: true }],
      [{ id: 'output', label: '比較の結果を表示', detail: 'True', code: true, tone: 'success' }],
    ],
    edges: [['literal', 'a'], ['join', 'b'], ['a', 'compare'], ['b', 'compare'], ['compare', 'output']],
  },
  shortCircuit: {
    summary: 'divisor が 0 なら && は false、|| は true で決まり、どちらも右側の割り算を飛ばします。',
    rows: [
      [{ id: 'initial', label: '割る数', detail: 'divisor = 0', code: true, tone: 'value' }],
      [
        { id: 'andLeft', label: '&& の左を調べる', detail: 'divisor != 0 → false', code: true },
        { id: 'orLeft', label: '|| の左を調べる', detail: 'divisor == 0 → true', code: true },
      ],
      [
        { id: 'andSkip', label: '右側を飛ばす', detail: '10 / divisor > 1', code: true, tone: 'warning' },
        { id: 'orSkip', label: '右側を飛ばす', detail: '10 / divisor <= 1', code: true, tone: 'warning' },
      ],
      [
        { id: 'andSave', label: 'quotientAboveOne', detail: 'false', code: true },
        { id: 'orSave', label: 'needsReview', detail: 'true', code: true },
      ],
      [
        { id: 'andOut', label: '商が 1 より大きい', detail: 'False', code: true, tone: 'success' },
        { id: 'orOut', label: '見直しが必要', detail: 'True', code: true, tone: 'success' },
      ],
    ],
    edges: [['initial', 'andLeft'], ['initial', 'orLeft'], ['andLeft', 'andSkip'], ['orLeft', 'orSkip'],
      ['andSkip', 'andSave'], ['orSkip', 'orSave'], ['andSave', 'andOut'], ['orSave', 'orOut']],
  },
  shortCircuitWithFive: {
    summary: 'divisor を 5 に変えると左側だけでは決まらず、右側の 10 ÷ 5 の答え 2 を使って二つの結果が決まります。',
    rows: [
      [{ id: 'five', label: '割る数を書き換える', detail: 'divisor = 5', code: true, tone: 'value' }],
      [
        { id: 'leftAnd', label: '&& の左側は成り立つ', detail: '5 != 0 → true', code: true },
        { id: 'leftOr', label: '|| の左側は成り立たない', detail: '5 == 0 → false', code: true },
      ],
      [{ id: 'quotient', label: 'どちらも右側の割り算へ', detail: '10 / 5 → 2', code: true, tone: 'value' }],
      [
        { id: 'rightAnd', label: '&& の右を比べる', detail: '2 > 1 → true', code: true },
        { id: 'rightOr', label: '|| の右を比べる', detail: '2 <= 1 → false', code: true },
      ],
      [
        { id: 'outAnd', label: '商が 1 より大きい', detail: 'True', code: true, tone: 'success' },
        { id: 'outOr', label: '見直しが必要', detail: 'False', code: true, tone: 'success' },
      ],
    ],
    edges: [['five', 'leftAnd'], ['five', 'leftOr'], ['leftAnd', 'quotient'], ['leftOr', 'quotient'],
      ['quotient', 'rightAnd'], ['quotient', 'rightOr'], ['rightAnd', 'outAnd'], ['rightOr', 'outOr']],
  },
  compound: {
    summary: '複合代入のたびに結果が同じ x に戻るので、次の計算はそこに入った値から始まります。',
    rows: [
      [{ id: 'initial', label: '最初の x', detail: '10', code: true, tone: 'value' }],
      [{ id: 'add', label: '3 を足して x に戻す', detail: '10 + 3 → 13', code: true }],
      [{ id: 'subtract', label: '5 を引いて x に戻す', detail: '13 - 5 → 8', code: true }],
      [{ id: 'multiply', label: '2 を掛けて x に戻す', detail: '8 * 2 → 16', code: true }],
      [{ id: 'divide', label: '4 で割って x に戻す', detail: '16 / 4 → 4', code: true }],
      [{ id: 'modulo', label: '3 で割った余りを x に戻す', detail: '4 % 3 → 1', code: true, tone: 'success' }],
    ],
    edges: [['initial', 'add'], ['add', 'subtract'], ['subtract', 'multiply'], ['multiply', 'divide'], ['divide', 'modulo']],
  },
  standaloneChanges: {
    summary: '単独の n++ と n-- は同じ n に順に書き戻し、途中では 6、最後には元に戻った 5 が表示されます。',
    rows: [
      [{ id: 'start', label: '初めの n', detail: '5', code: true, tone: 'value' }],
      [{ id: 'increase', label: 'n++ で 1 増やして保存', detail: 'n ← 6', code: true }],
      [{ id: 'first', label: '増やした直後の表示', detail: '6', code: true, tone: 'success' }],
      [{ id: 'decrease', label: '保存していた 6 から 1 減らす', detail: 'n ← 5', code: true }],
      [{ id: 'second', label: '減らした直後の表示', detail: '5', code: true, tone: 'success' }],
    ],
    edges: [['start', 'increase'], ['increase', 'first'], ['first', 'decrease'], ['decrease', 'second']],
  },
  increment: {
    summary: '5 から増やすと a と c はどちらも 6 になり、後置では増やす前の 5、前置では増やした後の 6 が別の変数に入ります。',
    rows: [
      [
        { id: 'post', label: '後置', detail: 'a++', code: true },
        { id: 'pre', label: '前置', detail: '++c', code: true },
      ],
      [
        { id: 'a', label: 'a の初めの値', detail: '5', code: true, tone: 'value' },
        { id: 'c', label: 'c の初めの値', detail: '5', code: true, tone: 'value' },
      ],
      [
        { id: 'keep', label: '増やす前の値を取っておく', detail: '5', code: true },
        { id: 'increaseC', label: 'c を先に増やす', detail: 'c = 6', code: true },
      ],
      [
        { id: 'increaseA', label: 'a を増やす', detail: 'a = 6', code: true },
        { id: 'copyD', label: '増やした値を d に渡す', detail: 'd = 6', code: true },
      ],
      [
        { id: 'copyB', label: '取っておいた値を b に渡す', detail: 'b = 5', code: true },
        { id: 'preOut', label: '前置の後の二つの値', detail: 'c=6, d=6', code: true, tone: 'success' },
      ],
      [{ id: 'postOut', label: '後置の後の二つの値', detail: 'a=6, b=5', code: true, tone: 'success' }],
    ],
    edges: [['post', 'a'], ['pre', 'c'], ['a', 'keep'], ['c', 'increaseC'], ['keep', 'increaseA'],
      ['increaseC', 'copyD'], ['increaseA', 'copyB'], ['copyD', 'preOut'], ['copyB', 'postOut']],
  },
  numberOrder: {
    summary: '同じ 2、3、4 でも、かっこを付ける位置で最初にできる値が 12 から 5 に変わり、答えも変わります。',
    rows: [
      [
        { id: 'normal', label: 'かっこなし', detail: '2 + 3 * 4', code: true },
        { id: 'grouped', label: '足し算にかっこ', detail: '(2 + 3) * 4', code: true },
      ],
      [
        { id: 'firstMultiply', label: '掛け算が先', detail: '3 * 4 → 12', code: true, tone: 'value' },
        { id: 'firstAdd', label: 'かっこの中が先', detail: '2 + 3 → 5', code: true, tone: 'value' },
      ],
      [
        { id: 'thenAdd', label: '残っている足し算', detail: '2 + 12', code: true },
        { id: 'thenMultiply', label: '残っている掛け算', detail: '5 * 4', code: true },
      ],
      [
        { id: 'fourteen', label: '表示', detail: '14', code: true, tone: 'success' },
        { id: 'twenty', label: '表示', detail: '20', code: true, tone: 'success' },
      ],
    ],
    edges: [['normal', 'firstMultiply'], ['grouped', 'firstAdd'], ['firstMultiply', 'thenAdd'],
      ['firstAdd', 'thenMultiply'], ['thenAdd', 'fourteen'], ['thenMultiply', 'twenty']],
  },
  logicOrder: {
    summary: 'どちらの式も最初の比較は true ですが、最後に残る記号が || か && かで表示が変わります。',
    rows: [
      [{ id: 'sum', label: 'どちらも足し算から', detail: '1 + 1 → 2', code: true, tone: 'value' }],
      [{ id: 'compare', label: '左端の比較', detail: '2 == 2 → true', code: true }],
      [
        { id: 'orLast', label: 'r の外側は ||', detail: 'true || …', code: true },
        { id: 'orInside', label: 'r2 のかっこの中', detail: '(true || …) → true', code: true },
      ],
      [
        { id: 'skipRight', label: '|| の右を飛ばす', detail: '1 > 2 && false', code: true, tone: 'warning' },
        { id: 'andLast', label: 'かっこの結果と残りをつなぐ', detail: 'true && false', code: true },
      ],
      [
        { id: 'r', label: 'r の表示', detail: 'True', code: true, tone: 'success' },
        { id: 'r2', label: 'r2 の表示', detail: 'False', code: true, tone: 'success' },
      ],
    ],
    edges: [['sum', 'compare'], ['compare', 'orLast'], ['compare', 'orInside'], ['orLast', 'skipRight'],
      ['orInside', 'andLast'], ['skipRight', 'r'], ['andLast', 'r2']],
  },
  divisible: {
    summary: '4 で割った余りが 0 なら割り切れる、0 でなければ割り切れない、と余りを 0 と比べるだけで調べられます。',
    rows: [
      [
        { id: 'twelve', label: '4 個ずつ分ける 12 個', detail: '●●●● ●●●● ●●●●' },
        { id: 'fourteen', label: '4 個ずつ分ける 14 個', detail: '●●●● ●●●● ●●●● ●●' },
      ],
      [
        { id: 'zero', label: '余りは', detail: '12 % 4 → 0', code: true, tone: 'value' },
        { id: 'two', label: '余りは', detail: '14 % 4 → 2', code: true, tone: 'value' },
      ],
      [
        { id: 'compareZero', label: '0 と等しいか', detail: '0 == 0', code: true },
        { id: 'compareTwo', label: '0 と等しいか', detail: '2 == 0', code: true },
      ],
      [
        { id: 'yes', label: '割り切れる', detail: 'true', code: true, tone: 'success' },
        { id: 'no', label: '割り切れない', detail: 'false', code: true, tone: 'warning' },
      ],
    ],
    edges: [['twelve', 'zero'], ['fourteen', 'two'], ['zero', 'compareZero'], ['two', 'compareTwo'],
      ['compareZero', 'yes'], ['compareTwo', 'no']],
  },
  guardOrder: {
    summary: '0 でないかを左側で先に確かめれば割り算を省けますが、割り算を左側に書くと、確かめる前に 0 で割って止まります。',
    rows: [
      [
        { id: 'guard', label: '確認を左に書く', detail: 'divisor != 0 && …', code: true },
        { id: 'divide', label: '割り算を左に書く', detail: '10 / divisor > 1 && …', code: true },
      ],
      [
        { id: 'false', label: 'divisor は 0', detail: '0 != 0 → false', code: true, tone: 'value' },
        { id: 'zero', label: 'divisor は 0', detail: '10 / 0', code: true, tone: 'warning' },
      ],
      [
        { id: 'skip', label: '右側の割り算を省く' },
        { id: 'error', label: '計算を続けられない', detail: '例外', tone: 'warning' },
      ],
      [
        { id: 'next', label: '答えは false', detail: '次の文へ進む', tone: 'success' },
        { id: 'stop', label: 'プログラムが止まる', tone: 'warning' },
      ],
    ],
    edges: [['guard', 'false'], ['divide', 'zero'], ['false', 'skip'], ['zero', 'error'], ['skip', 'next'], ['error', 'stop']],
  },
} satisfies Record<string, ConceptDiagram>;
