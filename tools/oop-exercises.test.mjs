// 「オブジェクト指向」の演習 45 問(`code/oop/**/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは必ず不合格、解答と別の正しい書き方は合格になることを確かめる。
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { gradeOutput, normalizeOutput } from '../src/lib/grading.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const codeRoot = path.join(root, 'code/oop');
const docsRoot = path.join(root, 'src/content/docs/oop');
// 答案を決まった場所に書くと、2 回目からは前回のビルドが使われて速い。
const workspace = path.join(root, 'node_modules/.cache/oop-exercises');
const concurrency = Math.min(availableParallelism(), 8);
/** 演習の id の、番号より前の部分。学習の記録に残るので、変えない。 */
const idPrefixes = {
  '01-classes': 'oop-classes-',
  '02-constructors': 'oop-ctors-',
  '03-properties': 'oop-props-',
  '04-static': 'oop-static-',
  '05-inheritance': 'oop-inherit-',
  '06-polymorphism': 'oop06-ex',
  '07-interfaces': 'oop07-ex',
  '08-generics': 'oop08-ex',
  '09-namespaces': 'oop09-ex',
};
const lessons = Object.keys(idPrefixes);
const exercises = lessons.flatMap((lesson) => [1, 2, 3, 4, 5].map((number) => `${lesson}/ex${number}`));

/**
 * 解答を書き換えて、別の答案を作る。`[元の文字列, 新しい文字列]` を順に当てる。
 * 見つかった場所をすべて置き換える。
 */
function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.ok(source.includes(from), `解答に「${from}」がありません。`);
    return source.replaceAll(from, () => to);
  }, solution);
}

/** 書き換えても解答と同じなら、何も確かめていないので止める。 */
function rewriteAnswer(solution, edits) {
  const rewritten = rewrite(solution, edits);
  assert.notEqual(rewritten, solution, '書き換えた答案が、解答と同じです。');
  return rewritten;
}

/**
 * 名前: 置き換えの一覧。1 組だけのときも配列の配列で書く。
 * private・init・required・abstract の書き忘れは、出力には表れないので、下の compileErrors で確かめる。
 */
const mistakes = {
  '01-classes/ex1': {
    '足した': [['Width * Height', 'Width + Height']],
    '幅だけを使った': [['Width * Height', 'Width * Width']],
    '高さだけを使った': [['Width * Height', 'Height * Height']],
    '周りの長さを求めた': [['Width * Height', '(Width + Height) * 2']],
    'いつも 12': [['Width * Height', '12']],
    '高さをいつも 3 とした': [['Width * Height', 'Width * 3']],
    '三角形の面積にした': [['Width * Height', 'Width * Height / 2']],
  },
  '01-classes/ex2': {
    'ちょうど同じ金額も断った': [['amount > Balance', 'amount >= Balance']],
    '1 円の不足を見落とした': [['amount > Balance', 'amount > Balance + 1']],
    '残高を調べない': [['amount > Balance', 'false']],
    'いつも断った': [['amount > Balance', 'true']],
    '断ったあとで引いてしまった': [['            return;\n', '']],
    '断ったときに何も表示しない': [['            Console.WriteLine("残高不足");\n', '']],
    '足してしまった': [['Balance -= amount;', 'Balance += amount;']],
    '残高を支払い額に置き換えた': [['Balance -= amount;', 'Balance = amount;']],
    '引いていない': [['        Balance -= amount;\n', '']],
    'いつも 200 円引いた': [['Balance -= amount;', 'Balance -= 200;']],
    'いつも 600 円と比べた': [['amount > Balance', 'amount > 600']],
  },
  '01-classes/ex3': {
    'third が first と同じものを指す': [['Score third = new Score();', 'Score third = first;']],
    'third が second と同じものを指す': [['Score third = new Score();', 'Score third = second;']],
    'second まで新しく作った': [['Score second = first;', 'Score second = new Score();']],
    '値をいつも 99 と表示した': [['Score({Value})', 'Score(99)']],
    '値だけを返した': [['$"Score({Value})"', '$"{Value}"']],
    '波かっこの意味を生かしていない': [['$"Score({Value})"', '"Score(Value)"']],
    '上書きしていない': [['public override string ToString()', 'public string Show()']],
    '値を入れない': [['third.Value = 20;\n', '']],
  },
  '01-classes/ex4': {
    '1 に入れ直した': [['Stamps++;', 'Stamps = 1;']],
    '2 個ずつ増やした': [['Stamps++;', 'Stamps += 2;']],
    '増やさない': [['        Stamps++;\n', '']],
    '減らした': [['Stamps++;', 'Stamps--;']],
    '数を全員で 1 つにした': [['public int Stamps;', 'public static int Stamps;']],
    '名前をいつもアキにした': [['{Name}: ', 'アキ: ']],
    '数をいつも 3 にした': [['{Stamps} 個', '3 個']],
    '名前と数が逆': [['{Name}: {Stamps} 個', '{Stamps}: {Name} 個']],
  },
  '01-classes/ex5': {
    '渡す側を減らさない': [['    giver.Count -= count;\n', '']],
    '受け取る側を増やさない': [['    receiver.Count += count;\n', '']],
    '渡す側と受け取る側が逆': [['giver.Count -= count;', 'giver.Count += count;'], ['receiver.Count += count;', 'receiver.Count -= count;']],
    'いつも 4 個移した': [['-= count', '-= 4'], ['+= count', '+= 4']],
    '足さずに入れ直した': [['receiver.Count += count;', 'receiver.Count = count;']],
    '新しい箱に替えてから減らした': [['    giver.Count -= count;', '    giver = new Box { Count = giver.Count };\n    giver.Count -= count;']],
    '渡す側の残り全部を足した': [['receiver.Count += count;', 'receiver.Count += giver.Count;']],
    '棚とかばんを名指しで書き換えた': [['giver.Count -= count;', 'shelf.Count -= count;'], ['receiver.Count += count;', 'bag.Count += count;']],
  },

  '02-constructors/ex1': {
    '名前を保存しない': [['        Name = name;\n', '']],
    '年齢を保存しない': [['        Age = age;\n', '']],
    '名前をいつもタマにした': [['Name = name;', 'Name = "タマ";']],
    '年齢をいつも 3 にした': [['Age = age;', 'Age = 3;']],
    '年齢に 1 を足した': [['Age = age;', 'Age = age + 1;']],
    '代入の向きが逆': [['Name = name;', 'name = Name;'], ['Age = age;', 'age = Age;']],
    '0 歳を 1 歳にした': [['Age = age;', 'Age = Math.Max(age, 1);']],
  },
  '02-constructors/ex2': {
    '席数を 0 にした': [['this(eventName, price, 1)', 'this(eventName, price, 0)']],
    '席数を 2 にした': [['this(eventName, price, 1)', 'this(eventName, price, 2)']],
    '価格と席数が逆': [['this(eventName, price, 1)', 'this(eventName, 1, price)']],
    '価格をいつも 1200 円にした': [['this(eventName, price, 1)', 'this(eventName, 1200, 1)']],
    '渡された価格を使わない': [['this(eventName, price, 1)', 'this(eventName, 0, 1)']],
    '省いた価格を 1 円にした': [['this(eventName, 0)', 'this(eventName, 1)']],
    '名前を渡さない': [['this(eventName, 0)', 'this("", 0)']],
    '1 引数のほうだけ席数を 0 にした': [['this(eventName, 0)', 'this(eventName, 0, 0)']],
  },
  '02-constructors/ex3': {
    '足す前の合計を返した': [['        total += step;\n        return total;', '        int before = total;\n        total += step;\n        return before;']],
    '足さずに入れ直した': [['total += step;', 'total = step;']],
    '増やす量をいつも 5 にした': [['total += step;', 'total += 5;']],
    '1 ずつ増やした': [['total += step;', 'total++;']],
    '合計を全員で 1 つにした': [['    int total;', '    static int total;']],
    '増やす量を返した': [['return total;', 'return step;']],
    '最初の合計を step にした': [['    int total;', '    int total = step;']],
    '合計を残さない': [['        total += step;\n        return total;', '        return total + step;']],
  },
  '02-constructors/ex4': {
    'title だけ直した': [['this.pages = pages;', 'pages = pages;']],
    'pages だけ直した': [['this.title = title;', 'title = title;']],
    '向きを逆にした': [['this.title = title;', 'title = this.title;'], ['this.pages = pages;', 'pages = this.pages;']],
    '両側に this を付けた': [['this.title = title;', 'this.title = this.title;'], ['this.pages = pages;', 'this.pages = this.pages;']],
    'ページ数をいつも 240 にした': [['this.pages = pages;', 'this.pages = 240;']],
    'タイトルをいつも同じにした': [['this.title = title;', 'this.title = "夜の図書館";']],
  },
  '02-constructors/ex5': {
    '名前を保存しない': [['        Name = name;\n', '']],
    '名前をいつもお茶にした': [['Name = name;', 'Name = "お茶";']],
    'コーラの氷を指定しない': [['{ Size = "L", Ice = false }', '{ Size = "L" }']],
    'コーラの大きさを指定しない': [['{ Size = "L", Ice = false }', '{ Ice = false }']],
    '水も L にした': [['new Drink("水") { Ice = false }', 'new Drink("水") { Size = "L", Ice = false }']],
    '氷の初期値を変えた': [['public bool Ice = true;', 'public bool Ice = false;']],
    '大きさの初期値を変えた': [['public string Size = "M";', 'public string Size = "L";']],
    '氷の指定が逆': [['{ Size = "L", Ice = false }', '{ Size = "L", Ice = true }']],
  },

  '03-properties/ex1': {
    '姓と名が逆': [['{Last} {First}', '{First} {Last}']],
    '空白がない': [['{Last} {First}', '{Last}{First}']],
    '全角の空白にした': [['{Last} {First}', '{Last}　{First}']],
    '姓だけを返した': [['{Last} {First}', '{Last}']],
    '名をいつも花子にした': [['{Last} {First}', '{Last} 花子']],
    '姓をいつも鈴木にした': [['{Last} {First}', '鈴木 {First}']],
    '最初に読んだ氏名を覚えたままにした': [['    public string FullName => $"{Last} {First}";', '    private string full = "";\n\n    public string FullName\n    {\n        get\n        {\n            if (full == "")\n            {\n                full = $"{Last} {First}";\n            }\n            return full;\n        }\n    }']],
  },
  '03-properties/ex2': {
    '上の端だけを直した': [['Math.Clamp(value, 0, 100)', 'Math.Min(value, 100)']],
    '下の端だけを直した': [['Math.Clamp(value, 0, 100)', 'Math.Max(value, 0)']],
    '範囲外なら保存しない': [['set => field = Math.Clamp(value, 0, 100);', 'set\n        {\n            if (value >= 0 && value <= 100)\n            {\n                field = value;\n            }\n        }']],
    '下の端を 1 にした': [['Math.Clamp(value, 0, 100)', 'Math.Clamp(value, 1, 100)']],
    '上の端を 99 にした': [['Math.Clamp(value, 0, 100)', 'Math.Clamp(value, 0, 99)']],
    '今の値に足した': [['Math.Clamp(value, 0, 100)', 'Math.Clamp(field + value, 0, 100)']],
    '範囲外ならどちらの端でも 0 にした': [['Math.Clamp(value, 0, 100)', 'value > 100 ? 0 : Math.Max(value, 0)']],
  },
  '03-properties/ex3': {
    '税だけを返した': [['Price + Price / 10', 'Price / 10']],
    '100 で割った': [['Price + Price / 10', 'Price + Price / 100']],
    '10 円を足した': [['Price + Price / 10', 'Price + 10']],
    '税を足さない': [['Price + Price / 10', 'Price']],
    'いつも 220 円': [['Price + Price / 10', '220']],
    '1 円未満を切り上げた': [['Price + Price / 10', 'Price + (Price + 9) / 10']],
    '税率を 8% にした': [['Price + Price / 10', 'Price + Price * 8 / 100']],
    '先に 110 を掛けたので、2 億円で int の上限を超えた': [['Price + Price / 10', 'Price * 110 / 100']],
    // 200000009 * 11 は int の上限を超え、-209496719 になる。
    '先に 11 を掛けたので、2 億円で int の上限を超えた': [['Price + Price / 10', 'Price * 11 / 10']],
    // 200000009 * 1.1 = 220000009.9 を四捨五入すると 220000010 になり、1 円多い。
    '小数で掛けて四捨五入した': [['Price + Price / 10', '(int)Math.Round(Price * 1.1m)']],
  },
  '03-properties/ex4': {
    'ちょうど 10 L も断った': [['liters > 10 - water', 'liters >= 10 - water']],
    '今の量を足さずに調べた': [['liters > 10 - water', 'liters > 10']],
    '0 以下を調べない': [['liters <= 0 || ', '']],
    '0 を受け入れた': [['liters <= 0', 'liters < 0']],
    '上限を調べない': [[' || liters > 10 - water', '']],
    '断ったあとで足してしまった': [['            return;\n', '']],
    'あふれる分だけ捨てた': [['        if (liters <= 0 || liters > 10 - water)', '        if (liters > 10 - water)\n        {\n            liters = 10 - water;\n        }\n        if (liters <= 0)']],
    '足さずに入れ直した': [['water += liters;', 'water = liters;']],
    '断ったことを知らせない': [['            Console.WriteLine("入れられません");\n', '']],
    '両方の条件がそろったときだけ断った': [['liters <= 0 || liters', 'liters <= 0 && liters']],
    '足してから比べたので、大きな量で int の上限を超えた': [['liters > 10 - water', 'water + liters > 10']],
  },
  '03-properties/ex5': {
    'ちょうど 10 では上がらない': [['Exp >= 10', 'Exp > 10']],
    '1 回しか上がらない': [['while (Exp >= 10)', 'if (Exp >= 10)']],
    '余りを捨てた': [['Exp -= 10;', 'Exp = 0;']],
    'レベルを上げない': [['            Level++;\n', '']],
    'レベルを 0 から始めた': [['= 1;', '= 0;']],
    '経験値を足さずに入れ直した': [['Exp += amount;', 'Exp = amount;']],
    '渡された量だけで決めた': [['        while (Exp >= 10)\n        {\n            Exp -= 10;\n            Level++;\n        }', '        Level += amount / 10;\n        Exp = Exp % 10;']],
    '使った 10 を引かない': [['        while (Exp >= 10)\n        {\n            Exp -= 10;\n            Level++;\n        }', '        Level += Exp / 10;']],
  },

  '04-static/ex1': {
    '先に 9 / 5 を計算した': [['c * 9 / 5 + 32', 'c * (9 / 5) + 32']],
    '先に 5 で割った': [['c * 9 / 5 + 32', 'c / 5 * 9 + 32']],
    '32 を足さない': [['c * 9 / 5 + 32', 'c * 9 / 5']],
    '32 を足してから掛けた': [['c * 9 / 5 + 32', '(c + 32) * 9 / 5']],
    '9 と 5 が逆': [['c * 9 / 5 + 32', 'c * 5 / 9 + 32']],
    '華氏から摂氏へ変えた': [['c * 9 / 5 + 32', '(c - 32) * 5 / 9']],
    'マイナスを 0 度として扱った': [['c * 9', 'Math.Max(c, 0) * 9']],
  },
  '04-static/ex2': {
    '1 に入れ直した': [['Issued++;', 'Issued = 1;']],
    'いつも 3 にした': [['Issued++;', 'Issued = 3;']],
    '3 ずつ増やした': [['Issued++;', 'Issued += 3;']],
    '増やさない': [['        Issued++;\n', '']],
    '減らした': [['Issued++;', 'Issued--;']],
    '1 枚目を数えない': [['public static int Issued;', 'public static int Issued = -1;']],
  },
  '04-static/ex3': {
    '先に増やした': [['        Id = nextId;\n        nextId++;', '        nextId++;\n        Id = nextId;']],
    '次の番号を用意しない': [['        nextId++;\n', '']],
    '番号を決めない': [['        Id = nextId;\n', '']],
    '次の番号を注文ごとに持った': [['private static int nextId', 'private int nextId']],
    'いつも 1001 にした': [['Id = nextId;', 'Id = 1001;']],
    '読むたびに今の番号を返した': [['public int Id { get; }', 'public int Id => nextId;'], ['        Id = nextId;\n', '']],
    '2 ずつ増やした': [['nextId++;', 'nextId += 2;']],
  },
  '04-static/ex4': {
    'チームの点を一人ずつ持った': [['public static int TeamScore;', 'public int TeamScore;']],
    '自分の点まで全員で共有した': [['public int Score;', 'public static int Score;']],
    'チームの点に足さない': [['        TeamScore += point;\n', '']],
    '自分の点に足さない': [['        Score += point;\n', '']],
    'チームの点へ自分の合計を足した': [['TeamScore += point;', 'TeamScore += Score;']],
    'チームの点を、今の得点で入れ直した': [['TeamScore += point;', 'TeamScore = point;']],
    'チームの点を、自分の合計で入れ直した': [['TeamScore += point;', 'TeamScore = Score;']],
    '1 点ずつ足した': [['Score += point;\n        TeamScore += point;', 'Score++;\n        TeamScore++;']],
  },
  '04-static/ex5': {
    'いつも左を返した': [['x.Area() >= y.Area() ? x : y', 'x']],
    'いつも右を返した': [['x.Area() >= y.Area() ? x : y', 'y']],
    '同じ広さで右を返した': [['x.Area() >= y.Area()', 'x.Area() > y.Area()']],
    '狭いほうを返した': [['? x : y', '? y : x']],
    '幅だけを比べた': [['x.Area() >= y.Area()', 'x.Width >= y.Width']],
    '奥行きだけを比べた': [['x.Area() >= y.Area()', 'x.Depth >= y.Depth']],
    '周りの長さを比べた': [['x.Area() >= y.Area()', 'x.Width + x.Depth >= y.Width + y.Depth']],
  },

  '05-inheritance/ex1': {
    '名前をいつもタマにした': [['{Name}: ニャー', 'タマ: ニャー']],
    '名前を表示しない': [['{Name}: ニャー', 'ニャー']],
    'Cat にも Name を書いた': [['    public void Meow()', '    public new string Name = "";\n\n    public void Meow()']],
    '紹介を繰り返した': [['        Console.WriteLine($"{Name}: ニャー");', '        Introduce();']],
    'コロンの後ろに空白がない': [['{Name}: ニャー', '{Name}:ニャー']],
  },
  '05-inheritance/ex2': {
    '名前を渡さない': [['base(name, salary)', 'base("", salary)']],
    '給与を渡さない': [['base(name, salary)', 'base(name, 0)']],
    '給与の代わりに人数を渡した': [['base(name, salary)', 'base(name, teamSize)']],
    '名前をいつも佐藤にした': [['base(name, salary)', 'base("佐藤", salary)']],
    '給与をいつも 400000 円にした': [['base(name, salary)', 'base(name, 400000)']],
    '部下の数を保存しない': [['        TeamSize = teamSize;\n', '']],
  },
  '05-inheritance/ex3': {
    '上限で止めない': [['hp += Math.Min(amount, MaxHp - hp);', 'hp += amount;']],
    '上限を超えるなら回復しない': [['hp += Math.Min(amount, MaxHp - hp);', 'if (amount <= MaxHp - hp)\n        {\n            hp += amount;\n        }']],
    '大きいほうを選んだ': [['Math.Min(amount, MaxHp - hp)', 'Math.Max(amount, MaxHp - hp)']],
    '足さずに入れ直した': [['hp += Math.Min(amount, MaxHp - hp);', 'hp = Math.Min(MaxHp, amount);']],
    'いつも 30 回復した': [['Math.Min(amount, MaxHp - hp)', 'Math.Min(30, MaxHp - hp)']],
    'いつも全回復した': [['hp += Math.Min(amount, MaxHp - hp);', 'hp = MaxHp;']],
    '足す前に上限を調べた': [['hp += Math.Min(amount, MaxHp - hp);', 'hp = Math.Min(MaxHp, hp) + amount;']],
    // 次の 3 つは、ふつうの回復量では正しく動く。int.MaxValue を足すと hp + amount が一周して負の数になる。
    '足してから上限と比べたので、大きな回復量で int の上限を超えた': [['hp += Math.Min(amount, MaxHp - hp);', 'if (hp + amount > MaxHp)\n        {\n            hp = MaxHp;\n        }\n        else\n        {\n            hp += amount;\n        }']],
    '足してから小さいほうを選んだので、大きな回復量で int の上限を超えた': [['hp += Math.Min(amount, MaxHp - hp);', 'hp = Math.Min(MaxHp, hp + amount);']],
    '足したあとで上限に戻したので、大きな回復量で int の上限を超えた': [['        hp += Math.Min(amount, MaxHp - hp);', '        hp += amount;\n        if (hp > MaxHp)\n        {\n            hp = MaxHp;\n        }']],
  },
  '05-inheritance/ex4': {
    '走った距離を足さない': [['        Drive(km);\n', '']],
    '運賃を足さない': [['        Fare += km * 400;\n', '']],
    '運賃を入れ直した': [['Fare += km * 400;', 'Fare = km * 400;']],
    '走った距離すべてを運賃にした': [['Fare += km * 400;', 'Fare += Distance * 400;']],
    '距離に関係なく 400 円を足した': [['Fare += km * 400;', 'Fare += 400;']],
    '距離を入れ直した': [['        Drive(km);\n', '        Distance = km;\n']],
    '客がいないときも運賃を足した': [['        Drive(km);\n        Fare += km * 400;\n    }\n', '        Drive(km);\n    }\n\n    public new void Drive(int km)\n    {\n        base.Drive(km);\n        Fare += km * 400;\n    }\n']],
    'Distance をもう 1 つ書いた': [['    public int Fare;', '    public int Fare;\n    public new int Distance;'], ['        Drive(km);\n', '        Distance += km;\n']],
    '運賃をいつも 2000 円にした': [['Fare += km * 400;', 'Fare = 2000;']],
  },
  '05-inheritance/ex5': {
    '「贈り物の」を付けない': [['base("贈り物の" + label, 3)', 'base(label, 3)']],
    '大きさを渡し間違えた': [['base("贈り物の" + label, 3)', 'base("贈り物の" + label, 0)']],
    'リボンの色を名前に使った': [['base("贈り物の" + label, 3)', 'base("贈り物の" + ribbon, 3)']],
    '名前をいつも本にした': [['base("贈り物の" + label, 3)', 'base("贈り物の本", 3)']],
    '名前を後から入れた': [['base("贈り物の" + label, 3)', 'base("", 3)'], ['        Ribbon = ribbon;', '        Label = "贈り物の" + label;\n        Ribbon = ribbon;']],
    'リボンを保存しない': [['        Ribbon = ribbon;\n', '']],
    '保存する前に表示した': [['        Ribbon = ribbon;\n        Console.WriteLine($"リボンを結ぶ: {Ribbon}");', '        Console.WriteLine($"リボンを結ぶ: {Ribbon}");\n        Ribbon = ribbon;']],
    'リボンの色をいつも赤にした': [['Ribbon = ribbon;', 'Ribbon = "赤";']],
  },

  '06-polymorphism/ex1': {
    'new で隠した': [['public override string Move() => "車', 'public new string Move() => "車'], ['public override string Move() => "自転車', 'public new string Move() => "自転車']],
    '自転車を上書きしない': [['    public override string Move() => "自転車をこぐ";\n', '']],
    '車を上書きしない': [['    public override string Move() => "車が走る";\n', '']],
    '車と自転車が逆': [['"車が走る"', '"仮"'], ['"自転車をこぐ"', '"車が走る"'], ['"仮"', '"自転車をこぐ"']],
    '基底クラスの文を車用に変えた': [['"進む"', '"車が走る"'], ['    public override string Move() => "車が走る";\n', '']],
    '基底クラスの処理を呼んだだけ': [['public override string Move() => "車が走る"', 'public override string Move() => base.Move()']],
  },
  '06-polymorphism/ex2': {
    '時間を掛けない': [['hourly * hours', 'hourly']],
    '足した': [['hourly * hours', 'hourly + hours']],
    '時間をいつも 80 にした': [['hourly * hours', 'hourly * 80']],
    '時給をいつも 1000 円にした': [['hourly * hours', '1000 * hours']],
    '月給をいつも 300000 円にした': [['=> monthly', '=> 300000']],
    '月給を 12 か月分にした': [['=> monthly', '=> monthly * 12']],
    'abstract にせず new で隠した': [['public abstract int Pay();', 'public int Pay() => 0;'], ['public override int Pay()', 'public new int Pay()']],
  },
  '06-polymorphism/ex3': {
    '整数の腕がない': [['    int n => $"整数: {n}",\n', '']],
    '文字列の腕がない': [['    string s => $"文字列(長さ {s.Length})",\n', '']],
    '整数をいつも 10 と表示した': [['整数: {n}', '整数: 10']],
    '長さをいつも 3 と表示した': [['{s.Length}', '3']],
    '文字列をそのまま表示した': [['長さ {s.Length}', '長さ {s}']],
    '小数も整数にした': [['    _ => "その他",', '    double d => $"整数: {d}",\n    _ => "その他",']],
    'マイナスをその他にした': [['    int n =>', '    int n when n >= 0 =>']],
    '空の文字列をその他にした': [['    string s =>', '    string s when s.Length > 0 =>']],
    '数字の文字列を整数にした': [['    string s =>', '    string t when int.TryParse(t, out int m) => $"整数: {m}",\n    string s =>']],
  },
  '06-polymorphism/ex4': {
    'こどもの運賃に、初乗り 100 円と 1 km 20 円を書き写した': [['base.Price(km) / 2', '(100 + km * 20) / 2']],
    '深夜の運賃に、初乗り 100 円と 1 km 20 円を書き写した': [['base.Price(km) + 500', '(100 + km * 20) + 500']],
    '初乗りだけ base から求め、1 km 20 円を書き写した': [['base.Price(km) / 2', '(base.Price(0) + km * 20) / 2']],
    'こどもを上書きしない': [['    public override int Price(int km) => base.Price(km) / 2;\n', '']],
    '深夜を上書きしない': [['    public override int Price(int km) => base.Price(km) + 500;\n', '']],
    '運賃ではなく距離を半分にした': [['base.Price(km) / 2', 'base.Price(km / 2)']],
    '初めの 100 円を半分にしない': [['base.Price(km) / 2', '100 + km * 10']],
    'ふつうの運賃を使わない': [['base.Price(km) + 500', '500']],
    'こどもをいつも 80 円にした': [['base.Price(km) / 2', '80']],
    'new で隠した': [['public override int Price(int km) => base.Price(km) / 2', 'public new int Price(int km) => base.Price(km) / 2']],
    '深夜は 1 km ごとに 500 円足した': [['base.Price(km) + 500', 'base.Price(km) + km * 500']],
    '半額と 500 円が逆': [['base.Price(km) / 2', 'base.Price(km) 仮 500'], ['base.Price(km) + 500', 'base.Price(km) / 2'], ['仮', '+']],
  },
  '06-polymorphism/ex5': {
    '★ を前にだけ付けた': [['★{text}★', '★{text}']],
    '] を忘れた': [['[{text}]', '[{text}']],
    '言葉をいつも夏にした': [['★{text}★', '★夏★']],
    '囲み方が逆': [['★{text}★', '仮{text}仮'], ['[{text}]', '★{text}★'], ['仮{text}仮', '[{text}]']],
    '囲む前の言葉を返した': [['$"★{text}★"', 'text']],
    '★ を 2 つずつ付けた': [['★{text}★', '★★{text}★★']],
    'abstract にせず new で隠した': [['public abstract string Wrap(string text);', 'public string Wrap(string text) => text;'], ['public override string Wrap', 'public new string Wrap']],
  },

  '07-interfaces/ex1': {
    '名前をいつも Ken にした': [['{name} さん', 'Ken さん'], ['{name}!', 'Ken!']],
    '「さん」がない': [['{name} さん', '{name}']],
    '「さん」の前に空白がない': [['{name} さん', '{name}さん']],
    '感嘆符がない': [['{name}!', '{name}']],
    '2 つとも日本語にした': [['Hello, {name}!', 'こんにちは、{name} さん']],
    'あいさつが逆': [['Hello, {name}!', '仮'], ['こんにちは、{name} さん', 'Hello, {name}!'], ['仮', 'こんにちは、{name} さん']],
  },
  '07-interfaces/ex2': {
    '機種をいつも Pixel にした': [['{model} で', 'Pixel で'], ['{model} から', 'Pixel から']],
    '番号をいつも 0120 にした': [['から {number}', 'から 0120']],
    '番号と機種が逆': [['{model} から {number}', '{number} から {model}']],
    '撮影するはずが発信した': [['$"{model} で撮影"', 'Dial("0120")']],
    '電話だけ前の機種のまま': [['call = spare;\n', '']],
    'カメラだけ前の機種のまま': [['camera = spare;\n', '']],
  },
  '07-interfaces/ex3': {
    '長い順にした': [['Text.Length.CompareTo(other.Text.Length)', 'other.Text.Length.CompareTo(Text.Length)']],
    '文字の順にした': [['Text.Length.CompareTo(other.Text.Length)', 'Text.CompareTo(other.Text)']],
    '並べ替えない': [['list.Sort();\n', '']],
    'いつも同じ順とした': [['Text.Length.CompareTo(other.Text.Length)', '0']],
    '相手がいないときを考えない': [['other is null ? 1 : Text.Length.CompareTo(other.Text.Length)', 'Text.Length.CompareTo(other!.Text.Length)']],
    '相手がいないときに負の数を返した': [['? 1 :', '? -1 :']],
    '相手がいないときに 0 を返した': [['? 1 :', '? 0 :']],
    '引き算の順が逆': [['Text.Length.CompareTo(other.Text.Length)', 'other.Text.Length - Text.Length']],
    '同じ文字数でも正の数を返した': [['other is null ? 1 : Text.Length.CompareTo(other.Text.Length)', 'other is null ? 1 : Text.Length < other.Text.Length ? -1 : 1']],
    // 片側だけを調べ、ほかは 0 にした。cat と a、cat と apple の確かめで分かる。
    '短いときだけ負の数を返し、長くても 0 を返した': [['other is null ? 1 : Text.Length.CompareTo(other.Text.Length)', 'other is null ? 1 : Text.Length < other.Text.Length ? -1 : 0']],
    '長いときだけ正の数を返し、短くても 0 を返した': [['other is null ? 1 : Text.Length.CompareTo(other.Text.Length)', 'other is null ? 1 : Text.Length > other.Text.Length ? 1 : 0']],
    // Word 型から呼ぶ CompareTo だけを 0 にして、Sort が使うほうは壊れたまま。
    'Word の CompareTo と IComparable<Word> の CompareTo を別々に書いた': [['    public int CompareTo(Word? other) =>\n        other is null ? 1 : Text.Length.CompareTo(other.Text.Length);', '    public int CompareTo(Word? other) => 0;\n\n    int IComparable<Word>.CompareTo(Word? other) =>\n        other is null ? 1 : Text.Length < other.Text.Length ? -1 : 1;']],
  },
  '07-interfaces/ex4': {
    '最後の値段だけを返した': [['sum += item.Price;', 'sum = item.Price;']],
    '品物の数を返した': [['sum += item.Price;', 'sum++;']],
    '1 つ目で終わった': [['sum += item.Price;', 'sum += item.Price;\n        break;']],
    '本だけを足した': [['sum += item.Price;', 'if (item is Book)\n        {\n            sum += item.Price;\n        }']],
    '食事だけを足した': [['sum += item.Price;', 'if (item is Meal)\n        {\n            sum += item.Price;\n        }']],
    '皿の数を掛けない': [['unit * count', 'unit']],
    '皿の数をいつも 2 にした': [['unit * count', 'unit * 2']],
    '先頭の値段を 2 回足した': [['int sum = 0;', 'int sum = items.Count > 0 ? items[0].Price : 0;']],
    '空のリストでも先頭を読んだ': [['    int sum = 0;\n    foreach (IPriced item in items)\n    {\n        sum += item.Price;\n    }', '    int sum = items[0].Price;\n    for (int i = 1; i < items.Count; i++)\n    {\n        sum += items[i].Price;\n    }']],
    '2 つ目までしか足さない': [['    foreach (IPriced item in items)\n    {\n        sum += item.Price;\n    }', '    for (int i = 0; i < items.Count && i < 2; i++)\n    {\n        sum += items[i].Price;\n    }']],
  },
  '07-interfaces/ex5': {
    '既定の実装で Notify を使わない': [['Notify("至急 " + message)', '"至急 " + message']],
    '「至急」を付けない': [['Notify("至急 " + message)', 'Notify(message)']],
    'Phone に Urgent を書かない': [['\n    public string Urgent(string message) => $"{to}へすぐ電話: {message}";\n', '']],
    'Phone の Urgent を Notify と同じにした': [['へすぐ電話', 'へ電話']],
    'Mail にも Urgent を書いた': [['へメール: {message}";', 'へメール: {message}";\n\n    public string Urgent(string message) => $"{to}へすぐメール: {message}";']],
    '宛先をいつも総務にした': [['{to}へすぐ電話', '総務へすぐ電話']],
    '宛先をいつも受付にした': [['$"{to}へすぐ電話: {message}"', '$"受付へすぐ電話: {message}"']],
    '連絡の文をいつも同じにした': [['"至急 " + message', '"至急 会議は 3 時"']],
    '既定の実装の文を雨もりに決めた': [['Notify("至急 " + message)', 'Notify("至急 雨もり")']],
    '既定の実装で Notify を呼ばず、総務への文を書いた': [['Notify("至急 " + message)', '$"総務へメール: 至急 {message}"']],
  },

  '08-generics/ex1': {
    '角かっこを付けない': [['[{Value}]', '{Value}']],
    '値をいつも 5 にした': [['[{Value}]', '[5]']],
    '型の名前を表示した': [['[{Value}]', '[{typeof(T).Name}]']],
    '] を忘れた': [['[{Value}]', '[{Value}']],
    '受け取った値を保存しない': [['public T Value { get; } = value;', 'public T Value { get; } = default!;\n    public T Input => value;']],
    '丸かっこにした': [['[{Value}]', '({Value})']],
  },
  '08-generics/ex2': {
    'いつも代わりの値を返した': [['list.Count > 0 ? list[0] : fallback', 'fallback']],
    '空かどうかを調べない': [['list.Count > 0 ? list[0] : fallback', 'list[0]']],
    '1 個のリストを空と同じにした': [['list.Count > 0', 'list.Count > 1']],
    '末尾を返した': [['list[0]', 'list[^1]']],
    '条件が逆': [['list.Count > 0', 'list.Count == 0']],
    '先頭が 0 なら代わりの値にした': [['list.Count > 0 ?', 'list.Count > 0 && $"{list[0]}" != "0" ?']],
    '代わりの値を使わない': [[': fallback', ': default!']],
  },
  '08-generics/ex3': {
    '大きいほうを返した': [['<= 0', '>= 0']],
    'いつも左を返した': [['a.CompareTo(b) <= 0 ? a : b', 'a']],
    'いつも右を返した': [['a.CompareTo(b) <= 0 ? a : b', 'b']],
    '文字にしてから比べた': [['a.CompareTo(b) <= 0', '$"{a}".CompareTo($"{b}") <= 0']],
    '文字の数で比べた': [['a.CompareTo(b) <= 0', '$"{a}".Length < $"{b}".Length']],
    '同じときだけ左を返した': [['<= 0', '== 0']],
  },
  '08-generics/ex4': {
    '先に今の値を替えた': [['        Previous = Current;\n        Current = next;', '        Current = next;\n        Previous = Current;']],
    '1 つ前を残さない': [['        Previous = Current;\n', '']],
    '今の値を替えない': [['        Current = next;\n', '']],
    '1 つ前に新しい値を入れた': [['        Previous = Current;\n        Current = next;', '        Previous = next;']],
    '1 つ前をいつも最初の値にした': [['Previous = Current;', 'Previous = first;']],
    '今の値と 1 つ前が逆': [['        Previous = Current;\n        Current = next;', '        Current = Previous;\n        Previous = next;']],
  },
  '08-generics/ex5': {
    'いつも先頭を返した': [['best = item;', 'best = items[0];']],
    'いつも最後を返した': [['item.Price < best.Price', 'true']],
    'いちばん高いものを返した': [['item.Price < best.Price', 'item.Price > best.Price']],
    '同じ値段なら後ろを選んだ': [['item.Price < best.Price', 'item.Price <= best.Price']],
    '最初に見つけた安いもので止めた': [['best = item;', 'best = item;\n            break;']],
    '高いものが出たところで止めた': [['        if (item.Price < best.Price)\n        {\n            best = item;\n        }', '        if (item.Price > best.Price)\n        {\n            break;\n        }\n        if (item.Price < best.Price)\n        {\n            best = item;\n        }']],
    '先頭とだけ比べた': [['item.Price < best.Price', 'item.Price < items[0].Price']],
    '1 個のときを考えず、2 番目を返した': [['return best;', 'return items[1];']],
    '最後の 1 つと比べない': [['    foreach (T item in items)\n    {\n        if (item.Price < best.Price)\n        {\n            best = item;\n        }\n    }', '    for (int i = 1; i < items.Count - 1; i++)\n    {\n        if (items[i].Price < best.Price)\n        {\n            best = items[i];\n        }\n    }']],
    '今の候補ではなく、すぐ前のものと比べた': [['    foreach (T item in items)\n    {\n        if (item.Price < best.Price)\n        {\n            best = item;\n        }\n    }', '    for (int i = 1; i < items.Count; i++)\n    {\n        if (items[i].Price < items[i - 1].Price)\n        {\n            best = items[i];\n        }\n    }']],
    '最後から比べ始め、先頭とは比べない': [['    T best = items[0];\n    foreach (T item in items)\n    {\n        if (item.Price < best.Price)\n        {\n            best = item;\n        }\n    }', '    T best = items[items.Count - 1];\n    for (int i = items.Count - 1; i >= 1; i--)\n    {\n        if (items[i].Price <= best.Price)\n        {\n            best = items[i];\n        }\n    }']],
  },

  '09-namespaces/ex1': {
    '名前空間に入れない': [['using Zoo.Animals;\n\n', ''], ['namespace Zoo.Animals\n{\n', ''], ['ニャー";\n    }\n}', 'ニャー";\n    }']],
    'つづりが違う': [['Zoo.Animals', 'Zoo.Animal']],
    '大きな区分だけにした': [['Zoo.Animals', 'Zoo']],
    '区分の順が逆': [['Zoo.Animals', 'Animals.Zoo']],
    '名前をいつもタマにした': [['{name}: ニャー', 'タマ: ニャー']],
    'クラス名まで名前空間に書いた': [['Zoo.Animals', 'Zoo.Animals.Cat']],
  },
  '09-namespaces/ex2': {
    'マイナスの差をそのまま返した': [['Abs(left.Value - right.Value)', 'left.Value - right.Value']],
    '足した': [['Abs(left.Value - right.Value)', 'Abs(left.Value + right.Value)']],
    '大きいほうを返した': [['Abs(left.Value - right.Value)', 'Max(left.Value, right.Value)']],
    '差をいつも 0 にした': [['Abs(left.Value - right.Value)', '0']],
    'マイナスなら 0 にした': [['Abs(left.Value - right.Value)', 'Max(left.Value - right.Value, 0)']],
    '名前の長さを比べた': [['Abs(left.Value - right.Value)', 'Abs(left.Key.Length - right.Key.Length)']],
    '差をいつも 5 にした': [['Abs(left.Value - right.Value)', '5']],
    '受け取った組ではなく、りんごとみかんを比べた': [['Abs(left.Value - right.Value)', 'Math.Abs(apple.Value - orange.Value)']],
  },
  '09-namespaces/ex3': {
    'Reset が何もしない': [['public void Reset() => Count = 0;', 'public void Reset() { }']],
    '1 に戻した': [['Count = 0;', 'Count = 1;']],
    '1 つ減らした': [['Count = 0;', 'Count--;']],
    '数をいつも 2 にした': [['カウント: {Count}', 'カウント: 2']],
    '見出しがない': [['カウント: {Count}', '{Count}']],
    '表示するたびに増やした': [['カウント: {Count}', 'カウント: {Count++}']],
    '自分の側に別の数を持った': [['    public string Describe() => $"カウント: {Count}";', '    private int mine;\n\n    public string Describe() => $"カウント: {mine}";'], ['Count = 0;', 'mine = 0;']],
  },
  '09-namespaces/ex4': {
    '革だけを直した': [['Sports.Ball match = new Sports.Ball', 'Toys.Ball match = new Toys.Ball']],
    '合成皮革だけを直した': [['Sports.Ball leather = new Sports.Ball', 'Toys.Ball leather = new Toys.Ball']],
    '4 つとも Toys にした': [['Sports.Ball', 'Toys.Ball']],
    '4 つとも Sports にした': [['Toys.Ball', 'Sports.Ball']],
    '区分が逆': [['Sports.Ball', '仮.Ball'], ['Toys.Ball', 'Sports.Ball'], ['仮.Ball', 'Toys.Ball']],
  },
  '09-namespaces/ex5': {
    '10 枚は 30 円のまま': [['sheets >= 10', 'sheets > 10']],
    '9 枚から 25 円にした': [['sheets >= 10', 'sheets >= 9']],
    '値段がいつも 30 円': [['sheets >= 10 ? 25 : 30', '30']],
    '値段が逆': [['? 25 : 30', '? 30 : 25']],
    '封筒代を足さない': [[' + 20;', ';']],
    '封筒代を 1 枚ごとに足した': [['sheets * price + 20', 'sheets * (price + 20)']],
    '戻り値を使わない': [['int total = Fee(count);', 'int total = count;\n                Fee(count);']],
    'いつも 4 枚で計算した': [['Fee(count)', 'Fee(4)']],
  },
};

const alternatives = {
  '01-classes/ex1': { '変数に入れてから返す': [['return Width * Height;', 'int area = Height * Width;\n        return area;']] },
  '01-classes/ex2': {
    '払えるときを先に書く': [['        if (amount > Balance)\n        {\n            Console.WriteLine("残高不足");\n            return;\n        }\n        Balance -= amount;', '        if (amount <= Balance)\n        {\n            Balance -= amount;\n        }\n        else\n        {\n            Console.WriteLine("残高不足");\n        }']],
    '引いた残りで調べる': [['amount > Balance', 'Balance - amount < 0']],
  },
  '01-classes/ex3': { '文字列をつなぐ': [['$"Score({Value})"', '"Score(" + Value + ")"']] },
  '01-classes/ex4': { '1 を足して入れ直す': [['Stamps++;', 'Stamps = Stamps + 1;']] },
  '01-classes/ex5': { '受け取る側から書き換える': [['    giver.Count -= count;\n    receiver.Count += count;', '    receiver.Count = receiver.Count + count;\n    giver.Count = giver.Count - count;']] },

  '02-constructors/ex1': { 'this を付ける': [['Name = name;', 'this.Name = name;'], ['Age = age;', 'this.Age = age;']] },
  '02-constructors/ex2': { '3 引数のほうへ直接渡す': [['this(eventName, 0)', 'this(eventName, 0, 1)']] },
  '02-constructors/ex3': { '1 行で書く': [['        total += step;\n        return total;', '        return total += step;']] },
  '02-constructors/ex4': { 'パラメーターの名前を変える': [['Book(string title, int pages)', 'Book(string bookTitle, int pageCount)'], ['this.title = title;', 'title = bookTitle;'], ['this.pages = pages;', 'pages = pageCount;']] },
  '02-constructors/ex5': {
    '作ったあとで代入する': [['new Drink("水") { Ice = false };', 'new Drink("水");\nwater.Ice = false;']],
    '指定の順を変える': [['Size = "L", Ice = false', 'Ice = false, Size = "L"']],
  },

  '03-properties/ex1': { 'get の中で返す': [['FullName => $"{Last} {First}";', 'FullName\n    {\n        get { return Last + " " + First; }\n    }']] },
  '03-properties/ex2': {
    'if で直す': [['set => field = Math.Clamp(value, 0, 100);', 'set\n        {\n            if (value < 0) value = 0;\n            if (value > 100) value = 100;\n            field = value;\n        }']],
    'フィールドを自分で用意する': [['    public int Hp\n    {\n        get;\n        set => field = Math.Clamp(value, 0, 100);', '    private int hp;\n\n    public int Hp\n    {\n        get => hp;\n        set => hp = Math.Clamp(value, 0, 100);']],
  },
  '03-properties/ex3': {
    '税を変数に入れてから足す': [['    public int PriceWithTax => Price + Price / 10;', '    public int PriceWithTax\n    {\n        get\n        {\n            int tax = Price / 10;\n            return Price + tax;\n        }\n    }']],
    '税を先に書いて足す': [['Price + Price / 10', 'Price / 10 + Price']],
  },
  '03-properties/ex4': {
    '2 回に分けて断る': [['        if (liters <= 0 || liters > 10 - water)', '        if (liters <= 0)\n        {\n            Console.WriteLine("入れられません");\n            return;\n        }\n        if (liters > 10 - water)']],
    '空きの量を変数に入れる': [['        if (liters <= 0 || liters > 10 - water)', '        int space = 10 - water;\n        if (liters <= 0 || liters > space)']],
  },
  '03-properties/ex5': { '割り算で求める': [['        while (Exp >= 10)\n        {\n            Exp -= 10;\n            Level++;\n        }', '        Level += Exp / 10;\n        Exp %= 10;']] },

  '04-static/ex1': { '掛ける順を変える': [['c * 9 / 5 + 32', '32 + 9 * c / 5']] },
  '04-static/ex2': { 'クラス名を付ける': [['Issued++;', 'Ticket.Issued += 1;']] },
  '04-static/ex3': { '1 行で書く': [['        Id = nextId;\n        nextId++;', '        Id = nextId++;']] },
  '04-static/ex4': { 'クラス名を付ける': [['TeamScore += point;', 'Player.TeamScore += point;']] },
  '04-static/ex5': { 'if で分ける': [['        return x.Area() >= y.Area() ? x : y;', '        if (y.Area() > x.Area())\n        {\n            return y;\n        }\n        return x;']] },

  '05-inheritance/ex1': { 'base を付ける': [['{Name}: ニャー', '{base.Name}: ニャー']] },
  '05-inheritance/ex2': { '名前を付けて渡す': [['base(name, salary)', 'base(salary: salary, name: name)']] },
  '05-inheritance/ex3': {
    'if で止める': [['        hp += Math.Min(amount, MaxHp - hp);', '        if (amount >= MaxHp - hp)\n        {\n            hp = MaxHp;\n        }\n        else\n        {\n            hp += amount;\n        }']],
    '上限までの残りを変数に入れる': [['        hp += Math.Min(amount, MaxHp - hp);', '        int room = MaxHp - hp;\n        hp += Math.Min(amount, room);']],
  },
  '05-inheritance/ex4': {
    '距離を直接足す': [['        Drive(km);\n', '        Distance += km;\n']],
    '運賃を先に足す': [['        Drive(km);\n        Fare += km * 400;', '        Fare = Fare + 400 * km;\n        base.Drive(km);']],
  },
  '05-inheritance/ex5': { '文字列補間で付け、受け取った色を表示する': [['"贈り物の" + label', '$"贈り物の{label}"'], ['{Ribbon}");\n    }', '{ribbon}");\n    }']] },

  '06-polymorphism/ex1': { '波かっこで書く': [['public override string Move() => "車が走る";', 'public override string Move()\n    {\n        return "車が走る";\n    }']] },
  '06-polymorphism/ex2': { '掛ける順を変える': [['hourly * hours', 'hours * hourly']] },
  '06-polymorphism/ex3': {
    '文字列の腕を先に書く': [['    int n => $"整数: {n}",\n', ''], ['    _ => "その他",', '    int n => $"整数: {n}",\n    _ => "その他",']],
    'is で分ける': [['string Describe(object value) => value switch\n{\n    int n => $"整数: {n}",\n    string s => $"文字列(長さ {s.Length})",\n    _ => "その他",\n};', 'string Describe(object value)\n{\n    if (value is int n) return $"整数: {n}";\n    if (value is string s) return $"文字列(長さ {s.Length})";\n    return "その他";\n}']],
  },
  '06-polymorphism/ex4': { '変数に入れてから計算する': [['public override int Price(int km) => base.Price(km) / 2;', 'public override int Price(int km)\n    {\n        int normal = base.Price(km);\n        return normal / 2;\n    }']] },
  '06-polymorphism/ex5': { '文字列をつなぐ': [['$"[{text}]"', '"[" + text + "]"']] },

  '07-interfaces/ex1': { '文字列をつなぐ': [['$"Hello, {name}!"', '"Hello, " + name + "!"']] },
  '07-interfaces/ex2': { 'インターフェースの順を変える': [['ICamera, IPhone\n', 'IPhone, ICamera\n']] },
  '07-interfaces/ex3': {
    '引き算で比べる': [['Text.Length.CompareTo(other.Text.Length)', 'Text.Length - other.Text.Length']],
    'if で先に返す': [['=>\n        other is null ? 1 : Text.Length.CompareTo(other.Text.Length);', '\n    {\n        if (other is null) return 1;\n        return Text.Length.CompareTo(other.Text.Length);\n    }']],
    'IComparable<Word> の CompareTo としてだけ書く': [['public int CompareTo(Word? other)', 'int IComparable<Word>.CompareTo(Word? other)']],
  },
  '07-interfaces/ex4': { '番号で順に足す': [['    foreach (IPriced item in items)\n    {\n        sum += item.Price;', '    for (int i = 0; i < items.Count; i++)\n    {\n        sum += items[i].Price;']] },
  '07-interfaces/ex5': { '文字列補間で付ける': [['"至急 " + message', '$"至急 {message}"']] },

  '08-generics/ex1': { '型パラメーターの名前を変える': [['Box<T>(T value)', 'Box<TItem>(TItem value)'], ['public T Value', 'public TItem Value']] },
  '08-generics/ex2': { '空のときを先に返す': [['    return list.Count > 0 ? list[0] : fallback;', '    if (list.Count == 0)\n    {\n        return fallback;\n    }\n    return list[0];']] },
  '08-generics/ex3': {
    '右から比べる': [['a.CompareTo(b) <= 0 ? a : b', 'b.CompareTo(a) < 0 ? b : a']],
    'if で分ける': [['    return a.CompareTo(b) <= 0 ? a : b;', '    if (a.CompareTo(b) > 0)\n    {\n        return b;\n    }\n    return a;']],
  },
  '08-generics/ex4': { '前の値を変数に残す': [['        Previous = Current;\n        Current = next;', '        T old = Current;\n        Current = next;\n        Previous = old;']] },
  '08-generics/ex5': { '2 番目から比べる': [['    foreach (T item in items)\n    {\n        if (item.Price < best.Price)\n        {\n            best = item;\n        }\n    }', '    for (int i = 1; i < items.Count; i++)\n    {\n        if (best.Price > items[i].Price)\n        {\n            best = items[i];\n        }\n    }']] },

  '09-namespaces/ex1': {
    '完全修飾名で書く': [['using Zoo.Animals;\n\n', ''], ['Cat tama = new Cat', 'Zoo.Animals.Cat tama = new Zoo.Animals.Cat'], ['Cat mike = new Cat', 'Zoo.Animals.Cat mike = new Zoo.Animals.Cat'], ['typeof(Cat)', 'typeof(Zoo.Animals.Cat)']],
    '名前空間を入れ子にする': [['namespace Zoo.Animals\n{\n    class', 'namespace Zoo\n{\n    namespace Animals\n    {\n    class'], ['ニャー";\n    }\n}', 'ニャー";\n    }\n    }\n}']],
  },
  '09-namespaces/ex2': { '大きいほうから引く': [['Abs(left.Value - right.Value)', 'Max(left.Value, right.Value) - Min(left.Value, right.Value)']] },
  '09-namespaces/ex3': { '宣言を 3 つに分ける': [['\n    public void Reset() => Count = 0;\n}', '}\n\npartial class Counter\n{\n    public void Reset() => Count = 0;\n}']] },
  '09-namespaces/ex4': { 'Sports だけ using で取り込む': [['Toys.Ball rubber', 'using Sports;\n\nToys.Ball rubber'], ['Sports.Ball leather = new Sports.Ball', 'Ball leather = new Ball'], ['Sports.Ball match = new Sports.Ball', 'Ball match = new Ball']] },
  '09-namespaces/ex5': { 'if で値段を決める': [['            int price = sheets >= 10 ? 25 : 30;', '            int price = 30;\n            if (sheets >= 10)\n            {\n                price = 25;\n            }']] },
};

/**
 * 出力には表れない約束を、コンパイルエラーで確かめる。名前: { edits, errors, loose }
 * - edits: 解答への置き換え。確かめる行を足すか、約束を守らない書き方に替える。
 * - errors: 出るはずのエラー番号。同じ番号が何行かで出るときは、その行の数だけ書く。
 *   これ以外のエラーが出ても、足りなくても、不合格にする。
 * - loose: 約束を外す置き換え(edits のあとに当てる)。外すとコンパイルできることで、
 *   エラーが約束から来ていることと、初期コードのままでは確かめる行が通ってしまうことが分かる。
 */
const looseProduct = [['public required string Name { get; init; }', 'public string Name { get; set; } = "";'], ['public int Price { get; init; }', 'public int Price { get; set; }']];
const compileErrors = {
  '03-properties/ex3': {
    '問題文の確かめる行 1: Name を指定せずに作る': { edits: [['class Product', 'new Product { Price = 50 };\n\nclass Product']], errors: 'CS9035', loose: looseProduct },
    '問題文の確かめる行 2: 作ったあとで Name を変える': { edits: [['class Product', 'tea.Name = "変更";\n\nclass Product']], errors: 'CS8852', loose: looseProduct },
    '問題文の確かめる行 3: 作ったあとで Price を変える': { edits: [['class Product', 'tea.Price = 1;\n\nclass Product']], errors: 'CS8852', loose: looseProduct },
    '問題文の確かめる 3 行をまとめて足す': { edits: [['class Product', 'new Product { Price = 50 };   // Name がない → CS9035\ntea.Name = "変更";            // 作ったあとで変える → CS8852\ntea.Price = 1;                // 作ったあとで変える → CS8852\n\nclass Product']], errors: ['CS9035', 'CS8852', 'CS8852'], loose: looseProduct },
  },
  '03-properties/ex4': {
    'water は外から変えられない': { edits: [['class WaterTank', 'tank.water = 99;\n\nclass WaterTank']], errors: 'CS0122', loose: [['private int water;', 'public int water;']] },
  },
  '03-properties/ex5': {
    'Level は外から変えられない': { edits: [['class Hero', 'luna.Level = 99;\n\nclass Hero']], errors: 'CS0272', loose: [['public int Level { get; private set; }', 'public int Level { get; set; }']] },
    'Exp は外から変えられない': { edits: [['class Hero', 'luna.Exp = 99;\n\nclass Hero']], errors: 'CS0272', loose: [['public int Exp { get; private set; }', 'public int Exp { get; set; }']] },
  },

  '05-inheritance/ex2': {
    '基底クラスに渡さず、あとから代入した': {
      edits: [['base(name, salary)', 'base("", 0)'], ['        TeamSize = teamSize;', '        Name = name;\n        Salary = salary;\n        TeamSize = teamSize;']],
      errors: ['CS0200', 'CS0200'],
      loose: [['public string Name { get; }', 'public string Name { get; set; }'], ['public int Salary { get; }', 'public int Salary { get; set; }']],
    },
  },
  '05-inheritance/ex4': {
    'Vehicle を引き継がず、Taxi に全部書き写した': {
      edits: [['class Taxi : Vehicle\n{\n    public int Fare;', 'class Taxi\n{\n    public string Name = "";\n    public int Distance;\n    public int Fare;\n\n    public void Drive(int km)\n    {\n        Distance += km;\n    }\n\n    public void Show()\n    {\n        Console.WriteLine($"{Name}: {Distance} km");\n    }']],
      errors: 'CS0029',
      loose: [['Vehicle vehicle = taxi;', 'Taxi vehicle = taxi;']],
    },
  },

  '06-polymorphism/ex1': {
    'virtual がないと override できない': { edits: [['public virtual string Move()', 'public string Move()']], errors: ['CS0506', 'CS0506'] },
  },
  '06-polymorphism/ex2': {
    '問題文の確かめ 1: override を消す': { edits: [['    public override int Pay() => monthly;\n', '']], errors: 'CS0534', loose: [['public abstract int Pay();', 'public virtual int Pay() => 0;']] },
    '問題文の確かめ 2: 基底クラスを作る': { edits: [['abstract class Employee', 'new Employee("仮");\n\nabstract class Employee']], errors: 'CS0144', loose: [['abstract class Employee(string name)', 'class Employee(string name)'], ['public abstract int Pay();', 'public virtual int Pay() => 0;']] },
  },
  '06-polymorphism/ex4': {
    'virtual がないと override できない': { edits: [['public virtual int Price(int km)', 'public int Price(int km)']], errors: ['CS0506', 'CS0506'] },
    '初乗りと 1 km の運賃は private なので、ChildFare からは読めない': {
      edits: [['base.Price(km) / 2', '(baseFee + km * perKm) / 2']],
      errors: 'CS0122',
      loose: [['private int baseFee;', 'protected int baseFee;'], ['private int perKm;', 'protected int perKm;']],
    },
  },
  '06-polymorphism/ex5': {
    '問題文の確かめ 1: override を消す': { edits: [['    public override string Wrap(string text) => $"★{text}★";\n', '']], errors: 'CS0534', loose: [['public abstract string Wrap(string text);', 'public virtual string Wrap(string text) => text;']] },
    '問題文の確かめ 2: 基底クラスを作る': { edits: [['abstract class Frame', 'new Frame();\n\nabstract class Frame']], errors: 'CS0144', loose: [['abstract class Frame\n', 'class Frame\n'], ['public abstract string Wrap(string text);', 'public virtual string Wrap(string text) => text;']] },
  },

  '07-interfaces/ex1': {
    'IGreeter を実装しないと、IGreeter の配列に入らない': { edits: [['class Japanese : IGreeter', 'class Japanese']], errors: 'CS0029' },
  },
  '07-interfaces/ex2': {
    'IPhone を実装しないと、IPhone の変数に入らない': { edits: [['ICamera, IPhone\n', 'ICamera\n']], errors: ['CS0266', 'CS0266'] },
  },
  '07-interfaces/ex3': {
    'IComparable<Word> を書かずに CompareTo だけを書いた': { edits: [[' : IComparable<Word>', '']], errors: ['CS0266', 'CS0266'] },
  },
  '07-interfaces/ex4': {
    'IPriced を実装しないと、IPriced のリストに入らない': { edits: [['class Meal(string menu, int unit, int count) : IPriced', 'class Meal(string menu, int unit, int count)']], errors: ['CS0029', 'CS0029', 'CS0029'] },
  },
  '07-interfaces/ex5': {
    '既定の実装は、Mail の型からは呼べない': { edits: [['interface INotifier', 'new Mail("仮").Urgent("確かめ");\n\ninterface INotifier']], errors: 'CS1061' },
  },

  '08-generics/ex1': {
    'Box<int> に文字列は入らない': { edits: [['class Box<T>', 'Box<int> wrong = new("abc");\n\nclass Box<T>']], errors: 'CS1503' },
    // Value の型が T でなく、型を調べずにどこへでも入る値なら、この行が通ってしまう(loose で確かめる)。
    'Box<int> から取り出した値は int のままで、string には入らない': {
      edits: [['class Box<T>', 'string wrong = a.Value;\n\nclass Box<T>']],
      errors: 'CS0029',
      loose: [['public T Value', 'public dynamic Value']],
    },
  },
  '08-generics/ex2': {
    '整数のリストと文字列の代わりの値は、まぜられない': { edits: [['T FirstOr<T>', 'FirstOr(new List<int>(), "なし");\n\nT FirstOr<T>']], errors: 'CS0411' },
  },
  '08-generics/ex3': {
    '<T> のない IComparable にした': { edits: [['where T : IComparable<T>', 'where T : IComparable']], errors: 'CS0311' },
    '比べられない型は渡せない': { edits: [['T Smaller<T>', 'Smaller(new object(), new object());\n\nT Smaller<T>']], errors: 'CS0311' },
  },
  '08-generics/ex4': {
    'Recent<int> に文字列は入らない': { edits: [['class Recent<T>', 'score.Set("文字");\n\nclass Recent<T>']], errors: 'CS1503' },
  },
  '08-generics/ex5': {
    'IPriced を実装しない型のリストは渡せない': { edits: [['interface IPriced', 'Cheapest(new List<string>());\n\ninterface IPriced']], errors: 'CS0311' },
  },

  '09-namespaces/ex1': {
    'using がないと、名前空間の中の Cat は見つからない': { edits: [['using Zoo.Animals;\n\n', '']], errors: ['CS0246', 'CS0246', 'CS0246'] },
  },
  '09-namespaces/ex4': {
    'Toys.Ball と Sports.Ball は別の型': { edits: [['namespace Toys', 'Sports.Ball wrong = rubber;\n\nnamespace Toys']], errors: 'CS0029' },
  },
};

function dotnet(args) {
  return new Promise((resolve) => {
    execFile('dotnet', args, {
      cwd: workspace,
      env: {
        ...process.env,
        DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: '1',
        DOTNET_NOLOGO: '1',
        DOTNET_CLI_TELEMETRY_OPTOUT: '1',
      },
      timeout: 120_000,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      resolve({ ok: !error, timedOut: Boolean(error?.killed), stdout, log: stdout + stderr });
    });
  });
}

/**
 * ビルドの記録から、コンパイルエラーの番号を並べて返す。
 * 同じエラーは、ビルドの途中と最後のまとめで 2 回表示されるので、(行, 番号) ごとに 1 つにする。
 * 同じ行に同じ番号が 2 つ出ても 1 つと数える。違う行なら、その数だけ並ぶ。
 * 場所が付かないエラーも、番号だけで数える。
 */
function compileErrorCodes(log) {
  const found = new Map();
  for (const match of log.matchAll(/^(.*?)(?:\((\d+),\d+\))?: error (CS\d{4}):/gm)) {
    const [, file, line, code] = match;
    found.set(line === undefined ? `${file.trim()}:${code}` : `${line}:${code}`, code);
  }
  return [...found.values()].sort();
}

/** 一時的な場所に答案を置き、ビルドする。 */
async function buildSource(exercise, name, source) {
  const file = path.join(workspace, exercise, `${name}.cs`);
  await mkdir(path.dirname(file), { recursive: true });
  const current = await readFile(file, 'utf8').catch(() => undefined);
  if (current !== source) await writeFile(file, source, 'utf8');
  return { file, build: await dotnet(['build', file, '--nologo', '--verbosity', 'quiet']) };
}

/** 一時的な場所に答案を置き、ビルドしてから動かす。コンパイルできない答案では採点を確かめられない。 */
async function runSource(exercise, name, source) {
  const { file, build } = await buildSource(exercise, name, source);
  assert.ok(build.ok, `${exercise} ${name} をコンパイルできません。\n${build.log}`);
  const result = await dotnet(['run', '--file', file, '--no-build', '--no-launch-profile']);
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return result;
}

await mkdir(workspace, { recursive: true });

test('45 問すべてにファイルがあり、よくある間違いを 3 つ以上、別の正しい書き方を 1 つ以上書いてある', async () => {
  const files = (await readdir(codeRoot, { recursive: true })).map((file) => file.split(path.sep).join('/'));
  for (const extension of ['.cs', '.starter.cs', '.out']) {
    const found = files.filter((file) => /\/ex\d+\./.test(file) && file.slice(file.indexOf('.')) === extension);
    assert.deepEqual(found.sort(), exercises.map((name) => name + extension).sort());
  }
  assert.deepEqual(Object.keys(mistakes).sort(), [...exercises].sort());
  assert.deepEqual(Object.keys(alternatives).sort(), [...exercises].sort());
  for (const name of Object.keys(compileErrors)) assert.ok(exercises.includes(name), `${name} という演習はありません。`);
  for (const name of exercises) {
    assert.ok(Object.keys(mistakes[name]).length >= 3, `${name} のよくある間違いが 3 つありません。`);
    assert.ok(Object.keys(alternatives[name]).length > 0, `${name} の別の正しい書き方が空です。`);
  }
});

test('演習の id は変わらず、問題文の出力が採点と同じ', async () => {
  const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
  for (const lesson of lessons) {
    const nodes = [];
    const visit = (node) => {
      if (node.name === 'Exercise') nodes.push(node);
      for (const child of node.children ?? []) visit(child);
    };
    visit(processor.parse(await readFile(path.join(docsRoot, `${lesson}.mdx`), 'utf8')));
    const found = new Set();
    for (const node of nodes) {
      const attributes = Object.fromEntries(node.attributes.map((item) => [item.name, item.value]));
      const number = attributes.id.match(/\d$/)?.[0];
      assert.equal(attributes.id, idPrefixes[lesson] + number);
      assert.equal(attributes.starter, `oop/${lesson}/ex${number}.starter.cs`);
      assert.equal(attributes.solution, `oop/${lesson}/ex${number}.cs`);
      const output = node.children.filter((child) => child.type === 'code' && child.lang === 'text').at(-1)?.value;
      const expected = await readFile(path.join(codeRoot, lesson, `ex${number}.out`), 'utf8');
      assert.equal(normalizeOutput(output ?? ''), normalizeOutput(expected), `${attributes.id} の「期待される出力」が .out と違います。`);
      const hints = attributes.hints.data.estree.body[0].expression.elements;
      assert.ok(hints.length >= 2, `${attributes.id} のヒントが足りません。`);
      for (const hint of hints) {
        assert.equal(typeof hint.value, 'string', `${attributes.id} のヒントは文字列で書いてください。`);
        assert.ok(!hint.value.includes('`'), `${attributes.id} のヒントに \` があります。ヒントは文字のまま出ます。`);
      }
      found.add(number);
    }
    assert.deepEqual([...found].sort(), ['1', '2', '3', '4', '5'], `${lesson} の演習は 5 問です。`);
    assert.equal(nodes.length, 5, lesson);
  }
});

test('図の線は、すぐ下の段にある枠だけを結ぶ', async () => {
  // ConceptDiagram は隣り合う段の線しか描かない。それ以外の線は、エラーも出ずに消える。
  const processor = createProcessor({ remarkPlugins: [remarkFrontmatter] });
  const pages = (await readdir(docsRoot)).filter((file) => file.endsWith('.mdx'));
  let checked = 0;
  for (const page of pages) {
    const imports = new Map();
    const references = [];
    const visit = (node) => {
      if (node.type === 'mdxjsEsm') {
        for (const statement of node.data.estree.body) {
          if (statement.type !== 'ImportDeclaration') continue;
          for (const item of statement.specifiers) {
            if (item.type === 'ImportSpecifier') imports.set(item.local.name, { name: item.imported.name, source: statement.source.value });
          }
        }
      }
      if (node.name === 'ConceptDiagram') {
        references.push(node.attributes.find((item) => item.name === 'diagram').value.data.estree.body[0].expression);
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(processor.parse(await readFile(path.join(docsRoot, page), 'utf8')));
    for (const expression of references) {
      assert.equal(expression.type, 'MemberExpression', `${page}: diagram は「図の一覧.名前」で渡してください。`);
      const label = `${page} ${expression.object.name}.${expression.property.name}`;
      const found = imports.get(expression.object.name);
      assert.ok(found, `${label} の import がありません。`);
      const file = path.resolve(docsRoot, found.source.replace(/(?:\.ts)?$/, '.ts'));
      const diagram = (await import(pathToFileURL(file).href))[found.name]?.[expression.property.name];
      assert.ok(diagram, `${label} の図がありません。`);
      const rowOf = new Map(diagram.rows.flatMap((row, index) => row.map(({ id }) => [id, index])));
      assert.equal(rowOf.size, diagram.rows.flat().length, `${label} の枠の id が重なっています。`);
      for (const [from, to] of diagram.edges ?? []) {
        assert.ok(rowOf.has(from), `${label} に「${from}」の枠がありません。`);
        assert.ok(rowOf.has(to), `${label} に「${to}」の枠がありません。`);
        assert.equal(rowOf.get(to), rowOf.get(from) + 1, `${label} の線 ${from} → ${to} は、すぐ下の段へ向かっていないので描かれません。`);
      }
      checked += 1;
    }
  }
  assert.ok(checked > 0, '図を 1 つも調べていません。');
});

// 答案ごとに別のファイルへ書くので、同時に動かしても混ざらない。
describe('オブジェクト指向の演習を動かして採点する', { concurrency }, () => {
  for (const exercise of exercises) {
    const read = (extension) => readFile(path.join(codeRoot, exercise + extension), 'utf8');

    test(`${exercise}: 初期コードは動くが不合格`, async () => {
      const [starter, expected] = await Promise.all([read('.starter.cs'), read('.out')]);
      assert.match(starter, /\/\/ TODO(?: \d)?: /, '書く場所を // TODO: で示してください。');
      const result = await runSource(exercise, 'starter', starter);
      assert.ok(result.ok, result.log);
      assert.equal(gradeOutput(expected, result.stdout).correct, false, '何も書かずに合格します。');
    });

    for (const [index, [name, edits]] of Object.entries({ 解答: undefined, ...alternatives[exercise] }).entries()) {
      test(`${exercise}: 合格する — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        assert.doesNotMatch(solution, /TODO/);
        const result = await runSource(exercise, `accepted-${index}`, edits ? rewriteAnswer(solution, edits) : solution);
        assert.ok(result.ok, result.log);
        assert.deepEqual(gradeOutput(expected, result.stdout).diff, []);
      });
    }

    for (const [index, [name, edits]] of Object.entries(mistakes[exercise]).entries()) {
      test(`${exercise}: 不合格になる — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        const result = await runSource(exercise, `mistake-${index}`, rewriteAnswer(solution, edits));
        // 途中で止まった答案は、画面でも合格にならない。
        assert.equal(result.ok && gradeOutput(expected, result.stdout).correct, false,
          'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
  }
});

test('コンパイルエラーの読み取り: 同じ行の同じエラーは 1 つにまとめ、ほかのエラーは別に数える', () => {
  const file = String.raw`C:\work\compile-0.cs`;
  const log = [
    `${file}(5,15): error CS0266: 型を暗黙的に変換できません。 [compile-0.csproj]`,
    `${file}(10,8): error CS0266: 型を暗黙的に変換できません。 [compile-0.csproj]`,
    `${file}(10,8): error CS0266: 型を暗黙的に変換できません。 [compile-0.csproj]`,
    `${file}(12,1): error CS8803: Top-level statements must precede namespace and type declarations. [compile-0.csproj]`,
    `${file}(12,9): warning CS0168: 使われていない変数です。 [compile-0.csproj]`,
    `CSC : error CS5001: Program does not contain a static 'Main' method [compile-0.csproj]`,
  ].join('\r\n');
  assert.deepEqual(compileErrorCodes(log), ['CS0266', 'CS0266', 'CS5001', 'CS8803']);
  assert.notDeepEqual(compileErrorCodes(log), ['CS0266'], '余分なエラーを見落としています。');
});

describe('出力に表れない約束を、コンパイルエラーで確かめる', { concurrency }, () => {
  for (const [exercise, probes] of Object.entries(compileErrors)) {
    const read = () => readFile(path.join(codeRoot, `${exercise}.cs`), 'utf8');
    for (const [index, [name, { edits, errors, loose }]] of Object.entries(probes).entries()) {
      test(`${exercise}: コンパイルできない — ${name}`, async () => {
        const { build } = await buildSource(exercise, `compile-${index}`, rewriteAnswer(await read(), edits));
        assert.equal(build.ok, false, 'コンパイルできてしまいます。約束がコードに表れていません。');
        // ほかのエラー(足した行の書き間違いなど)が混ざっても、数が足りなくても、ここで止まる。
        assert.deepEqual(compileErrorCodes(build.log), [errors].flat().sort(), `出たエラーが、確かめたいエラーと違います。\n${build.log}`);
      });
      if (!loose) continue;
      test(`${exercise}: 約束を外すとコンパイルできる — ${name}`, async () => {
        const { build } = await buildSource(exercise, `loose-${index}`, rewriteAnswer(rewrite(await read(), edits), loose));
        assert.ok(build.ok, `約束を外してもコンパイルできません。エラーが約束から来ていない恐れがあります。\n${build.log}`);
      });
    }
  }
});

// 06-polymorphism/ex4 は、Fare の計算を変えたときに、こどもと深夜がついてくることまで約束する。
// 子クラスが自分で計算を書き写すと、今の出力は合うが、Fare を変えたときに取り残される。
describe('06-polymorphism/ex4: Fare の計算を変えると、こどもと深夜も一緒に変わる', { concurrency }, () => {
  const exercise = '06-polymorphism/ex4';
  const read = (extension) => readFile(path.join(codeRoot, exercise + extension), 'utf8');
  /** Fare の Price の式。問題文で、合格したあとに試してもらう変え方と同じ。 */
  const formula = 'baseFee + km * perKm;';
  const changedFormula = [[formula, 'baseFee + km * perKm * 2;']];
  /** Fare の Price の計算から、確かめる側が表示するはずの文を作る。 */
  const expectedFor = (price) => [[100, 20], [200, 30]].flatMap(([baseFee, perKm]) => {
    const normal = (km) => price(baseFee, perKm, km);
    const kinds = [['ふつう', normal], ['こども', (km) => Math.trunc(normal(km) / 2)], ['深夜', (km) => normal(km) + 500]];
    return [`初乗り ${baseFee} 円、1 km ${perKm} 円`, ...kinds.map(([name, fare]) => `${name}: 3 km ${fare(3)} 円、10 km ${fare(10)} 円`)];
  }).join('\n') + '\n';
  const original = expectedFor((baseFee, perKm, km) => baseFee + km * perKm);
  const changed = expectedFor((baseFee, perKm, km) => baseFee + km * perKm * 2);
  const copied = {
    'ChildFare が初乗りと 1 km の運賃を自分でも覚え、式を書き写した': [
      ['    public ChildFare(int baseFee, int perKm) : base(baseFee, perKm)\n    {\n    }', '    private int myBaseFee;\n    private int myPerKm;\n\n    public ChildFare(int baseFee, int perKm) : base(baseFee, perKm)\n    {\n        myBaseFee = baseFee;\n        myPerKm = perKm;\n    }'],
      ['base.Price(km) / 2', '(myBaseFee + km * myPerKm) / 2'],
    ],
    'NightFare が初乗りと 1 km の運賃を自分でも覚え、式を書き写した': [
      ['    public NightFare(int baseFee, int perKm) : base(baseFee, perKm)\n    {\n    }', '    private int myBaseFee;\n    private int myPerKm;\n\n    public NightFare(int baseFee, int perKm) : base(baseFee, perKm)\n    {\n        myBaseFee = baseFee;\n        myPerKm = perKm;\n    }'],
      ['base.Price(km) + 500', 'myBaseFee + km * myPerKm + 500'],
    ],
  };

  test(`${exercise}: 式から作った出力が .out と同じ`, async () => {
    assert.equal(normalizeOutput(original), normalizeOutput(await read('.out')));
    assert.notEqual(normalizeOutput(changed), normalizeOutput(original), '変えた式でも出力が同じです。');
  });

  test(`${exercise}: 解答は、Fare の式を変えるとついてくる`, async () => {
    const result = await runSource(exercise, 'follow-solution', rewriteAnswer(await read('.cs'), changedFormula));
    assert.ok(result.ok, result.log);
    assert.deepEqual(gradeOutput(changed, result.stdout).diff, []);
  });

  for (const [index, [name, edits]] of Object.entries(copied).entries()) {
    test(`${exercise}: 書き写した答案は今の出力では合格するが、Fare の式を変えると取り残される — ${name}`, async () => {
      const solution = await read('.cs');
      const before = await runSource(exercise, `follow-copied-${index}`, rewriteAnswer(solution, edits));
      assert.ok(before.ok, before.log);
      assert.equal(gradeOutput(original, before.stdout).correct, true, '書き写した答案が、今の出力で合格しません。確かめたい抜け道になっていません。');
      const after = await runSource(exercise, `follow-copied-changed-${index}`, rewriteAnswer(rewrite(solution, edits), changedFormula));
      assert.ok(after.ok, after.log);
      assert.equal(gradeOutput(changed, after.stdout).correct, false, 'Fare の式を変えても、書き写した答案がついてきてしまいます。');
    });
  }
});
