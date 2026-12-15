// n = 0 は見本、n = 21 は開始判定です。
const blankAt = (n) => n > 0 && n < 21 && n % 5 === 4;
const sheet = (n) => Math.max(0, Math.min(3, Math.floor((n - 1) / 5)));
const slot = (n) => n === 0 ? 0 : (n - 1) % 5;
const arrayCode = (values) => `int[] a = [${values.join(', ')}];`;
const result = (code, answer, hint, why, extra = {}) => ({
  code, answer: String(answer), hint, why, ...extra,
});

export const sequence = [
  {
    id: 31,
    title: '配列の個数',
    page: 'control-flow/04-arrays',
    intro: '配列は値を順に並べる入れ物です。int[] a = [4, 9]; は整数を2個入れ、角かっこ内のコンマで値を区切ります。a.Length で個数を読めます。',
    make(n) {
      const count = 2 + (n % 4);
      const values = Array.from({ length: count }, (_, i) => n + 4 + i * 3);
      const hole = blankAt(n);
      return result(
        `${arrayCode(values)}\nConsole.WriteLine(a.${hole ? '□' : 'Length'});`,
        hole ? 'Length' : count,
        hole ? '配列の個数を読む名前は Length です。' : '角かっこ内にある値の個数を数えます。',
        `${values.join('、')}の${count}個が入っています。a.Length は${count}です。`,
        hole ? { out: String(count), choices: ['Length', 'Count', 'Size'] } : {},
      );
    },
  },
  {
    id: 32,
    title: '番号で値を読む',
    page: 'control-flow/04-arrays',
    intro: 'a[番号] で配列の値を1個読めます。番号は0から始まり、a[0] は先頭、a[1] は2個目です。',
    make(n) {
      const values = [n + 3, n + 8, n + 15];
      const index = (n + sheet(n)) % 3;
      const hole = blankAt(n);
      return result(
        `${arrayCode(values)}\nConsole.WriteLine(a[${hole ? '□' : index}]);`,
        hole ? index : values[index],
        '先頭に0、次に1と番号を付けてみます。',
        `番号${index}は${index + 1}個目です。その値は${values[index]}です。`,
        hole ? { out: String(values[index]) } : {},
      );
    },
  },
  {
    id: 33,
    title: '配列の値を変える',
    page: 'control-flow/04-arrays',
    intro: 'a[1] = 7; と書くと、番号1の値だけを7に変えます。ほかの番号の値と配列の個数は変わりません。',
    make(n) {
      const values = [n + 2, n + 6, n + 11];
      const index = n % 3;
      const value = 3 * n % 23 + 17;
      const hole = blankAt(n);
      return result(
        `${arrayCode(values)}\na[${index}] = ${hole ? '□' : value};\nConsole.WriteLine(a[${index}]);`,
        value,
        '表示する番号と、値を変える番号を見比べます。',
        `番号${index}の値を${values[index]}から${value}に変えます。同じ番号を読むので${value}と表示します。`,
        hole ? { out: String(value) } : {},
      );
    },
  },
  {
    id: 34,
    title: '順に足して合計する',
    page: 'control-flow/04-arrays',
    intro: 'foreach (int item in a) は、配列aの値を先頭から1個ずつitemに入れます。波かっこ内を値の個数だけ繰り返すので、合計を求められます。',
    make(n) {
      const values = [n + 4, n + 7, n + 12].slice(0, 2 + (n % 2));
      const total = values.reduce((a, b) => a + b, 0);
      const hole = blankAt(n);
      return result(
        `${arrayCode(values)}\nint sum = 0;\nforeach (int item in a)\n{\n    sum = sum + ${hole ? '□' : 'item'};\n}\nConsole.WriteLine(sum);`,
        hole ? 'item' : total,
        '取り出した1個の値を合計に足します。個数を足すわけではありません。',
        `sumは0から始まり、${values.join('、')}を順に足します。合計は${total}です。`,
        hole ? { out: String(total), choices: ['item', 'sum', 'a.Length'] } : {},
      );
    },
  },
  {
    id: 35,
    title: '番号を動かして合計する',
    page: 'control-flow/04-arrays',
    intro: 'forで番号iを0から増やすと、a[i] を順に読めます。i++ で i に1を足します。条件を i < a.Length にすると、最後の番号まで読んで止まります。',
    make(n) {
      const values = [n + 2, n + 5, n + 9];
      const total = values.reduce((a, b) => a + b, 0);
      const hole = blankAt(n);
      return result(
        `${arrayCode(values)}\nint sum = 0;\nfor (int i = 0; i < a.Length; i++)\n{\n    sum = sum + a[${hole ? '□' : 'i'}];\n}\nConsole.WriteLine(sum);`,
        hole ? 'i' : total,
        '毎回変わる番号を使うと、すべての値を1回ずつ読めます。',
        `a[0]、a[1]、a[2]の順に${values.join('、')}を足します。合計は${total}です。`,
        hole ? { out: String(total), choices: ['i', '0', '1'] } : {},
      );
    },
  },
  {
    id: 36,
    title: '整数を返す処理',
    page: 'control-flow/06-methods',
    intro: 'int Read() { return 4; } は、Readという名前で整数を返す処理です。return は値を呼んだ場所に返して処理を終えます。Read() と書くと中の処理を呼びます。',
    make(n) {
      const value = n + 3;
      const hole = blankAt(n);
      return result(
        `int Read()\n{\n    int value = ${value};\n    return ${hole ? '□' : 'value'};\n}\nConsole.WriteLine(Read());`,
        hole ? 'value' : value,
        '処理の中の変数に整数を入れてから、その整数を返します。',
        `Read()を呼ぶとreturnで${value}が返ります。その${value}を表示します。`,
        hole ? { out: String(value), choices: ['value', '0', '1'] } : {},
      );
    },
  },
  {
    id: 37,
    title: '同じ処理をもう一度呼ぶ',
    page: 'control-flow/06-methods',
    intro: 'Read() は書いた回数だけ呼べます。返った整数を変数に入れたり、足し算に使ったりできます。',
    make(n) {
      const value = n + 2;
      const extra = 1 + (n % 4);
      const hole = blankAt(n);
      return result(
        `int Read()\n{\n    return ${value};\n}\nint first = Read();\nint second = ${hole ? '□' : 'Read()'};\nConsole.WriteLine(first + second + ${extra});`,
        hole ? 'Read()' : value * 2 + extra,
        '名前の後の丸かっこまで書くと、その処理を呼べます。',
        `2回とも${value}が返ります。${value} + ${value} + ${extra}で${value * 2 + extra}です。`,
        hole ? { out: String(value * 2 + extra), choices: ['Read()', 'Read', 'Read[]'] } : {},
      );
    },
  },
  {
    id: 38,
    title: '整数を渡して呼ぶ',
    page: 'control-flow/06-methods',
    intro: 'int Add(int x) のxは、呼ぶ側から受け取る整数です。Add(3) ならxに3が入ります。丸かっこ内で渡す値を引数と呼びます。',
    make(n) {
      const value = n + 2;
      const add = 2 + (n % 4);
      const hole = blankAt(n);
      return result(
        `int Add(int x)\n{\n    return x + ${add};\n}\nConsole.WriteLine(Add(${hole ? '□' : value}));`,
        hole ? value : value + add,
        '渡した値がxに入り、その後で足し算をします。',
        `xに${value}が入ります。${value} + ${add}を返すので${value + add}です。`,
        hole ? { out: String(value + add) } : {},
      );
    },
  },
  {
    id: 39,
    title: '整数を2個渡す',
    page: 'control-flow/06-methods',
    intro: 'int Total(int x, int y) は整数を2個受け取ります。コンマで区切ってTotal(3, 4) と呼ぶと、順にxへ3、yへ4が入ります。',
    make(n) {
      const x = n + 2;
      const y = 2 + (n % 5);
      const hole = blankAt(n);
      return result(
        `int Total(int x, int y)\n{\n    int sum = x + y;\n    return sum;\n}\nConsole.WriteLine(Total(${x}, ${hole ? '□' : y}));`,
        hole ? y : x + y,
        '1個目はx、2個目はyに入ります。受け取る順を確かめます。',
        `xは${x}、yは${y}です。sumに${x} + ${y}の${x + y}を入れて返します。`,
        hole ? { out: String(x + y) } : {},
      );
    },
  },
  {
    id: 40,
    title: '返す値を条件で決める',
    page: 'control-flow/06-methods',
    intro: '名前を付けた処理の中でもifを使えます。returnを実行すると、その後の行には進みません。受け取った値で、どのreturnに進むかをたどります。',
    make(n) {
      const limit = n + 6;
      const x = limit + (slot(n) % 2 === 0 ? -2 : 1);
      const add = 2 + (n % 3);
      const value = x >= limit ? x + add : x;
      const hole = blankAt(n);
      return result(
        `int Adjust(int x)\n{\n    if (x >= ${limit})\n    {\n        return x + ${hole ? '□' : add};\n    }\n    return x;\n}\nConsole.WriteLine(Adjust(${hole ? limit + 1 : x}));`,
        hole ? add : value,
        'まずifの条件を確かめます。最初に通ったreturnで処理が終わります。',
        hole || x >= limit
          ? `xは${hole ? limit + 1 : x}で、${limit}以上です。${add}を足した${(hole ? limit + 1 : x) + add}を返します。`
          : `xは${x}で、${limit}以上ではありません。ifの中に入らず、最後のreturnで${x}を返します。`,
        hole ? { out: String(limit + 1 + add) } : {},
      );
    },
  },
];
