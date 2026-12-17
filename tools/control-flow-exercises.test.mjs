// 制御フローの演習 35 問(`code/control-flow/**/exN.*`)を実際に動かして採点する。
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
const codeRoot = path.join(root, 'code/control-flow');
const docsRoot = path.join(root, 'src/content/docs/control-flow');
// 答案を決まった場所に書くと、2 回目からは前回のビルドが使われて速い。
const workspace = path.join(root, 'node_modules/.cache/control-flow-exercises');
const concurrency = Math.min(availableParallelism(), 8);
const lessons = ['01-if', '02-switch', '03-loops', '04-arrays', '05-collections', '06-methods', '07-exceptions'];
const exercises = lessons.flatMap((lesson) => [1, 2, 3, 4, 5].map((number) => `${lesson}/ex${number}`));

/**
 * 解答を書き換えて、別の答案を作る。`[元の文字列, 新しい文字列]` を順に当てる。
 * 同じ分岐を写す演習があるので、見つかった場所をすべて置き換える。
 */
function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.ok(source.includes(from), `解答に「${from}」がありません。`);
    return source.replaceAll(from, to);
  }, solution);
}

// 01-if/ex4 の解答にある 2 つの分岐。5 枚のレシートで同じものを使う。
const pointBranch = `if (total >= 3000)
{
    point = 50;
}
else if (total >= 1000)
{
    point = 10;
}
else
{
    point = 0;
}
`;
const discountBranch = `if (count >= 10)
{
    discount = 10;
}
else if (count >= 5)
{
    discount = 5;
}
else
{
    discount = 0;
}
`;

/** 2〜5 枚目のどれか 1 枚で、片方の分岐だけを写し忘れた答案。前のレシートの答えが残る。 */
const forgottenBranches = Object.fromEntries([
  [2, 'total = 1500;\ncount = 5;\n\n'],
  [3, 'total = 3500;\ncount = 4;\n\n'],
  [4, 'total = 1000;\ncount = 10;\n\n'],
  [5, 'total = 999;\ncount = 7;\n\n'],
].flatMap(([number, values]) => [
  [`${number} 枚目のポイントの分岐がない`, [[values + pointBranch, values]]],
  [`${number} 枚目の割引の分岐がない`, [[`${values}${pointBranch}\n${discountBranch}`, values + pointBranch]]],
]));

// 真ん中の枝を境目ちょうどだけにし、else も条件付きにした答案。
// どの枝にも進まない 1500 円と 7 個では、前のレシートの答えが残る。
const pointKeepsPrevious = [
  ['int point;', 'int point = 0;'],
  ['total >= 1000', 'total == 1000'],
  ['else\n{\n    point = 0;', 'else if (total < 1000)\n{\n    point = 0;'],
];
const discountKeepsPrevious = [
  ['int discount;', 'int discount = 0;'],
  ['count >= 5', 'count == 5'],
  ['else\n{\n    discount = 0;', 'else if (count < 5)\n{\n    discount = 0;'],
];

/** 名前: 置き換えの一覧。1 組だけのときも配列の配列で書く。 */
const mistakes = {
  '01-if/ex1': { '条件が逆': [['== 0', '!= 0']] },
  '01-if/ex2': {
    '64 歳を含めない': [['age <= 64', 'age < 64']],
    '1000 円の枝がない': [['else if (age <= 64)\n{\n    fare = 1000;\n}\n', '']],
    '子供料金の 2 枝がない': [['if (age <= 5)\n{\n    fare = 0;\n}\nelse if (age <= 12)\n{\n    fare = 500;\n}\nelse if (age <= 64)', 'if (age <= 64)']],
    '5 歳を含めない': [['age <= 5)', 'age < 5)']],
    '12 歳を含めない': [['age <= 12', 'age < 12']],
    '<= をすべて == にした': [['<=', '==']],
    '5 歳だけ == にした': [['age <= 5)', 'age == 5)']],
    '12 歳だけ == にした': [['age <= 12', 'age == 12']],
    '64 歳だけ == にした': [['age <= 64', 'age == 64']],
  },
  '01-if/ex3': {
    'いつも平年': [['(year % 4 == 0 && year % 100 != 0) || year % 400 == 0', 'false']],
    '400 年の決まりを忘れた': [[' || year % 400 == 0', '']],
    '100 年の決まりを忘れた': [[' && year % 100 != 0', '']],
    '4 年の決まりを忘れた': [['year % 4 == 0 && ', '']],
  },
  '01-if/ex4': {
    '3000 円ちょうどだけ': [['total >= 3000', 'total == 3000']],
    '3000 円を含めない': [['total >= 3000', 'total > 3000']],
    '10 個を含めない': [['count >= 10', 'count > 10']],
    '10 個ちょうどだけ': [['count >= 10', 'count == 10']],
    '順番を直さず代入する数だけ入れ替えた': [
      ['total >= 3000', 'total >= 仮'], ['total >= 1000', 'total >= 3000'], ['total >= 仮', 'total >= 1000'],
      ['count >= 10', 'count >= 仮'], ['count >= 5', 'count >= 10'], ['count >= 仮', 'count >= 5'],
    ],
    '1000 円を含めない': [['total >= 1000', 'total > 1000']],
    '5 個を含めない': [['count >= 5', 'count > 5']],
    '1000 円と 5 個だけ == にした': [['total >= 1000', 'total == 1000'], ['count >= 5', 'count == 5']],
    '個数ではなく金額で割引を決めた': [['count >= 10', 'total >= 3000'], ['count >= 5', 'total >= 1000']],
    '金額ではなく個数でポイントを決めた': [['total >= 3000', 'count >= 10'], ['total >= 1000', 'count >= 5']],
    '1000 円ちょうどと 1000 円未満だけ調べた': pointKeepsPrevious,
    '5 個ちょうどと 5 個未満だけ調べた': discountKeepsPrevious,
    '金額も個数も、境目ちょうどと未満だけ調べた': [...pointKeepsPrevious, ...discountKeepsPrevious],
    ...forgottenBranches,
  },
  '01-if/ex5': {
    'チケットを無視': [['(hasTicket || isMember)', 'isMember']],
    '会員証を無視': [['(hasTicket || isMember)', 'hasTicket']],
    '持ち物を無視': [[' && (hasTicket || isMember)', '']],
    '満員を無視': [['!hallFull && ', '']],
    '両方の持ち物が要る': [['hasTicket || isMember', 'hasTicket && isMember']],
    'かっこがない': [['(hasTicket || isMember)', 'hasTicket || isMember']],
    'かっこがなく、順番も逆': [['(hasTicket || isMember)', 'isMember || hasTicket']],
    '満員を無視して片方だけ許可': [['!hallFull && (hasTicket || isMember)', 'hasTicket != isMember']],
    '両方ある人を入れない': [['hasTicket || isMember', 'hasTicket != isMember']],
  },
  '02-switch/ex1': {
    '3 月がない': [['    case 3:\n', '']],
    '1 月がない': [['    case 1:\n', '']],
    '2 月がない': [['    case 2:\n', '']],
    '12 月がない': [['    case 12:\n', '']],
    '春の枝がない': [['    case 3:\n    case 4:\n    case 5:\n        season = "春";\n        break;\n', '']],
    '夏の枝がない': [['    case 6:\n    case 7:\n    case 8:\n        season = "夏";\n        break;\n', '']],
    '秋の枝がない': [['    case 9:\n    case 10:\n    case 11:\n        season = "秋";\n        break;\n', '']],
    '冬の枝がない': [['    case 12:\n    case 1:\n    case 2:\n        season = "冬";\n        break;\n', '']],
    'default がない': [['string season;', 'string season = "";'],
      ['    default:\n        season = "範囲外";\n        break;\n', '']],
  },
  '02-switch/ex2': {
    '黄と青が逆': [['1 => "黄"', '1 => "青"'], ['2 => "青"', '2 => "黄"']],
    '赤の腕がない': [['    0 => "赤",\n', '']],
    '黄の腕がない': [['    1 => "黄",\n', '']],
    '青の腕がない': [['    2 => "青",\n', '']],
    '故障も青にした': [['"故障"', '"青"']],
  },
  '02-switch/ex3': {
    '3000 g を含めない': [['<= 3000', '< 3000']],
    '500 g を含めない': [['<= 500', '< 500']],
    '400 円の腕がない': [['    <= 1000 => 400,\n', '']],
    '1000 g を含めない': [['<= 1000', '< 1000']],
    '3000 g を超えても 700 円': [['_ => 1200', '_ => 700']],
    '<= をすべて省いた': [['<= 500', '500'], ['<= 1000', '1000'], ['<= 3000', '3000']],
    '500 だけ <= を省いた': [['<= 500', '500']],
    '1000 だけ <= を省いた': [['<= 1000', '1000']],
    '3000 だけ <= を省いた': [['<= 3000', '3000']],
  },
  '02-switch/ex4': {
    '火がない': [['    case "火":\n', '']],
    '木がない': [['    case "木":\n', '']],
    '水の枝がない': [['    case "水":\n        Console.WriteLine($"{day}曜日: 資源ごみ");\n        break;\n', '']],
    'default がない': [['    default:\n        Console.WriteLine($"{day}曜日: 収集なし");\n        break;\n', '']],
    'それ以外も資源ごみ': [['収集なし', '資源ごみ']],
  },
  '02-switch/ex5': {
    '大当たりで 3 の倍数を忘れた': [['n % 3 == 0 && n % 5 == 0', 'n % 5 == 0']],
    '大当たりで 5 の倍数を忘れた': [['n % 3 == 0 && n % 5 == 0', 'n % 3 == 0']],
    'どちらかで割り切れれば大当たり': [['n % 3 == 0 && n % 5 == 0', 'n % 3 == 0 || n % 5 == 0']],
    '当たりの条件が 5 の倍数以外': [['n when n % 3 == 0 =>', 'n when n % 5 != 0 =>']],
    '順番が逆': [['n % 3 == 0 && n % 5 == 0 => "大当たり"', 'n % 3 == 0 => "当たり"'],
      ['n when n % 3 == 0 => "当たり",\n    _', 'n when n % 3 == 0 && n % 5 == 0 => "大当たり",\n    _']],
  },
  '03-loops/ex1': { '100 を足さない': [['i <= 100', 'i < 100']] },
  '03-loops/ex2': { '30 を表示しない': [['i <= 30', 'i < 30']], '空白がない': [['{i} ', '{i}']] },
  '03-loops/ex3': { '1 個ずつ少ない': [['int i = 0', 'int i = 1']], '改行がない': [['Console.WriteLine();', '']] },
  '03-loops/ex4': { '1 日多い': [['money < 1000', 'money <= 1000']] },
  '03-loops/ex5': { 'break と continue が逆': [['continue;', 'stop;'], ['break;', 'continue;'], ['stop;', 'break;']] },
  '04-arrays/ex1': { '最低を調べない': [['min = t;', '']] },
  '04-arrays/ex2': { '先頭の語を表示しない': [['i <= words.Length', 'i < words.Length']] },
  '04-arrays/ex3': { '店ごとに 0 へ戻さない': [['    int rowSum = 0;\n', ''], ['int total = 0;', 'int total = 0;\nint rowSum = 0;']] },
  '04-arrays/ex4': { '先頭をとばす': [['int i = 0', 'int i = 1']] },
  '04-arrays/ex5': { '金曜を含めない': [['2..5', '2..4']], '水曜を 3 番と数えた': [['2..5', '3..6']], '最後の 1 日だけ': [['^2..', '^1..']] },
  '05-collections/ex1': { '末尾に足した': [['names.Insert(0, "山田")', 'names.Add("山田")']] },
  '05-collections/ex2': { '品物の数を数えた': [['total += price', 'total++']] },
  '05-collections/ex3': {
    '1 を末尾に置いた': [['[-1, ..data]', '[..data, 1]']],
    '-1 を末尾に置いた': [['[-1, ..data]', '[..data, -1]']],
    '先頭に 1 を置いた': [['[-1, ..data]', '[1, ..data]']],
    '重複も数えた': [['unique.Count', 'data.Length']],
  },
  '05-collections/ex4': { '今の数に足さない': [['current + amounts[i]', 'amounts[i]']] },
  '05-collections/ex5': { '見るだけ': [['Dequeue', 'Peek'], ['Pop', 'Peek']] },
  '06-methods/ex1': { '足した': [['width * height', 'width + height']] },
  '06-methods/ex2': {
    'double に変換しない': [['(double)sum', 'sum']],
    '割った後で変換した': [['(double)sum / values.Length', '(double)(sum / values.Length)']],
  },
  '06-methods/ex3': { '指数と掛けた': [['b * Power(b, exponent - 1)', 'b * exponent']] },
  '06-methods/ex4': { '200 円を含めない': [['price >= 200', 'price > 200']] },
  '06-methods/ex5': { '杯数を忘れた': [['"紅茶", 3', '"紅茶"']] },
  '07-exceptions/ex1': { '無視した文字を表示しない': [['Console.WriteLine($"{text} は無視しました");', '']] },
  '07-exceptions/ex2': {
    'どの例外も範囲外と表示した': [['    catch (IndexOutOfRangeException)\n    {\n        Console.WriteLine("範囲外でした");\n    }\n', ''],
      ['ほかの失敗', '範囲外でした']],
    'finally がない': [['    finally\n    {\n        Console.WriteLine("後片付け");\n    }\n', '']],
    'finally ではなく try/catch の後ろに書いた': [['    finally\n    {\n        Console.WriteLine("後片付け");\n    }\n', '    Console.WriteLine("後片付け");\n']],
  },
  '07-exceptions/ex3': {
    '0 歳と 150 歳も範囲外': [['age < 0 || age > 150', 'age <= 0 || age >= 150']],
    '0 歳だけ範囲外': [['age < 0', 'age <= 0']],
    '150 歳だけ範囲外': [['age > 150', 'age >= 150']],
  },
  '07-exceptions/ex4': { '理由が逆': [['数字ではない', '仮'], ['番号がない', '数字ではない'], ['仮', '番号がない']] },
  '07-exceptions/ex5': { '記録が書き換わる': [['catch (InvalidOperationException)\n', 'catch (InvalidOperationException ex)\n'], ['throw;', 'throw ex;']] },
};

const alternatives = {
  '01-if/ex2': { '未満で比べる': [['age <= 5)', 'age < 6)'], ['age <= 12', 'age < 13'], ['age <= 64', 'age < 65']] },
  '01-if/ex3': {
    '400 年の決まりから書く': [['(year % 4 == 0 && year % 100 != 0) || year % 400 == 0', 'year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)']],
    '4 の倍数を先にまとめる': [['(year % 4 == 0 && year % 100 != 0) || year % 400 == 0', 'year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)']],
  },
  '01-if/ex4': { '大きいかどうかで比べる': [['total >= 3000', 'total > 2999'], ['count >= 10', 'count > 9']] },
  '01-if/ex5': {
    '持ち物から調べる': [['!hallFull && (hasTicket || isMember)', '(isMember || hasTicket) && !hallFull']],
    'false と比べる': [['!hallFull', 'hallFull == false']],
  },
  '02-switch/ex1': { '冬の月の順番が違う': [['case 12:\n    case 1:\n    case 2:', 'case 1:\n    case 2:\n    case 12:']] },
  '02-switch/ex2': { '番号の順番が違う': [['    0 => "赤",\n    1 => "黄",\n    2 => "青",', '    2 => "青",\n    1 => "黄",\n    0 => "赤",']] },
  '02-switch/ex3': { '重いほうから調べる': [
    ['    <= 500 => 200,\n    <= 1000 => 400,\n    <= 3000 => 700,\n    _ => 1200,', '    > 3000 => 1200,\n    > 1000 => 700,\n    > 500 => 400,\n    _ => 200,'],
  ] },
  '02-switch/ex4': { '水から調べる': [
    ['    case "火":\n    case "木":\n        Console.WriteLine($"{day}曜日: 燃えるごみ");\n        break;\n', ''],
    ['    default:', '    case "木":\n    case "火":\n        Console.WriteLine($"{day}曜日: 燃えるごみ");\n        break;\n    default:'],
  ] },
  '02-switch/ex5': { '15 で割り切れるかを調べる': [['n % 3 == 0 && n % 5 == 0', 'n % 15 == 0']] },
  '03-loops/ex2': { '行末に空白がない': [['Console.Write($"{i} ");', 'Console.Write(i == 3 ? $"{i}" : $" {i}");']] },
  '05-collections/ex3': { '空の HashSet に足す': [['new HashSet<int>(data);', 'new HashSet<int>();\nforeach (int value in data)\n{\n    unique.Add(value);\n}']] },
  '05-collections/ex4': { 'ContainsKey で調べる': [['stock.TryGetValue(names[i], out int current)', 'stock.ContainsKey(names[i])'], ['= current + amounts[i]', '+= amounts[i]']] },
  '06-methods/ex2': {
    '個数を double にする': [['(double)sum / values.Length', 'sum / (double)values.Length']],
    '合計を double で数える': [['int sum', 'double sum'], ['(double)sum', 'sum']],
  },
  '07-exceptions/ex2': { '例外を変数で受け取る': [['catch (IndexOutOfRangeException)', 'catch (IndexOutOfRangeException ex)'], ['"範囲外でした"', 'ex is null ? "" : "範囲外でした"']] },
  '07-exceptions/ex3': {
    '範囲の中なら戻る': [['age < 0 || age > 150', '!(age >= 0 && age <= 150)']],
    'nameof で名前を渡す': [['("age")', '(nameof(age))']],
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

test('35 問すべてにファイルがあり、よくある間違いを 1 つ以上書いてある', async () => {
  const files = (await readdir(codeRoot, { recursive: true })).map((file) => file.split(path.sep).join('/'));
  assert.deepEqual(files.filter((file) => /\/ex\d+\.cs$/.test(file)).sort(), exercises.map((name) => `${name}.cs`).sort());
  assert.deepEqual(Object.keys(mistakes).sort(), [...exercises].sort());
  for (const name of exercises) {
    assert.ok(Object.keys(mistakes[name]).length > 0, `${name} のよくある間違いが空です。`);
  }
  for (const name of Object.keys(alternatives)) assert.ok(exercises.includes(name), name);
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
      const number = attributes.id.match(/^cf-[a-z]+-(\d)$/)?.[1];
      assert.equal(attributes.id, `cf-${lesson.slice(3)}-${number}`);
      assert.equal(attributes.starter, `control-flow/${lesson}/ex${number}.starter.cs`);
      assert.equal(attributes.solution, `control-flow/${lesson}/ex${number}.cs`);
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

describe('制御フローの演習を動かして採点する', { concurrency }, () => {
  for (const exercise of exercises) {
    const read = (extension) => readFile(path.join(codeRoot, exercise + extension), 'utf8');

    test(`${exercise}: 初期コードは動くが不合格`, async () => {
      const [starter, expected] = await Promise.all([read('.starter.cs'), read('.out')]);
      assert.match(starter, /\/\/ TODO(?: \d)?: /, '書く場所を // TODO: で示してください。');
      const result = await runSource(exercise, 'starter', starter);
      assert.ok(result.ok, result.log);
      assert.equal(gradeOutput(expected, result.stdout).correct, false, '何も書かずに合格します。');
    });

    for (const [index, [name, edits]] of Object.entries({ 解答: [], ...alternatives[exercise] }).entries()) {
      test(`${exercise}: 合格する — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        assert.doesNotMatch(solution, /TODO/);
        const result = await runSource(exercise, `accepted-${index}`, rewrite(solution, edits));
        assert.ok(result.ok, result.log);
        assert.deepEqual(gradeOutput(expected, result.stdout).diff, []);
      });
    }

    for (const [index, [name, edits]] of Object.entries(mistakes[exercise]).entries()) {
      test(`${exercise}: 不合格になる — ${name}`, async () => {
        const [solution, expected] = await Promise.all([read('.cs'), read('.out')]);
        const result = await runSource(exercise, `mistake-${index}`, rewrite(solution, edits));
        // 途中で止まった答案は、画面でも合格にならない。
        assert.equal(result.ok && gradeOutput(expected, result.stdout).correct, false,
          'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
  }
});
