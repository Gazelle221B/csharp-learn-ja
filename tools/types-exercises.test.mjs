// 「型をもっと知る」の演習 35 問(`code/types/**/exN.*`)を実際に動かして採点する。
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
const codeRoot = path.join(root, 'code/types');
const docsRoot = path.join(root, 'src/content/docs/types');
// 答案を決まった場所に書くと、2 回目からは前回のビルドが使われて速い。
const workspace = path.join(root, 'node_modules/.cache/types-exercises');
const concurrency = Math.min(availableParallelism(), 8);
const lessons = ['01-value-and-reference', '02-enums', '03-nullable', '04-tuples', '05-records', '06-pattern-matching', '07-equality-and-operators'];
/** 演習の id に使う短い名前。学習の記録に残るので、変えない。 */
const idNames = {
  '01-value-and-reference': 'valref',
  '02-enums': 'enum',
  '03-nullable': 'null',
  '04-tuples': 'tuple',
  '05-records': 'record',
  '06-pattern-matching': 'pattern',
  '07-equality-and-operators': 'equality',
};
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

/** 名前: 置き換えの一覧。1 組だけのときも配列の配列で書く。 */
const mistakes = {
  '01-value-and-reference/ex1': {
    'b に代入しない': [['Score b = a;', 'Score b = new Score { Value = 10 };']],
    'd へ中身だけ写した': [['Board d = c;', 'Board d = new Board { Value = c.Value };']],
    'struct を class に変えた': [['struct Score', 'class Score']],
    'class を struct に変えた': [['class Board', 'struct Board']],
  },
  '01-value-and-reference/ex2': {
    '元の値を残さない': [['    int temp = a;\n', ''], ['b = temp;', 'b = a;']],
    'b を書き換えない': [['    b = temp;\n', '']],
    'a を書き換えない': [['    a = b;\n', '']],
    '大きいほうをいつも左にした': [['    int temp = a;\n    a = b;\n    b = temp;', '    int temp = Math.Min(a, b);\n    a = Math.Max(a, b);\n    b = temp;']],
    '小さいほうをいつも左にした': [['    int temp = a;\n    a = b;\n    b = temp;', '    int temp = Math.Max(a, b);\n    a = Math.Min(a, b);\n    b = temp;']],
  },
  '01-value-and-reference/ex3': {
    '0 のときも負と入れた': [['label = "";', 'label = "負";']],
    '0 を正に含めた': [['n > 0', 'n >= 0']],
    '0 を負に含めた': [['n < 0', 'n <= 0']],
    '1 を正に含めない': [['n > 0', 'n > 1']],
    '-1 を負に含めない': [['n < 0', 'n < -1']],
    '7 だけを正とした': [['n > 0', 'n == 7']],
    '-4 だけを負とした': [['n < 0', 'n == -4']],
    'いつも true': [['return false;', 'return true;']],
    '文字を入れ替えた': [['"正"', '"仮"'], ['"負"', '"正"'], ['"仮"', '"負"']],
    '空の文字列の代わりに null を入れた': [['label = "";', 'label = null;']],
  },
  '01-value-and-reference/ex4': {
    '書き戻さない': [['    list[index] = score;         // 直したコピーを書き戻す\n', '']],
    'いつも先頭へ書き戻した': [['list[index] = score;', 'list[0] = score;']],
    '末尾に足した': [['list[index] = score;', 'list.Add(score);']],
    '点数を番号だけで決めた': [['score.Value += point;', 'score.Value += index == 0 ? 5 : 30;']],
    '足す前に書き戻した': [['    score.Value += point;\n    list[index] = score;', '    list[index] = score;\n    score.Value += point;']],
  },
  '01-value-and-reference/ex5': {
    '範囲外で先頭を返した': [['cell = default;', 'cell = source[0];']],
    '先頭を含めない': [['index >= 0', 'index > 0']],
    '長さと同じ番号を含めた': [['index < source.Length', 'index <= source.Length']],
    '最後を含めない': [['index < source.Length', 'index < source.Length - 1']],
    '下の端を調べない': [['index >= 0 && ', '']],
    '上の端を調べない': [[' && index < source.Length', '']],
    'いつも true': [['return false;', 'return true;']],
    'いつも範囲外にした': [['index >= 0 && index < source.Length', 'false']],
    '先頭の要素だけを返した': [['cell = source[index];', 'cell = source[0];']],
    'すぐ外側の番号だけを断った': [['index >= 0 && index < source.Length', 'index != -1 && index != source.Length']],
    '長さをいつも 3 とした': [['index < source.Length', 'index < 3']],
    '行と列を番号から計算した': [['cell = source[index];', 'cell = new Cell { Row = index + 1, Col = index + 4, Label = source[index].Label };']],
    'null の代わりに空の文字列を入れた': [['cell = default;', 'cell = new Cell { Label = "" };']],
  },
  '02-enums/ex1': {
    '春の行がない': [['    Season.Spring => "花",\n', '']],
    '夏の行がない': [['    Season.Summer => "海",\n', '']],
    '秋の行がない': [['    Season.Autumn => "月",\n', '']],
    '冬の行がない': [['    Season.Winter => "雪",\n', '']],
    '春と夏が逆': [['"花"', '"仮"'], ['"海"', '"花"'], ['"仮"', '"海"']],
    '冬を _ で受けた': [['    Season.Winter => "雪",\n    _ => "不明",', '    _ => "雪",']],
    '_ の行がない': [['    _ => "不明",\n', '']],
  },
  '02-enums/ex2': {
    '足すたびに前の項目が消える': [['current | item', 'item']],
    '足すときに ^ を使った': [['current | item', 'current ^ item']],
    'まとめて入っていないときに ^ で足した': [['current | item', 'current.HasFlag(item) ? current : current ^ item']],
    '一部でも入っていれば足さない': [['current | item', '(current & item) != 0 ? current : current | item']],
    '数として足した': [['current | item', '(Style)((int)current + (int)item)']],
    '何も足さない': [['current | item', 'current']],
    '外すときに ^ を使った': [['current & ~item', 'current ^ item']],
    '一部でも入っていれば ^ で外した': [['current & ~item', '(current & item) != 0 ? current ^ item : current']],
    '全部入っているときだけ外した': [['current & ~item', 'current.HasFlag(item) ? current & ~item : current']],
    '数として引いた': [['current & ~item', '(Style)((int)current - (int)item)']],
    '外す項目だけを残した': [['current & ~item', 'current & item']],
    '全部外した': [['current & ~item', 'Style.None']],
    '何も外さない': [['current & ~item', 'current']],
    'いつも斜体だけを外した': [['~item', '~Style.Italic']],
    '足すときに current を読まない': [['current | item', 'Style.Bold | Style.Underline | item']],
    '外すときに current を読まない': [['current & ~item', '(Style.Bold | Style.Underline) & ~item']],
    '足すときに item だけで答えを決めた': [['current | item', 'item == Style.Italic ? Style.Bold | Style.Italic | Style.Underline : item']],
    '何か入っていれば、足した後はいつも 3 つとも付けた': [['current | item', 'current == Style.None ? item : Style.Bold | Style.Italic | Style.Underline']],
    '外すときに item だけで答えを決めた': [['current & ~item', 'item == Style.Bold ? Style.Italic : (Style.Bold | Style.Underline) & ~item']],
    '外すときにいつも斜体まで外した': [['current & ~item', 'current & ~(item | Style.Italic)']],
    'まとめて渡された項目の、最初の 1 つだけを外した': [['current & ~item', 'current & ~(item.HasFlag(Style.Bold) ? Style.Bold : item.HasFlag(Style.Italic) ? Style.Italic : item)']],
    '下線だけは外さない': [['current & ~item', 'current & ~(item & ~Style.Underline)']],
    '太字を残すかどうかを、下線が入っているかで決めた': [['current & ~item', '(current.HasFlag(Style.Underline) && !item.HasFlag(Style.Bold) ? Style.Bold : Style.None) | (current & ~item & ~Style.Bold)']],
    '下線を外すときに太字まで外した': [['current & ~item', 'current & ~item & ~(item.HasFlag(Style.Underline) ? Style.Bold : Style.None)']],
    '斜体を調べる所でも太字を調べた': [['current | item', 'item | (current.HasFlag(Style.Bold) ? Style.Bold : Style.None) | (current.HasFlag(Style.Bold) ? Style.Italic : Style.None) | (current & Style.Underline)']],
    '下線は、太字とまとめて足すときだけ付けた': [['current | item', 'current | (item.HasFlag(Style.Bold) ? item : item & ~Style.Underline)']],
    '太字は、下線がない所にだけ足した': [['current | item', 'current | (current.HasFlag(Style.Underline) ? item & ~Style.Bold : item)']],
    '足すときに、下線があれば前の斜体を消した': [['current | item', 'item | (current.HasFlag(Style.Underline) ? current & ~Style.Italic : current)']],
    '斜体は、太字とまとめて足すと付かない': [['current | item', 'current | (item.HasFlag(Style.Bold) ? item & ~Style.Italic : item)']],
    '太字は、下線も入っているときだけ残した': [['current & ~item', 'current & ~item & ~(current.HasFlag(Style.Underline) ? Style.None : Style.Bold)']],
    '斜体は、太字も入っているときだけ残した': [['current & ~item', 'current & ~item & ~(current.HasFlag(Style.Bold) ? Style.None : Style.Italic)']],
    '下線は、太字も入っているときだけ残した': [['current & ~item', 'current & ~item & ~(current.HasFlag(Style.Bold) ? Style.None : Style.Underline)']],
    '斜体は、太字を外すときだけ残した': [['current & ~item', 'current & ~item & ~(item.HasFlag(Style.Bold) ? Style.None : Style.Italic)']],
    '斜体は、太字とまとめて外すと残る': [['current & ~item', 'current & ~(item.HasFlag(Style.Bold) ? item & ~Style.Italic : item)']],
    '太字がなければ、下線を付けてから外した': [['current & ~item', '(current | (current.HasFlag(Style.Bold) ? Style.None : Style.Underline)) & ~item']],
    '太字がなければ、斜体を付けてから外した': [['current & ~item', '(current | (current.HasFlag(Style.Bold) ? Style.None : Style.Italic)) & ~item']],
    '太字を外したら、斜体を調べない': [['return current & ~item;', 'Style remove = current & item;\n    if (remove.HasFlag(Style.Bold)) current ^= Style.Bold;\n    else if (remove.HasFlag(Style.Italic)) current ^= Style.Italic;\n    if (remove.HasFlag(Style.Underline)) current ^= Style.Underline;\n    return current;']],
    '入っていない項目があると、そこで調べるのをやめる': [['return current & ~item;', 'foreach (Style flag in Enum.GetValues<Style>())\n    {\n        if (!item.HasFlag(flag)) continue;\n        if (!current.HasFlag(flag)) break;\n        current &= ~flag;\n    }\n    return current;']],
  },
  '02-enums/ex3': {
    '大文字と小文字を区別した': [['ignoreCase: true', 'ignoreCase: false']],
    '定義にあるかを調べない': [[' && Enum.IsDefined(p)', '']],
    '数字の入力をすべて断った': [['Enum.IsDefined(p)', '!int.TryParse(text, out _)']],
    '7 だけを断った': [['Enum.IsDefined(p)', '(int)p != 7']],
    '名前ではなく入力を表示した': [['-> {p}(', '-> {text}(']],
    '数値を表示しない': [['({(int)p})', '']],
  },
  '02-enums/ex4': {
    '何も調べない': [['Enum.IsDefined(level)', 'true']],
    '10 から 30 の間なら受け入れた': [['Enum.IsDefined(level)', 'number >= 10 && number <= 30']],
    '既定値だけを断った': [['Enum.IsDefined(level)', 'level != default']],
    '10 で割り切れれば受け入れた': [['Enum.IsDefined(level)', 'number % 10 == 0']],
    'いつも不明': [['Enum.IsDefined(level)', 'false']],
    '条件が逆': [['Enum.IsDefined(level)', '!Enum.IsDefined(level)']],
  },
  '02-enums/ex5': {
    'ちょうど 2 つのときだけ': [['p.HasFlag(Permission.Read | Permission.Write)', 'p == (Permission.Read | Permission.Write)']],
    '読み取りだけを調べた': [['Permission.Read | Permission.Write', 'Permission.Read']],
    '書き込みだけを調べた': [['Permission.Read | Permission.Write', 'Permission.Write']],
    'どちらか 1 つでよい': [['p.HasFlag(Permission.Read | Permission.Write)', '(p & (Permission.Read | Permission.Write)) != 0']],
    '3 つすべてを求めた': [['Permission.Read | Permission.Write', 'Permission.Read | Permission.Write | Permission.Execute']],
    '何かあればよい': [['p.HasFlag(Permission.Read | Permission.Write)', 'p != Permission.None']],
  },
  '03-nullable/ex1': {
    '0 点も欠席にした': [['s?.ToString() ?? "欠席"', 's is null or 0 ? "欠席" : $"{s}"']],
    'null を 0 にした': [['s?.ToString() ?? "欠席"', 's.GetValueOrDefault()']],
    'null をとばした': [['    Console.WriteLine(s?.ToString() ?? "欠席");', '    if (s is null) continue;\n    Console.WriteLine(s);']],
    '?? がない': [[' ?? "欠席"', '']],
    'Value を調べずに読んだ': [['s?.ToString() ?? "欠席"', 's!.Value']],
  },
  '03-nullable/ex2': {
    '空文字列も null と数えた': [['w is null', 'string.IsNullOrEmpty(w)']],
    '空文字列だけを数えた': [['w is null', 'w == ""']],
    '文字がある語を数えた': [['w is null', 'w?.Length > 0']],
    'null で止めた': [['missing++;', 'missing++;\n        break;']],
    'null を 1 文字と数えた': [['?? 0', '?? 1']],
    '文字数ではなく語を数えた': [['w?.Length ?? 0', 'w is null ? 0 : 1']],
    'null を数えない': [['        missing++;\n', '']],
    '?. を使わない': [['w?.Length ?? 0', 'w!.Length']],
  },
  '03-nullable/ex3': {
    '0 を失敗に数えた': [['value is int v', 'value is int v && v != 0']],
    '負の数を失敗に数えた': [['value is int v', 'value is int v && v >= 0']],
    '負の数を null にした': [['out int n) ? n', 'out int n) && n >= 0 ? n']],
    '空の文字列を数えず、0 を失敗に数えた': [['value is int v', 'value is int v && v != 0'], ['    else\n', '    else if (text != "")\n']],
    'null ではなく 0 を失敗に数えた': [[
      '    if (value is int v)\n    {\n        sum += v;\n    }\n    else\n    {\n        failed++;\n    }',
      '    if (value == 0)\n    {\n        failed++;\n    }\n    else\n    {\n        sum += value ?? 0;\n    }',
    ]],
    '空の文字列をとばした': [['    int? value', '    if (text == "") continue;\n    int? value']],
    '失敗したら 0 を返した': [['? n : null', '? n : 0']],
    '失敗を数えない': [['        failed++;\n', '']],
    '合計しない': [['        sum += v;\n', '']],
    '最後の数だけ残した': [['sum += v;', 'sum = v;']],
    '個数を数えた': [['sum += v;', 'sum++;']],
    'いつも null': [['int.TryParse(text, out int n) ? n : null', 'null']],
  },
  '03-nullable/ex4': {
    '未受験を調べない': [['    if (!score.HasValue)\n    {\n        return "未受験";\n    }\n', ''], ['score.Value >= 60', 'score >= 60']],
    '0 点も未受験にした': [['!score.HasValue', 'score.GetValueOrDefault() == 0']],
    '60 点を含めない': [['>= 60', '> 60']],
    '60 点ちょうどだけ': [['>= 60', '== 60']],
    '59 点も合格にした': [['>= 60', '>= 59']],
    '条件が逆': [['!score.HasValue', 'score.HasValue']],
    '不合格がない': [['"不合格"', '"合格"']],
    '合格がない': [['"合格"', '"不合格"']],
  },
  '03-nullable/ex5': {
    '人が null かを調べない': [['person?.', 'person!.']],
    '住所が null かを調べない': [['Address?.City', 'Address!.City']],
    '代わりの文字列がない': [[' ?? "不明"', ' ?? ""']],
    '空の都市も不明にした': [['return person?.Address?.City ?? "不明";', 'string? city = person?.Address?.City;\n    return string.IsNullOrEmpty(city) ? "不明" : city;']],
    'いつも大阪': [['person?.Address?.City ?? "不明"', 'person is null ? "不明" : "Osaka"']],
    '都市があればいつも大阪': [['person?.Address?.City ?? "不明"', 'person?.Address?.City switch { null => "不明", "" => "", _ => "Osaka" }']],
  },
  '04-tuples/ex1': {
    '順番が逆': [['(a / b, a % b)', '(a % b, a / b)']],
    '商の代わりに差': [['a / b', 'a - b']],
    '割る数と割られる数が逆': [['(a / b, a % b)', '(b / a, b % a)']],
    'あまりがいつも 0': [['a % b)', '0)']],
    'あまりがいつも 2': [['a % b)', '2)']],
  },
  '04-tuples/ex2': {
    '右へ回した': [['= (second, third, first)', '= (third, first, second)']],
    '2 つだけ入れ替えた': [['= (second, third, first)', '= (second, first, third)']],
    '1 行ずつ代入した': [['(first, second, third) = (second, third, first);', 'first = second;\n    second = third;\n    third = first;']],
    '何も変わらない': [['= (second, third, first)', '= (first, second, third)']],
  },
  '04-tuples/ex3': {
    'x に Y を入れた': [['x = X;', 'x = Y;']],
    'y に X を入れた': [['y = Y;', 'y = X;']],
    'z に Y を入れた': [['z = Z;', 'z = Y;']],
    'x と z が逆': [['x = X;', 'x = Z;'], ['        z = Z;', '        z = X;']],
    'x が 0 のまま': [['x = X;', 'x = 0;']],
    'y が 0 のまま': [['y = Y;', 'y = 0;']],
    'z が 0 のまま': [['z = Z;', 'z = 0;']],
  },
  '04-tuples/ex4': {
    '同じ長さなら後ろを選んだ': [['word.Length > longest.Length', 'word.Length >= longest.Length']],
    '2 文字以上長いときだけ入れ替えた': [['word.Length > longest.Length', 'word.Length > longest.Length + 1']],
    'いつも先頭の語': [['longest = word;', 'longest = words[0];']],
    'いつも最後の語': [['word.Length > longest.Length', 'true']],
    'いつも先頭の語と比べた': [['word.Length > longest.Length', 'word.Length > words[0].Length']],
    'すぐ前の語と比べた': [
      ['    string longest = words[0];\n', '    string longest = words[0];\n    string previous = words[0];\n'],
      ['word.Length > longest.Length', 'word.Length > previous.Length'],
      ['            longest = word;\n        }\n', '            longest = word;\n        }\n        previous = word;\n'],
    ],
    'いちばん短い語': [['word.Length > longest.Length', 'word.Length < longest.Length']],
    '先頭の語の文字数を返した': [['longest.Length);', 'words[0].Length);']],
    '語の個数を返した': [['longest.Length);', 'words.Length);']],
    '最初に見つけた長い語で止めた': [['longest = word;', 'longest = word;\n            break;']],
  },
  '04-tuples/ex5': {
    'いつも入れ替えた': [['a > b', 'true']],
    '入れ替えない': [['(a, b) = (b, a);', '']],
    '大きい順にした': [['a > b', 'a < b']],
    '1 行ずつ代入した': [['(a, b) = (b, a);', 'a = b;\n        b = a;']],
    '負の数を入れ替えない': [['a > b', 'a > b && a > 0']],
    '差が 5 のときだけ入れ替えた': [['a > b', 'a - b == 5']],
    '差が 1 なら入れ替えない': [['a > b', 'a > b + 1']],
  },
  '05-records/ex1': {
    'class のまま': [['record Tag(string Name, int Level);', 'class Tag(string name, int level)\n{\n    public string Name { get; } = name;\n    public int Level { get; } = level;\n}']],
    'Name だけで比べる': [['record Tag(string Name, int Level);', 'record Tag(string Name, int Level)\n{\n    public virtual bool Equals(Tag? other) => Name == other?.Name;\n    public override int GetHashCode() => 0;\n}']],
    'Level だけで比べる': [['record Tag(string Name, int Level);', 'record Tag(string Name, int Level)\n{\n    public virtual bool Equals(Tag? other) => Level == other?.Level;\n    public override int GetHashCode() => 0;\n}']],
    '名前を小文字で始めた': [['record Tag(string Name, int Level);', 'record Tag(string name, int level);']],
    'プロパティの名前が違う': [['int Level);', 'int Rank);']],
  },
  '05-records/ex2': {
    'toggled を big から作った': [['toggled = original with', 'toggled = big with']],
    'いつも 18 にした': [['original.FontSize + 4', '18']],
    'いつも true にした': [['!original.DarkMode', 'true']],
    'DarkMode を Lang から決めた': [['!original.DarkMode', 'original.Lang == "ja"']],
    'DarkMode を FontSize から決めた': [['!original.DarkMode', 'original.FontSize == 14']],
    'FontSize を DarkMode から決めた': [['original.FontSize + 4', 'original.DarkMode ? 24 : 18']],
    'big を変えない': [['original with { FontSize = original.FontSize + 4 }', 'original']],
    'toggled を変えない': [['original with { DarkMode = !original.DarkMode }', 'original']],
    '言葉がいつも ja': [['original with { FontSize = original.FontSize + 4 }', 'new Settings("ja", original.FontSize + 4, original.DarkMode)']],
    'big の言葉を FontSize と DarkMode から決めた': [['original with { FontSize = original.FontSize + 4 }', 'new Settings(original.FontSize == 20 && original.DarkMode ? "en" : "ja", original.FontSize + 4, original.DarkMode)']],
    'toggled の言葉を FontSize と DarkMode から決めた': [['original with { DarkMode = !original.DarkMode }', 'new Settings(original.FontSize == 20 && original.DarkMode ? "en" : "ja", original.FontSize, !original.DarkMode)']],
    'DarkMode がいつも False': [['original with { FontSize = original.FontSize + 4 }', 'new Settings(original.Lang, original.FontSize + 4, false)']],
  },
  '05-records/ex3': {
    '最後の数だけ残した': [['totals.GetValueOrDefault(name) + count', 'count']],
    '出てきた回数を数えた': [['+ count;', '+ 1;']],
    '最初の数だけ残した': [['totals[name] = totals.GetValueOrDefault(name) + count;', 'totals.TryAdd(name, count);']],
    '初めての名前を調べない': [['totals.GetValueOrDefault(name)', 'totals[name]']],
  },
  '05-records/ex4': {
    '同じオブジェクトかを調べた': [['card == target', 'ReferenceEquals(card, target)']],
    '絵柄を同じ文字列オブジェクトかで比べた': [['card == target', 'ReferenceEquals(card.Suit, target.Suit) && card.Number == target.Number']],
    '絵柄が別の文字列オブジェクトのときだけ数えた': [['card == target', 'card == target && !ReferenceEquals(card.Suit, target.Suit)']],
    '探す札そのものは数えなかった': [['card == target', 'card == target && !ReferenceEquals(card, target)']],
    '絵柄だけを比べた': [['card == target', 'card.Suit == target.Suit']],
    '数だけを比べた': [['card == target', 'card.Number == target.Number']],
    '3 の札だけを数えた': [['card == target', 'card == target && target.Number == 3']],
    'どちらかが同じなら数えた': [['card == target', 'card.Suit == target.Suit || card.Number == target.Number']],
    '違う札を数えた': [['card == target', 'card != target']],
    '1 枚目で止めた': [['count++;', 'count++;\n            break;']],
  },
  '05-records/ex5': {
    '縦に動かさない': [['    p.Y += dy;\n', '']],
    '横に動かさない': [['    p.X += dx;\n', '']],
    '縦と横が逆': [['p.X += dx;', 'p.X += dy;'], ['p.Y += dy;', 'p.Y += dx;']],
    '足さずに入れ直した': [['+=', '=']],
    '引いた': [['+=', '-=']],
    'record class に変えた': [['record struct Point(int X, int Y);', 'record Point(int X, int Y)\n{\n    public int X { get; set; } = X;\n    public int Y { get; set; } = Y;\n}']],
  },
  '06-pattern-matching/ex1': {
    '0 度も凍える': [['< 0 =>', '<= 0 =>']],
    '20 度も涼しい': [['< 20', '<= 20']],
    '30 度も快適': [['< 30', '<= 30']],
    '凍えるがない': [['    < 0 => "凍える",\n', '']],
    '涼しいがない': [['    < 20 => "涼しい",\n', '']],
    '快適がない': [['    < 30 => "快適",\n', '']],
    '-1 度は凍えない': [['< 0 =>', '< -1 =>']],
    '19 度は快適': [['< 20', '< 19']],
    '29 度は暑い': [['< 30', '< 29']],
    '< をすべて省いた': [['< ', '']],
  },
  '06-pattern-matching/ex2': {
    '学生を年齢より先に調べた': [['    { Age: < 6 } => 0,\n    { IsStudent: true } => 500,\n', '    { IsStudent: true } => 500,\n    { Age: < 6 } => 0,\n']],
    '65 歳以上を学生より先に調べた': [['    { IsStudent: true } => 500,\n    { Age: >= 65 } => 700,\n', '    { Age: >= 65 } => 700,\n    { IsStudent: true } => 500,\n']],
    '6 歳も無料': [['Age: < 6', 'Age: <= 6']],
    '5 歳だけ無料': [['Age: < 6', 'Age: 5']],
    '5 歳は無料ではない': [['Age: < 6', 'Age: < 5']],
    '65 歳を含めない': [['>= 65', '> 65']],
    '65 歳だけ': [['>= 65', '65']],
    '64 歳を含めた': [['>= 65', '>= 64']],
    '学生の行がない': [['    { IsStudent: true } => 500,\n', '']],
    '65 歳以上の行がない': [['    { Age: >= 65 } => 700,\n', '']],
    '6 歳未満の行がない': [['    { Age: < 6 } => 0,\n', '']],
  },
  '06-pattern-matching/ex3': {
    '空の行がない': [['    [] => "コマンドなし",\n', '']],
    'help の行がない': [['    ["help"] => "使い方を表示",\n', '']],
    '1 個の行がない': [['    ["add", var item] => $"追加: {item}",\n', '']],
    'まとめて追加の行がない': [['    ["add", .. var items] => $"まとめて追加: {items.Length} 個",\n', '']],
    'help の後ろに何があってもよい': [['["help"] =>', '["help", ..] =>']],
    '1 個の行で add を調べない': [['["add", var item]', '[_, var item]']],
    'まとめて追加で add を調べない': [['["add", .. var items]', '[_, .. var items]']],
    '2 個以上を求めた': [['["add", .. var items] => $"まとめて追加: {items.Length} 個"', '["add", _, _, .. var items] => $"まとめて追加: {items.Length + 2} 個"']],
    'add も個数に入れた': [['items.Length', 'cmd.Length']],
    '品物をいつも milk にした': [['$"追加: {item}"', '"追加: milk"']],
    '知らない 1 語でも使い方を表示した': [['    ["help"] => "使い方を表示",\n', ''], ['    _ => "不明なコマンド"', '    [_] => "使い方を表示",\n    _ => "不明なコマンド"']],
  },
  '06-pattern-matching/ex4': {
    'null の行がない': [['    null => "空き",\n', '']],
    '0 の行がない': [['    0 => "ゼロ",\n', '']],
    '整数の行がない': [['    int n => $"整数 {n}",\n', '']],
    '文字列の行がない': [['    string s => $"文字 {s.Length} 個",\n', '']],
    '負の数を含めない': [['int n =>', 'int n and > 0 =>']],
    '空の文字列を空きにした': [['null => "空き"', 'null or "" => "空き"']],
    '文字列の 0 もゼロにした': [['0 => "ゼロ"', '0 or "0" => "ゼロ"']],
    '文字列をそのまま表示した': [['{s.Length} 個', '{s}']],
    '残りをすべて整数にした': [['_ => "その他"', '_ => $"整数 {item}"']],
    '小数だけをその他にした': [['_ => "その他"', 'double => "その他",\n    _ => "不明"']],
  },
  '06-pattern-matching/ex5': {
    '1 行目がない': [['    { Weight: >= 10, IsFragile: true } => "2 人で運ぶ",\n', '']],
    '3 行目がない': [['    { IsFragile: true } => "両手で運ぶ",\n', '']],
    '1 行目で重さを見ない': [['{ Weight: >= 10, IsFragile: true }', '{ IsFragile: true }'], ['    { IsFragile: true } => "両手で運ぶ",\n', '']],
    '1 行目で割れ物かを見ない': [['{ Weight: >= 10, IsFragile: true }', '{ Weight: >= 10 }'], ['    { Weight: >= 10 } => "台車で運ぶ",\n', '']],
    '10 kg を含めない': [['Weight: >= 10, ', 'Weight: > 10, ']],
    '10 kg だけ': [['Weight: >= 10, ', 'Weight: 10, ']],
    '9 kg を含めた': [['Weight: >= 10, ', 'Weight: >= 9, ']],
    '割れ物かどうかが逆': [['IsFragile: true } => "両手', 'IsFragile: false } => "両手']],
  },
  // ex1 と ex4 では「等しくない値のハッシュコードは違う」とは確かめない。C# では、違う値が同じハッシュコードでもよい。
  // 出力で確かめるのは、等しい値のハッシュコードがそろい、HashSet や Dictionary で同じ値として見つかること。
  // HashSet は、ハッシュコードと Equals の両方が合ったときだけ同じ要素とみなすので、要素数と Contains の結果でわかる。
  '07-equality-and-operators/ex1': {
    'X だけを比べた': [[' && Y == other.Y', '']],
    'Y だけを比べた': [['X == other.X && ', '']],
    'どちらかが同じならよい': [['X == other.X && Y == other.Y', '(X == other.X || Y == other.Y)']],
    'Equals で null を調べない': [['other is not null && X == other.X', 'X == other!.X']],
    '== で同じオブジェクトかを調べた': [['left is null ? right is null : left.Equals(right)', 'ReferenceEquals(left, right)']],
    '== で左の null を調べない': [['left is null ? right is null : left.Equals(right)', 'left!.Equals(right)']],
    'null どうしを等しくしない': [['left is null ? right is null :', 'left is null ? false :']],
    '左が null ならいつも等しい': [['left is null ? right is null :', 'left is null ? true :']],
    '!= が == と同じ': [['!(left == right)', 'left == right']],
    '!= がいつも true': [['!(left == right)', 'true']],
    '!= は片方が null ならいつも false': [['!(left == right)', 'left is null || right is null ? false : !left.Equals(right)']],
    '!= で左だけが null のときに止まる': [['!(left == right)', 'left is null && right is null ? false : !left!.Equals(right)']],
    '== だけを正しく書き、Equals は Y だけを比べた': [
      ['X == other.X && ', ''],
      ['left is null ? right is null : left.Equals(right)', 'left is null ? right is null : right is not null && left.X == right.X && left.Y == right.Y'],
    ],
    'X と Y の両方が違うときも等しいとした': [['X == other.X && Y == other.Y', '(X == other.X) == (Y == other.Y)']],
    '== で左の Y が大きいときも等しいとした': [['left is null ? right is null : left.Equals(right)', 'left is null ? right is null : right is not null && left.X == right.X && left.Y >= right.Y']],
    '== で左の X が大きいときも等しいとした': [['left is null ? right is null : left.Equals(right)', 'left is null ? right is null : right is not null && left.X >= right.X && left.Y == right.Y']],
    '!= で左の Y が大きいときを見落とした': [['!(left == right)', 'left is null ? right is not null : right is null || left.X != right.X || left.Y < right.Y']],
    '!= で左の X が大きいときを見落とした': [['!(left == right)', 'left is null ? right is not null : right is null || left.X < right.X || left.Y != right.Y']],
    'object 用の Equals が参照を比べる': [['Equals(obj as Point2)', 'base.Equals(obj)']],
    '自分自身と等しくない': [['other is not null && ', 'other is not null && !ReferenceEquals(this, other) && ']],
    '(3, 4) だけを等しいとした': [['X == other.X && Y == other.Y', 'X == 3 && Y == 4 && other.X == 3 && other.Y == 4']],
    'ハッシュコードを作らない': [['HashCode.Combine(X, Y)', 'base.GetHashCode()']],
  },
  '07-equality-and-operators/ex2': {
    '> に同じ金額を含めた': [['l.Yen > r.Yen', 'l.Yen >= r.Yen']],
    '< に同じ金額を含めた': [['l.Yen < r.Yen', 'l.Yen <= r.Yen']],
    '> がいつも true': [['l.Yen > r.Yen', 'true']],
    '< がいつも true': [['l.Yen < r.Yen', 'true']],
    '> と < が逆': [['l.Yen > r.Yen', 'l.Yen 仮 r.Yen'], ['l.Yen < r.Yen', 'l.Yen > r.Yen'], ['仮', '<']],
    '> でいつも 900 円と比べた': [['l.Yen > r.Yen', 'l.Yen > 900']],
    '> で 1 円の差を無視した': [['l.Yen > r.Yen', 'l.Yen > r.Yen + 1']],
    '< で 1 円の差を無視した': [['l.Yen < r.Yen', 'l.Yen + 1 < r.Yen']],
    '< は差が 600 円のときだけ': [['l.Yen < r.Yen', 'r.Yen - l.Yen == 600']],
    '単価をいつも 300 円にした': [['m.Yen * k', '300 * k']],
    '< でいつも 900 円と比べた': [['l.Yen < r.Yen', 'l.Yen < 900']],
    '個数を掛けない': [['m.Yen * k', 'm.Yen']],
    'いつも 3 個': [['m.Yen * k', 'm.Yen * 3']],
    '右の金額を足さない': [['l.Yen + r.Yen', 'l.Yen']],
    '左の金額を足さない': [['l.Yen + r.Yen', 'r.Yen']],
  },
  '07-equality-and-operators/ex3': {
    '幅をいつも 3 にした': [['y * width + x', 'y * 3 + x']],
    '幅をいつも 2 にした': [['y * width + x', 'y * 2 + x']],
    '高さを掛けた': [['y * width + x', 'y * height + x']],
    '読むときだけ y を忘れた': [['get => _cells[y * width + x]', 'get => _cells[x]']],
    '書くときだけ y を忘れた': [['set => _cells[y * width + x]', 'set => _cells[x]']],
    '足しただけ': [['y * width + x', 'x + y']],
    '前の値に足し込んだ': [['= value;', '+= value;']],
    '何も書かない': [['set => _cells[y * width + x] = value;', 'set { }']],
  },
  '07-equality-and-operators/ex4': {
    '列だけを比べた': [[' && Number == other.Number', '']],
    '列を同じ文字列オブジェクトかで比べた': [['Row == other.Row', 'ReferenceEquals(Row, other.Row)']],
    '列が別の文字列オブジェクトなら、番号を比べずに等しいとした': [['obj is Seat other && Row == other.Row && Number == other.Number', 'ReferenceEquals(this, obj) || (obj is Seat other && Row == other.Row && !ReferenceEquals(Row, other.Row))']],
    '番号だけを比べた': [['Row == other.Row && ', '']],
    '列と番号の両方が違うときも等しいとした': [['Row == other.Row && Number == other.Number', '(Row == other.Row) == (Number == other.Number)']],
    '型を調べない': [['obj is Seat other && Row == other.Row && Number == other.Number', 'Row == ((Seat)obj!).Row && Number == ((Seat)obj!).Number']],
    'Equals がいつも true': [['obj is Seat other && Row == other.Row && Number == other.Number', 'true']],
    '同じオブジェクトかを調べた': [['obj is Seat other && Row == other.Row && Number == other.Number', 'ReferenceEquals(this, obj)']],
    '自分自身と等しくない': [['obj is Seat other && ', 'obj is Seat other && !ReferenceEquals(this, obj) && ']],
    'A1 だけを等しいとした': [['Row == other.Row && Number == other.Number', 'Row == "A" && Number == 1 && other.Row == "A" && other.Number == 1']],
    'ハッシュコードを作らない': [['HashCode.Combine(Row, Number)', 'base.GetHashCode()']],
  },
  '07-equality-and-operators/ex5': {
    '繰り上げない': [[' + seconds / 60', ''], ['seconds % 60', 'seconds']],
    '分へ足し忘れた': [[' + seconds / 60', '']],
    '秒を直し忘れた': [['seconds % 60', 'seconds']],
    '60 秒ちょうどを繰り上げない': [[' + seconds / 60', ' + (seconds > 60 ? 1 : 0)'], ['seconds % 60', 'seconds > 60 ? seconds - 60 : seconds']],
    'いつも 1 分繰り上げた': [['seconds / 60', '1']],
    '59 秒で繰り上げた': [[' + seconds / 60', ' + (seconds >= 59 ? 1 : 0)'], ['seconds % 60', 'seconds >= 59 ? seconds - 60 : seconds']],
    '分の合計を 0 か 3 に決めつけた': [['l.Minutes + r.Minutes', '(l.Minutes == 0 ? 0 : 3)']],
    '右の分を足さない': [['l.Minutes + r.Minutes', 'l.Minutes']],
    '左の秒を足さない': [['l.Seconds + r.Seconds', 'r.Seconds']],
    '左の秒だけで繰り上げを決めた': [['seconds / 60', '(l.Seconds + l.Seconds) / 60']],
    '右の秒だけで繰り上げを決めた': [['seconds / 60', '(r.Seconds + r.Seconds) / 60']],
    '左の分を 2 回足した': [['l.Minutes + r.Minutes', 'l.Minutes + l.Minutes']],
    '右の分を 2 回足した': [['l.Minutes + r.Minutes', 'r.Minutes + r.Minutes']],
  },
};

const alternatives = {
  '01-value-and-reference/ex1': { 'var で受け取る': [['Score b', 'var b'], ['Board d', 'var d']] },
  '01-value-and-reference/ex2': {
    'b を先に残す': [['int temp = a;\n    a = b;\n    b = temp;', 'int temp = b;\n    b = a;\n    a = temp;']],
    'タプルで入れ替える': [['int temp = a;\n    a = b;\n    b = temp;', '(a, b) = (b, a);']],
  },
  '01-value-and-reference/ex3': { '0 から調べる': [
    ['    if (n > 0)\n', '    if (n == 0)\n    {\n        label = "";\n        return false;\n    }\n    if (n > 0)\n'],
    ['    if (n < 0)\n    {\n        label = "負";\n        return true;\n    }\n    label = "";\n    return false;', '    label = "負";\n    return true;'],
  ] },
  '01-value-and-reference/ex4': { '新しい struct を入れる': [['list[index] = score;', 'list[index] = new Score { Name = score.Name, Value = score.Value };']] },
  '01-value-and-reference/ex5': {
    '範囲外から調べる': [['    if (index >= 0 && index < source.Length)\n    {\n        cell = source[index];\n        return true;\n    }\n    cell = default;\n    return false;',
      '    if (index < 0 || index >= source.Length)\n    {\n        cell = default;\n        return false;\n    }\n    cell = source[index];\n    return true;']],
    '先に既定値を入れる': [['    cell = default;\n', ''], ['    if (index', '    cell = default;\n    if (index']],
  },
  '02-enums/ex1': { '季節の順番が違う': [['    Season.Spring => "花",\n', ''], ['    _ =>', '    Season.Spring => "花",\n    _ =>']] },
  '02-enums/ex2': {
    '|= と &= で書く': [['return current | item;', 'current |= item;\n    return current;'], ['return current & ~item;', 'current &= ~item;\n    return current;']],
    '足してから ^ で外す': [['current & ~item', '(current | item) ^ item']],
  },
  '02-enums/ex3': { 'ignoreCase の名前を書かない': [['ignoreCase: true, out Priority p) && Enum.IsDefined(p)', 'true, out Priority p) && Enum.IsDefined<Priority>(p)']] },
  '02-enums/ex4': {
    '3 項演算子で書く': [['    if (Enum.IsDefined(level))\n    {\n        return $"{level}";\n    }\n    return "不明";', '    return Enum.IsDefined(level) ? level.ToString() : "不明";']],
    '名前を 1 つずつ調べる': [['Enum.IsDefined(level)', 'level == Level.Low || level == Level.Mid || level == Level.High']],
  },
  '02-enums/ex5': {
    '2 回に分けて調べる': [['p.HasFlag(Permission.Read | Permission.Write)', 'p.HasFlag(Permission.Read) && p.HasFlag(Permission.Write)']],
    '& で取り出して比べる': [['p.HasFlag(Permission.Read | Permission.Write)', '(p & (Permission.Read | Permission.Write)) == (Permission.Read | Permission.Write)']],
  },
  '03-nullable/ex1': { 'HasValue で分ける': [['s?.ToString() ?? "欠席"', 's.HasValue ? $"{s.Value}" : "欠席"']] },
  '03-nullable/ex2': { 'null なら先に数えて次へ進む': [
    ['    total += w?.Length ?? 0;\n', ''], ['        missing++;\n    }\n', '        missing++;\n        continue;\n    }\n    total += w.Length;\n'],
  ] },
  '03-nullable/ex3': {
    'HasValue で分ける': [['value is int v', 'value.HasValue'], ['sum += v;', 'sum += value.Value;']],
    'if で返す': [['    return int.TryParse(text, out int n) ? n : null;', '    if (int.TryParse(text, out int n))\n    {\n        return n;\n    }\n    return null;']],
  },
  '03-nullable/ex4': {
    'is null で調べる': [['!score.HasValue', 'score is null']],
    '最後に分ける': [['    if (!score.HasValue)\n    {\n        return "未受験";\n    }\n', ''], ['score.Value >= 60', 'score >= 60'], ['return "不合格";', 'return score is null ? "未受験" : "不合格";']],
  },
  '03-nullable/ex5': { 'if で順に調べる': [['    return person?.Address?.City ?? "不明";', '    if (person is null || person.Address is null || person.Address.City is null)\n    {\n        return "不明";\n    }\n    return person.Address.City;']] },
  '04-tuples/ex1': { '変数に入れてから返す': [['return (a / b, a % b);', 'int quotient = a / b;\n    return (quotient, a - quotient * b);']] },
  '04-tuples/ex2': { '左辺の順番を変える': [['(first, second, third) = (second, third, first)', '(third, first, second) = (first, second, third)']] },
  '04-tuples/ex3': { 'タプルの代入で書く': [['        x = X;\n        y = Y;\n        z = Z;', '        (x, y, z) = (X, Y, Z);']] },
  '04-tuples/ex4': { '名前を付けて返す': [['(longest, longest.Length);', '(Word: longest, Length: longest.Length);']] },
  '04-tuples/ex5': {
    'Math.Min と Math.Max で書く': [['    if (a > b)\n    {\n        (a, b) = (b, a);\n    }\n    return (a, b);', '    return (Math.Min(a, b), Math.Max(a, b));']],
    '同じ数でも入れ替える': [['a > b', 'a >= b']],
  },
  '05-records/ex1': { 'record class と書く': [['record Tag', 'record class Tag']] },
  '05-records/ex2': {
    'false と比べて逆にする': [['!original.DarkMode', 'original.DarkMode == false']],
    '新しい record を作る': [
      ['original with { FontSize = original.FontSize + 4 }', 'new Settings(original.Lang, original.FontSize + 4, original.DarkMode)'],
      ['original with { DarkMode = !original.DarkMode }', 'new Settings(original.Lang, original.FontSize, !original.DarkMode)'],
    ],
  },
  '05-records/ex3': { 'TryGetValue で調べる': [['    totals[name] = totals.GetValueOrDefault(name) + count;', '    totals.TryGetValue(name, out int current);\n    totals[name] = current + count;']] },
  '05-records/ex4': {
    'Equals で比べる': [['card == target', 'card.Equals(target)']],
    'プロパティを 1 つずつ比べる': [['card == target', 'card.Suit == target.Suit && card.Number == target.Number']],
  },
  '05-records/ex5': {
    'with で書く': [['    p.X += dx;\n    p.Y += dy;\n    return p;', '    return p with { X = p.X + dx, Y = p.Y + dy };']],
    '新しい点を作る': [['    p.X += dx;\n    p.Y += dy;\n    return p;', '    return new Point(p.X + dx, p.Y + dy);']],
  },
  '06-pattern-matching/ex1': {
    '暑いほうから調べる': [['    < 0 => "凍える",\n    < 20 => "涼しい",\n    < 30 => "快適",\n    _ => "暑い",', '    >= 30 => "暑い",\n    >= 20 => "快適",\n    >= 0 => "涼しい",\n    _ => "凍える",']],
    'and で範囲を書く': [['< 20 =>', '>= 0 and < 20 =>'], ['< 30 =>', '>= 20 and < 30 =>']],
  },
  '06-pattern-matching/ex2': { '学生でないことも書く': [['{ Age: >= 65 }', '{ Age: >= 65, IsStudent: false }']] },
  '06-pattern-matching/ex3': { '個数を引き算で求める': [['["add", .. var items] => $"まとめて追加: {items.Length} 個"', '["add", ..] => $"まとめて追加: {cmd.Length - 1} 個"']] },
  '06-pattern-matching/ex4': {
    '文字列から調べる': [['    string s => $"文字 {s.Length} 個",\n', ''], ['    null =>', '    string s => $"文字 {s.Length} 個",\n    null =>']],
    'when で 0 を分ける': [['    0 => "ゼロ",\n', '    int n when n == 0 => "ゼロ",\n']],
  },
  '06-pattern-matching/ex5': {
    '位置パターンで書く': [['{ Weight: >= 10, IsFragile: true }', '(>= 10, true)'], ['{ IsFragile: true }', '(_, true)']],
    '10 kg 未満も書く': [['{ IsFragile: true }', '{ Weight: < 10, IsFragile: true }']],
  },
  '07-equality-and-operators/ex1': {
    'object.Equals に任せる': [['left is null ? right is null : left.Equals(right)', 'Equals(left, right)']],
    '自分でハッシュコードを計算する': [['HashCode.Combine(X, Y)', 'X * 31 + Y']],
    'タプルで比べる': [['X == other.X && Y == other.Y', '(X, Y) == (other.X, other.Y)']],
  },
  '07-equality-and-operators/ex2': { '左右を入れ替えて比べる': [['l.Yen < r.Yen', 'r > l']] },
  '07-equality-and-operators/ex3': { '縦に並べる': [['y * width + x', 'x * height + y']] },
  '07-equality-and-operators/ex4': { 'プロパティパターンで調べる': [['obj is Seat other && Row == other.Row && Number == other.Number', 'obj is Seat { Row: var r, Number: var n } && r == Row && n == Number']] },
  '07-equality-and-operators/ex5': {
    'すべて秒に直して計算する': [['        int seconds = l.Seconds + r.Seconds;\n        int minutes = l.Minutes + r.Minutes + seconds / 60;\n        return new Duration(minutes, seconds % 60);', '        int all = (l.Minutes + r.Minutes) * 60 + l.Seconds + r.Seconds;\n        return new Duration(all / 60, all % 60);']],
    'if で繰り上げる': [[' + seconds / 60', ''], ['        return new Duration(minutes, seconds % 60);', '        if (seconds >= 60)\n        {\n            minutes++;\n            seconds -= 60;\n        }\n        return new Duration(minutes, seconds);']],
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

/** 一時的な場所に答案を置き、ビルドしてから動かす。コンパイルできない答案では採点を確かめられない。 */
async function runSource(exercise, name, source) {
  const file = path.join(workspace, exercise, `${name}.cs`);
  await mkdir(path.dirname(file), { recursive: true });
  const current = await readFile(file, 'utf8').catch(() => undefined);
  if (current !== source) await writeFile(file, source, 'utf8');
  const build = await dotnet(['build', file, '--nologo', '--verbosity', 'quiet']);
  assert.ok(build.ok, `${exercise} ${name} をコンパイルできません。\n${build.log}`);
  const result = await dotnet(['run', '--file', file, '--no-build', '--no-launch-profile']);
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return result;
}

await mkdir(workspace, { recursive: true });

test('35 問すべてにファイルがあり、よくある間違いと別の正しい書き方を 1 つ以上書いてある', async () => {
  const files = (await readdir(codeRoot, { recursive: true })).map((file) => file.split(path.sep).join('/'));
  assert.deepEqual(files.filter((file) => /\/ex\d+\.cs$/.test(file)).sort(), exercises.map((name) => `${name}.cs`).sort());
  assert.deepEqual(Object.keys(mistakes).sort(), [...exercises].sort());
  assert.deepEqual(Object.keys(alternatives).sort(), [...exercises].sort());
  for (const name of exercises) {
    assert.ok(Object.keys(mistakes[name]).length > 0, `${name} のよくある間違いが空です。`);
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
      const number = attributes.id.match(/^types-[a-z]+-(\d)$/)?.[1];
      assert.equal(attributes.id, `types-${idNames[lesson]}-${number}`);
      assert.equal(attributes.starter, `types/${lesson}/ex${number}.starter.cs`);
      assert.equal(attributes.solution, `types/${lesson}/ex${number}.cs`);
      const output = node.children.filter((child) => child.type === 'code' && child.lang === 'text').at(-1)?.value;
      const expected = await readFile(path.join(codeRoot, lesson, `ex${number}.out`), 'utf8');
      assert.equal(normalizeOutput(output ?? ''), normalizeOutput(expected), `${attributes.id} の「期待される出力」が .out と違います。`);
      for (const hint of attributes.hints.data.estree.body[0].expression.elements) {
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
describe('型の演習を動かして採点する', { concurrency }, () => {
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
