const collectionsPage = 'control-flow/05-collections';
const classesPage = 'oop/01-classes';

// 各シートの3問目を空欄にし、見本と開始判定は出力予測にします。
const isBlank = n => n > 0 && n < 21 && n % 5 === 3;
const numbers = n => {
  const length = [2, 1, 3, 2, 5, 4, 3, 2, 4, 1, 5, 2, 5, 1, 4, 3, 4, 1, 5, 3, 2, 4][n];
  return Array.from({ length }, (_, i) => 30 + n + i * 2);
};

export const objects = [
  {
    id: 41,
    title: 'リストの個数',
    page: collectionsPage,
    intro: 'List<int> は整数を並べるリストです。配列と同じ [ ] に値を並べて作れます。a.Count は a に入っている値の個数です。',
    make(n) {
      const values = numbers(n);
      const blank = isBlank(n);
      return {
        code: `List<int> a = [${values.join(', ')}];\nConsole.WriteLine(a.${blank ? '□' : 'Count'});`,
        answer: blank ? 'Count' : String(values.length),
        ...(blank ? { out: String(values.length), choices: ['Count', 'Length', 'Count + 1'] } : {}),
        hint: blank ? '配列は Length、リストは Count で個数を読みます。' : 'リストに並んでいる値の個数を数えます。',
        why: `${values.length}個の整数を入れています。リストの個数を読む Count は ${values.length} です。`,
      };
    },
  },
  {
    id: 42,
    title: '末尾に追加',
    page: collectionsPage,
    intro: 'a.Add(値) は、リスト a の末尾に値を1個追加します。例えば a.Add(8); で個数が1増えます。a[0] が先頭で、追加した値は追加前の個数と同じ番号に入ります。',
    make(n) {
      const values = numbers((n + 6) % 22);
      const added = 80 + n;
      if (isBlank(n)) {
        return {
          code: `List<int> a = [${values.join(', ')}];\na.Add(${added});\nConsole.WriteLine(a[□]);`,
          answer: String(values.length), out: String(added),
          hint: '先頭を0番として、追加した値まで数えます。',
          why: `最初は${values.length}個。末尾に ${added} を足すと、番号は ${values.length} です。`,
        };
      }
      return {
        code: `List<int> a = [${values.join(', ')}];\na.Add(${added});\nConsole.WriteLine(a.Count);`,
        answer: String(values.length + 1),
        hint: '末尾に1個加えると、元の個数はどう変わりますか。',
        why: `${values.length}個に ${added} を1個加えます。個数は ${values.length + 1} になります。`,
      };
    },
  },
  {
    id: 43,
    title: '位置を指定して削除',
    page: collectionsPage,
    intro: 'a.RemoveAt(位置) は、その位置の値を1個取り除きます。配列と同じく、先頭の位置は0です。RemoveAt(0) なら先頭を取り除きます。',
    make(n) {
      const values = numbers((n + 12) % 22);
      const index = n % values.length;
      const blank = isBlank(n);
      return {
        code: `List<int> a = [${values.join(', ')}];\na.${blank ? '□' : 'RemoveAt'}(${index});\nConsole.WriteLine(a.Count);`,
        answer: blank ? 'RemoveAt' : String(values.length - 1),
        ...(blank ? { out: String(values.length - 1), choices: ['Add', 'RemoveAt'] } : {}),
        hint: '位置は消す場所を決めます。消える値は何個でしょうか。',
        why: `位置 ${index} の値 ${values[index]} を1個取り除きます。${values.length}個から ${values.length - 1}個になります。`,
      };
    },
  },
  {
    id: 44,
    title: '名前で値を探す',
    page: collectionsPage,
    intro: 'Dictionary<string, int> は、名前と整数を組にする辞書で、new() { … } で作ります。名前をキーと呼び、["red"] = 4 なら red に4を結び付けます。a["red"] でその値を読めます。',
    make(n) {
      const red = n + 4;
      const blue = n + 29;
      const key = n % 2 === 0 ? 'red' : 'blue';
      const answer = key === 'red' ? red : blue;
      const blank = isBlank(n);
      return {
        code: `Dictionary<string, int> a = new()\n{\n    ["red"] = ${red},\n    ["blue"] = ${blue}\n};\nConsole.WriteLine(a[${blank ? '□' : `"${key}"`}]);`,
        answer: blank ? `"${key}"` : String(answer),
        ...(blank ? { out: String(answer), choices: ['"blue"', '"red"'] } : {}),
        hint: '角かっこの中の名前と同じ名前の行を探します。',
        why: `${key} に結び付いている値は ${answer} です。その値を表示します。`,
      };
    },
  },
  {
    id: 45,
    title: '辞書の値を変える',
    page: collectionsPage,
    intro: 'a["red"] = 8; と書くと、辞書の red の値を8に変えます。他の名前の値はそのままです。',
    make(n) {
      const before = n + 5;
      const after = 7 * n % 23 + 28;
      const other = n + 40;
      const blank = isBlank(n);
      return {
        code: `Dictionary<string, int> a = new()\n{\n    ["red"] = ${before},\n    ["blue"] = ${other}\n};\na["red"] = ${blank ? '□' : after};\nConsole.WriteLine(a["red"]);`,
        answer: String(after),
        ...(blank ? { out: String(after) } : {}),
        hint: 'red に最後に入れた値を確かめます。',
        why: `red の値を ${before} から ${after} に変えます。最後に表示する値は ${after} です。`,
      };
    },
  },
  {
    id: 46,
    title: 'クラスから作る',
    page: classesPage,
    intro: 'class Box は Box という設計図を作り、new Box() はその実物を1つ作ります。実物をオブジェクトと呼びます。public int Value は外から読める整数の置き場所（フィールド）で、b.Value で読みます。',
    make(n) {
      const value = 7 * n % 23 + 6;
      const blank = isBlank(n);
      const name = blank ? `box${n}` : 'b';
      return {
        code: `Box ${name} = new Box();\nConsole.WriteLine(${name}.Value);\n\nclass Box\n{\n    public int Value = ${blank ? '□' : value};\n}`,
        answer: String(value),
        ...(blank ? { out: String(value) } : {}),
        hint: '設計図で Value に入れている整数を見ます。',
        why: `作った Box の Value には ${value} が入っています。${name}.Value は ${value} です。`,
      };
    },
  },
  {
    id: 47,
    title: '中の値を変える',
    page: classesPage,
    intro: 'b.Value = 8; は、作ったオブジェクト b の Value を8に変えます。普通の変数と同じように、新しい値を代入します。',
    make(n) {
      const before = n + 3;
      const after = 5 * n % 23 + 26;
      const blank = isBlank(n);
      return {
        code: `Box b = new Box();\nb.Value = ${blank ? '□' : after};\nConsole.WriteLine(b.Value);\n\nclass Box\n{\n    public int Value = ${before};\n}`,
        answer: String(after),
        ...(blank ? { out: String(after) } : {}),
        hint: '最初の値より後に、Value に何を入れていますか。',
        why: `Value は初め ${before} ですが、${after} に変えています。表示は ${after} です。`,
      };
    },
  },
  {
    id: 48,
    title: '中の処理を呼ぶ',
    page: classesPage,
    intro: 'クラス内の処理をメソッドと呼びます。public int Read() は外から呼べて整数を返す処理です。b.Read() で実行し、return Value; で b の Value を返します。',
    make(n) {
      const value = n + 9;
      const blank = isBlank(n);
      return {
        code: `Box b = new Box();\nConsole.WriteLine(b.Read());\n\nclass Box\n{\n    public int Value = ${value};\n\n    public int Read()\n    {\n        return ${blank ? '□' : 'Value'};\n    }\n}`,
        answer: blank ? 'Value' : String(value),
        ...(blank ? { out: String(value), choices: ['Value', 'Value + 1', 'Value - 1'] } : {}),
        hint: 'Read の return が、どの整数を返すか確かめます。',
        why: `b の Value は ${value} です。Read はその値を返すので、${value} を表示します。`,
      };
    },
  },
  {
    id: 49,
    title: '処理で値を増やす',
    page: classesPage,
    intro: 'メソッドから同じオブジェクトのフィールドを変えられます。Value = Value + 1; なら1増えます。続く return Value; は増えた後の値を返します。',
    make(n) {
      const value = n + 7;
      const step = 1 + n % 4;
      const blank = isBlank(n);
      return {
        code: `Box b = new Box();\nConsole.WriteLine(b.Increase());\n\nclass Box\n{\n    public int Value = ${value};\n\n    public int Increase()\n    {\n        Value = Value + ${blank ? '□' : step};\n        return Value;\n    }\n}`,
        answer: String(blank ? step : value + step),
        ...(blank ? { out: String(value + step) } : {}),
        hint: '元の Value に足す量と、足した後の値を分けて考えます。',
        why: `${value} に ${step} を足して ${value + step} にします。Increase は ${value + step} を返します。`,
      };
    },
  },
  {
    id: 50,
    title: '2つを区別する',
    page: classesPage,
    intro: 'new Box() を2回書くと、別々のオブジェクトができます。a.Value と b.Value は別の置き場所です。一方を変えても、もう一方の値は変わりません。',
    make(n) {
      const first = n + 4;
      const second = n + 31;
      const name = n % 2 === 0 ? 'a' : 'b';
      const value = name === 'a' ? first : second;
      const blank = isBlank(n);
      return {
        code: `Box a = new Box();\nBox b = new Box();\na.Value = ${first};\nb.Value = ${second};\nConsole.WriteLine(${blank ? '□' : name}.Value);\n\nclass Box\n{\n    public int Value = 0;\n}`,
        answer: blank ? name : String(value),
        ...(blank ? { out: String(value), choices: ['a', 'b', 'new Box()'] } : {}),
        hint: '表示する名前が指すほうの Value だけを見ます。',
        why: `a.Value は ${first}、b.Value は ${second} です。${name}.Value なので ${value} を表示します。`,
      };
    },
  },
];
