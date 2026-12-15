// n=0 は見本、n=1〜20 は5問ずつの練習、n=21 は開始判定です。
const words = [
  'ねこ', 'うさぎ', 'とり', 'ひまわり', 'うみ', 'かたつむり',
  'そら', 'たぬき', 'やま', 'たんぽぽ', 'あめ', 'すずらん',
  'つき', 'あさがお', 'ほし', 'どんぐり', 'くも',
  'さくら', 'ゆき', 'まつぼっくり', 'はな', 'たいよう',
];
const quote = (text) => `"${text}"`;
const isHole = (n) => n > 0 && n < 21 && [1, 4].includes((n - 1) % 5);
const predict = (code, answer, hint, why) => ({ code, answer: String(answer), hint, why });
const fill = (code, answer, out, hint, why, choices) => ({
  ...predict(code, answer, hint, why), out: String(out),
  ...(choices ? { choices } : {}),
});
const mathPage = 'get-started/06-operators';
const variablePage = 'get-started/04-variables-and-types';
const stringPage = 'get-started/05-strings';

export const basics = [
  {
    id: 1,
    title: '数字を表示する',
    page: 'get-started/03-hello-world',
    intro: 'Console.WriteLine で、丸かっこの中の数を表示します。',
    make(n) {
      const a = [4, 7, 2, 9, 15, 30, 3, 8, 0, 42, 18, 6, 1, 80, 17, 52, 5, 10, 37, 54, 91, 13][n];
      return predict(`Console.WriteLine(${a});`, a,
        'かっこの中にある数字を読みましょう。',
        `かっこの中の ${a} を、そのまま1行に表示します。最後の ; は命令の終わりの印です。`);
    },
  },
  {
    id: 2,
    title: '足した数を表示する',
    page: mathPage,
    intro: '数字の間の + は足し算です。Console.WriteLine(2 + 3); は、足した結果の 5 を表示します。',
    make(n) {
      const a = n + 2, b = 1 + n % 5, out = a + b;
      const why = `${a} に ${b} を足すと ${out} です。計算した結果を表示します。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${a} + □);`, b, out,
          '表示したい数から、すでに書かれた数を引きましょう。', why)
        : predict(`Console.WriteLine(${a} + ${b});`, out,
          'かっこの中の足し算を先にしましょう。', why);
    },
  },
  {
    id: 3,
    title: '引いた数を表示する',
    page: mathPage,
    intro: '数字の間の - は引き算です。Console.WriteLine(7 - 2); は、残った数の 5 を表示します。',
    make(n) {
      const a = n + 8, b = 1 + (n * 3 % 7), out = a - b;
      const why = `${a} から ${b} を引くと ${out} です。この結果を表示します。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${a} - □);`, b, out,
          'もとの数と、表示したい数の差を考えましょう。', why)
        : predict(`Console.WriteLine(${a} - ${b});`, out,
          '左の数から右の数を引きましょう。', why);
    },
  },
  {
    id: 4,
    title: '掛けた数を表示する',
    page: mathPage,
    intro: '掛け算の記号は * です。Console.WriteLine(3 * 2); は、3 を2倍した 6 を表示します。',
    make(n) {
      const a = n + 2, b = 2 + n % 4, out = a * b;
      const why = `${a} を ${b} 倍すると ${out} です。* で掛けた結果を表示します。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${a} * □);`, b, out,
          '左の数を何倍すれば、表示したい数になるか考えましょう。', why)
        : predict(`Console.WriteLine(${a} * ${b});`, out,
          '* を掛け算の記号として読みましょう。', why);
    },
  },
  {
    id: 5,
    title: '整数で割る',
    page: mathPage,
    intro: '割り算には / を使います。整数どうしの割り算では、小数部分を取り除きます。7 / 2 の結果は 3 です。',
    make(n) {
      const b = 2 + n % 3, a = n + 7, out = Math.floor(a / b);
      const why = `${a} を ${b} で割ると、整数部分は ${out}、余りは ${a % b} です。整数どうしの / では ${out} を表示します。`;
      // 除数の穴は余りによって別解が生じるため、記号だけを補います。
      return isHole(n)
        ? fill(`Console.WriteLine(${a} □ ${b});`, '/', out,
          '整数の割り算に使う記号を選びましょう。', why, ['/', '+', '*'])
        : predict(`Console.WriteLine(${a} / ${b});`, out,
          '何組に分けられるか数え、小数部分は残しません。', why);
    },
  },
  {
    id: 6,
    title: '整数に名前を付ける',
    page: variablePage,
    intro: '変数は、値を入れて名前で使う場所です。int count = 4; は、整数を入れる count を作り、4 を入れます。次の行から count でその値を使えます。',
    make(n) {
      const a = n + 3, start = `int count = ${a};\n`;
      const why = `count に ${a} を入れています。count の値を表示するので、出力は ${a} です。`;
      return isHole(n)
        ? fill(`${start}Console.WriteLine(□);`, 'count', a,
          '値を入れた場所の名前を、かっこの中に書きます。', why,
          ['count', '1', '0'])
        : predict(`${start}Console.WriteLine(count);`, a,
          'count に入れた値を、最初の行で確かめましょう。', why);
    },
  },
  {
    id: 7,
    title: '同じ変数をもう一度使う',
    page: variablePage,
    intro: '変数の名前は、同じ計算の中で何度でも使えます。int count = 3; のあとなら、count + count は 3 + 3 です。読むだけでは値は減りません。',
    make(n) {
      const a = n + 2, start = `int count = ${a};\n`, out = a + a;
      const why = `2か所の count は、どちらも ${a} です。${a} + ${a} を計算し、${out} を表示します。`;
      return isHole(n)
        ? fill(`${start}Console.WriteLine(count + □);`, 'count', out,
          '同じ値をもう一度使うには、どの名前を書きますか。', why,
          ['count', '0', '1'])
        : predict(`${start}Console.WriteLine(count + count);`, out,
          '2か所の名前を、それぞれ入っている数に置き換えましょう。', why);
    },
  },
  {
    id: 8,
    title: '変数の値を更新する',
    page: variablePage,
    intro: '作った変数には、新しい値を入れ直せます。count = count + 2; は、今の count に2を足してから、結果を count に入れます。= は「右の値を左に入れる」という意味です。',
    make(n) {
      const a = n + 3, b = 1 + n % 5, out = a + b;
      const why = `最初の count は ${a} です。${a} + ${b} の結果 ${out} を入れ直してから表示します。`;
      return isHole(n)
        ? fill(`int count = ${a};\ncount = count + □;\nConsole.WriteLine(count);`, b, out,
          '最初の値から、表示したい値までいくつ増えるか考えましょう。', why)
        : predict(`int count = ${a};\ncount = count + ${b};\nConsole.WriteLine(count);`, out,
          '上から順に読み、2行目で値を入れ直しましょう。', why);
    },
  },
  {
    id: 9,
    title: '別の変数へ値を写す',
    page: variablePage,
    intro: 'int saved = count; は、その時の count の値を saved に写します。あとで count を変えても、saved の整数は変わりません。',
    make(n) {
      const a = n + 3, b = a + 2, start = `int count = ${a};\nint saved = count;\ncount = ${b};\n`;
      const why = `saved に写した時の count は ${a} です。count を ${b} に変えても、saved は ${a} のままです。`;
      return isHole(n)
        ? fill(`${start}Console.WriteLine(□);`, 'saved', a,
          '変更する前の数を写しておいた名前を探しましょう。', why,
          ['saved', 'count', '0'])
        : predict(`${start}Console.WriteLine(saved);`, a,
          '値を写した行と、そのあとの変更を分けて読みましょう。', why);
    },
  },
  {
    id: 10,
    title: '2つの変数で計算する',
    page: variablePage,
    intro: '別々の変数に入れた値を、1つの計算に使えます。left + right では、それぞれの名前に入っている整数を足します。',
    make(n) {
      const a = n + 2, b = 1 + n % 5, out = a + b;
      const start = `int left = ${a};\nint right = ${b};\n`;
      const why = `left は ${a}、right は ${b} です。2つを足すので ${out} を表示します。`;
      return isHole(n)
        ? fill(`${start}Console.WriteLine(left + □);`, 'right', out,
          'left に、もう一方の変数の値を足しましょう。', why,
          ['right', 'left', '0'])
        : predict(`${start}Console.WriteLine(left + right);`, out,
          'それぞれの名前に入っている値を確かめましょう。', why);
    },
  },
  {
    id: 11,
    title: '文字を表示する',
    page: stringPage,
    intro: '文字の並びを「文字列」と呼び、" と " で囲みます。Console.WriteLine("ねこ"); は、ねこ と表示します。囲むための " 自体は表示しません。',
    make(n) {
      const word = words[n];
      return predict(`Console.WriteLine(${quote(word)});`, word,
        '引用符の内側だけを読みましょう。',
        `" の内側は ${word} です。囲む記号を除いた文字だけを表示します。`);
    },
  },
  {
    id: 12,
    title: '文字列をつなぐ',
    page: stringPage,
    intro: '文字列どうしの + は、左から順につなぐ印です。"あか" + "いろ" は、あかいろ になります。間に空白は入りません。',
    make(n) {
      const word = words[n], end = n % 2 ? 'さん' : 'です', out = word + end;
      const why = `${word} のあとに ${end} をつなぐので、${out} になります。+ 自体は表示しません。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${quote(word)} + □);`, quote(end), out,
          '後ろにつなぐ文字を、引用符で囲んだ選択肢から選びましょう。', why,
          [quote(end), quote('まで'), quote('だけ')])
        : predict(`Console.WriteLine(${quote(word)} + ${quote(end)});`, out,
          '左の文字列のあとに、右の文字列を続けましょう。', why);
    },
  },
  {
    id: 13,
    title: '文字列に数をつなぐ',
    page: stringPage,
    intro: '文字列のあとに + で整数をつなぐと、その数を文字として続けます。"箱" + 3 は、箱3 になります。',
    make(n) {
      const word = words[n], a = n + 2, out = word + a;
      const why = `${word} のあとに、数 ${a} を文字としてつなぎます。出力は ${out} です。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${quote(word)} + □);`, a, out,
          '文字のあとに続けたい数を書きましょう。', why)
        : predict(`Console.WriteLine(${quote(word)} + ${a});`, out,
          '文字列を先に読み、そのあとに数の文字を続けましょう。', why);
    },
  },
  {
    id: 14,
    title: '文字列に値を埋め込む',
    page: stringPage,
    intro: '" の前に $ を付けると、文字列の { } に値を埋め込めます。count が3なら、$"箱{count}" は 箱3 になります。{ } は表示しません。',
    make(n) {
      const a = n + 2, start = `int count = ${a};\n`, out = `箱${a}`;
      const why = `count の値は ${a} です。{count} をその値で置き換えるので、${out} と表示します。`;
      return isHole(n)
        ? fill(`${start}Console.WriteLine($"箱{□}");`, 'count', out,
          '{ } の中に、値を取り出したい変数の名前を書きましょう。', why,
          ['count', '0', '1'])
        : predict(`${start}Console.WriteLine($"箱{count}");`, out,
          '{ } の中の名前を、その変数の値に置き換えましょう。', why);
    },
  },
  {
    id: 15,
    title: '文字列の長さを数える',
    page: stringPage,
    intro: '文字列のあとに .Length を付けると、長さを整数で取り出せます。"ねこ".Length は 2 です。ここでは、ひらがなの文字を1つずつ数えましょう。',
    make(n) {
      const word = words[n], out = word.length;
      const why = `${word} は、${[...word].join('・')} の ${out} 文字です。.Length で取り出した ${out} を表示します。`;
      return isHole(n)
        ? fill(`Console.WriteLine(${quote(word)}.□);`, 'Length', out,
          '文字列の長さを取り出す名前を選びましょう。大文字と小文字も確かめます。', why,
          ['Length', 'length', 'Count'])
        : predict(`Console.WriteLine(${quote(word)}.Length);`, out,
          '引用符を除き、ひらがなを1つずつ数えましょう。', why);
    },
  },
];
