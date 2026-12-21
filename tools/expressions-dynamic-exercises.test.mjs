// 「式ツリーと dynamic」の演習(`code/advanced/10-expressions-and-dynamic/exN.*`)を実際に動かして採点する。
// 初期コードとよくある間違いは不合格、解答と正しい別解は合格になることを確かめる。
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gradeOutput } from '../src/lib/grading.mjs';
import { createExerciseBatch } from './exercise-batch.mjs';

const folder = new URL('../code/advanced/10-expressions-and-dynamic/', import.meta.url);
const batch = createExerciseBatch('expressions-dynamic');
const read = async (name) => (await readFile(new URL(name, folder), 'utf8')).replaceAll('\r\n', '\n');

// 演習1: 名前で項目を探して、型を確かめる所
const findProperty = `    PropertyInfo? property = typeof(T).GetProperties()
        .FirstOrDefault(p => p.Name == name);
    if (property is null || property.PropertyType != typeof(int))
    {
        return null;
    }
`;
const buildReader = `    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    MemberExpression body = Expression.Property(x, property);
    return Expression.Lambda<Func<T, int>>(body, x);
`;
// 演習2: 訳す決まりの全体
const translateBody = `string? Translate(Expression node) => node switch
{
    MemberExpression { Expression: ParameterExpression } item => item.Member.Name,
    ConstantExpression { Value: int number } => $"{number}",
    ConstantExpression { Value: string text } => $"'{text}'",
    BinaryExpression b => Join(Translate(b.Left), Word(b.NodeType), Translate(b.Right)),
    _ => null,
};
`;
const joinBody = '    left is null || word is null || right is null ? null : $"{left} {word} {right}";';
// 演習3: 値段を取り出して分ける所
const describeBody = `    var items = (IDictionary<string, object?>)card;
    if (!items.TryGetValue("Price", out object? price) || price is null)
    {
        return $"{name} 値段なし";
    }
    return price is int yen ? $"{name} {yen} 円" : $"{name} 値段が読めない";
`;

/** 演習ごとの答案。編集は `[元の文字列, 新しい文字列]` の一覧で、元の文字列は解答に 1 か所だけある。 */
const exercises = {
  ex1: {
    wrong: {
      '型を確かめなかった': [[' || property.PropertyType != typeof(int)', '']],
      '大文字と小文字を区別しなかった': [['p => p.Name == name', 'p => string.Equals(p.Name, name, StringComparison.OrdinalIgnoreCase)']],
      'Expression.Property の名前探しに任せた': [[findProperty + buildReader, `    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    try
    {
        MemberExpression body = Expression.Property(x, name!);
        return Expression.Lambda<Func<T, int>>(body, x);
    }
    catch (ArgumentException)
    {
        return null;
    }
`]],
      'フィールドも探した': [[findProperty + buildReader, `    if (string.IsNullOrEmpty(name))
    {
        return null;
    }
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    try
    {
        MemberExpression body = Expression.PropertyOrField(x, name);
        if (body.Member.Name != name)
        {
            return null;
        }
        return Expression.Lambda<Func<T, int>>(body, x);
    }
    catch (ArgumentException)
    {
        return null;
    }
`]],
      'GetProperty に null を渡した': [[`typeof(T).GetProperties()
        .FirstOrDefault(p => p.Name == name)`, 'typeof(T).GetProperty(name!)']],
      '引数の名前を決めなかった': [['Expression.Parameter(typeof(T), "x")', 'Expression.Parameter(typeof(T))']],
      'Fruit の項目だけを探した': [['typeof(T).GetProperties()', 'typeof(Fruit).GetProperties()']],
      '引数の名前を項目の名前にした': [['Expression.Parameter(typeof(T), "x")', 'Expression.Parameter(typeof(T), name)']],
      '名前を見ずに最初の int を選んだ': [['p => p.Name == name', 'p => p.PropertyType == typeof(int)']],
      '名前の始めの部分だけで探した': [['p => p.Name == name', 'p => !string.IsNullOrEmpty(name) && p.Name.StartsWith(name)']],
      '名前の終わりの部分だけで探した': [['p => p.Name == name', 'p => !string.IsNullOrEmpty(name) && p.Name.EndsWith(name)']],
      '文字列でなければ読めるとした': [['property.PropertyType != typeof(int)', 'property.PropertyType == typeof(string)']],
      '値の型なら読めるとした': [['property.PropertyType != typeof(int)', '!property.PropertyType.IsValueType']],
      'ラムダ式の引数を作り直した': [['Expression.Lambda<Func<T, int>>(body, x)', 'Expression.Lambda<Func<T, int>>(body, Expression.Parameter(typeof(T), "x"))']],
    },
    right: {
      '見つけた後に例外で型を確かめた': [[findProperty + buildReader, `    PropertyInfo? property = typeof(T).GetProperties()
        .FirstOrDefault(p => p.Name == name);
    if (property is null)
    {
        return null;
    }
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    try
    {
        return Expression.Lambda<Func<T, int>>(Expression.Property(x, property), x);
    }
    catch (ArgumentException)
    {
        return null;
    }
`]],
      'GetProperty の前に null と空を断った': [[`    PropertyInfo? property = typeof(T).GetProperties()
        .FirstOrDefault(p => p.Name == name);
`, `    if (string.IsNullOrEmpty(name))
    {
        return null;
    }
    PropertyInfo? property = typeof(T).GetProperty(name);
`]],
      '名前を確かめてから Expression.Property に名前を渡した': [[findProperty + buildReader, `    if (!typeof(T).GetProperties().Any(p => p.Name == name))
    {
        return null;
    }
    ParameterExpression x = Expression.Parameter(typeof(T), "x");
    MemberExpression body = Expression.Property(x, name!);
    if (body.Type != typeof(int))
    {
        return null;
    }
    return Expression.Lambda<Func<T, int>>(body, x);
`]],
      'Where と型の条件でまとめて探した': [[`typeof(T).GetProperties()
        .FirstOrDefault(p => p.Name == name);`, `typeof(T).GetProperties()
        .Where(p => p.Name == name && p.PropertyType == typeof(int))
        .FirstOrDefault();`]],
      'foreach で探した': [[findProperty, `    PropertyInfo? property = null;
    foreach (PropertyInfo p in typeof(T).GetProperties())
    {
        if (p.Name == name && p.PropertyType == typeof(int))
        {
            property = p;
        }
    }
    if (property is null)
    {
        return null;
    }
`]],
      'MakeMemberAccess で組み立てた': [['Expression.Property(x, property)', 'Expression.MakeMemberAccess(x, property)']],
      '空と null を除いて GetProperty で型も指定した': [[findProperty, `    if (string.IsNullOrEmpty(name))
    {
        return null;
    }
    PropertyInfo? property = typeof(T).GetProperty(name, typeof(int));
    if (property is null)
    {
        return null;
    }
`]],
    },
  },
  ex2: {
    wrong: {
      '項目の項目も訳した': [['MemberExpression { Expression: ParameterExpression } item', 'MemberExpression item']],
      '文字列を囲まなかった': [[`$"'{text}'"`, 'text']],
      '== をそのまま書いた': [['ExpressionType.Equal => "="', 'ExpressionType.Equal => "=="']],
      '片側が訳せなくてもつないだ': [[joinBody, '    $"{left} {word} {right}";']],
      '|| も訳した': [['    ExpressionType.AndAlso => "AND",\n', '    ExpressionType.AndAlso => "AND",\n    ExpressionType.OrElse => "OR",\n']],
      'null の定数を空の文字列にした': [['ConstantExpression { Value: string text } => $"\'{text}\'"', 'ConstantExpression { Type: var type } c when type == typeof(string) => $"\'{c.Value}\'"']],
      '定数をすべて囲んだ': [['    ConstantExpression { Value: int number } => $"{number}",\n', ''], ['ConstantExpression { Value: string text } => $"\'{text}\'"', 'ConstantExpression { Value: not null } c => $"\'{c.Value}\'"']],
      'つなぎ方の名前をそのまま使った': [['BinaryExpression b => Join(Translate(b.Left), Word(b.NodeType), Translate(b.Right))', 'BinaryExpression b => Join(Translate(b.Left), b.NodeType.ToString(), Translate(b.Right))']],
      '比べる順番を入れ替えた': [['Join(Translate(b.Left), Word(b.NodeType), Translate(b.Right))', 'Join(Translate(b.Right), Word(b.NodeType), Translate(b.Left))']],
      'int と文字列以外の定数もそのまま書いた': [['ConstantExpression { Value: int number } => $"{number}"', 'ConstantExpression { Value: not null and not string } value => $"{value.Value}"']],
      '項目を C# の書き方のまま書いた': [['item => item.Member.Name', 'item => item.ToString()']],
      '&& を 1 段だけ訳した': [[translateBody, `string? Translate(Expression node) => node switch
{
    BinaryExpression { NodeType: ExpressionType.AndAlso } b => Join(Compare(b.Left), "AND", Compare(b.Right)),
    _ => Compare(node),
};

// 比べる式を 1 つだけ訳す
string? Compare(Expression node) => node switch
{
    MemberExpression { Expression: ParameterExpression } item => item.Member.Name,
    ConstantExpression { Value: int number } => $"{number}",
    ConstantExpression { Value: string text } => $"'{text}'",
    BinaryExpression { NodeType: not ExpressionType.AndAlso } b => Join(Compare(b.Left), Word(b.NodeType), Compare(b.Right)),
    _ => null,
};
`]],
      '項目の項目だけを断った': [['MemberExpression { Expression: ParameterExpression } item', 'MemberExpression { Expression: not MemberExpression } item']],
      '>= も訳した': [['    ExpressionType.LessThan => "<",\n', '    ExpressionType.LessThan => "<",\n    ExpressionType.GreaterThanOrEqual => ">=",\n']],
      '空の文字列を断った': [['ConstantExpression { Value: string text } => $"\'{text}\'"', 'ConstantExpression { Value: string text } when text != "" => $"\'{text}\'"']],
      '!= も訳した': [['    ExpressionType.Equal => "=",\n', '    ExpressionType.Equal => "=",\n    ExpressionType.NotEqual => "<>",\n']],
    },
    right: {
      'switch 文と if で書いた': [[translateBody, `string? Translate(Expression node)
{
    switch (node)
    {
        case MemberExpression item when item.Expression is ParameterExpression:
            return item.Member.Name;
        case ConstantExpression value when value.Value is int number:
            return number.ToString();
        case ConstantExpression value when value.Value is string text:
            return "'" + text + "'";
        case BinaryExpression b:
            string? left = Translate(b.Left);
            string? right = Translate(b.Right);
            string? word = Word(b.NodeType);
            if (left == null || right == null || word == null)
            {
                return null;
            }
            return left + " " + word + " " + right;
        default:
            return null;
    }
}
`]],
      '先につなぎ方を調べた': [['BinaryExpression b => Join(Translate(b.Left), Word(b.NodeType), Translate(b.Right))', 'BinaryExpression b when Word(b.NodeType) is string word => Join(Translate(b.Left), word, Translate(b.Right))']],
      'NodeType で項目を見分けた': [['MemberExpression { Expression: ParameterExpression } item => item.Member.Name', 'MemberExpression item when item.Expression?.NodeType == ExpressionType.Parameter => item.Member.Name']],
      'string.Join でつないだ': [[joinBody, '    left is null || word is null || right is null ? null : string.Join(" ", left, word, right);']],
      '定数の型を Type で見分けた': [['ConstantExpression { Value: int number } => $"{number}"', 'ConstantExpression c when c.Type == typeof(int) => $"{c.Value}"']],
      '演算子と訳語を辞書に持った': [[`string? Word(ExpressionType type) => type switch
{
    ExpressionType.GreaterThan => ">",
    ExpressionType.LessThan => "<",
    ExpressionType.Equal => "=",
    ExpressionType.AndAlso => "AND",
    _ => null,
};
`, `string? Word(ExpressionType type)
{
    var words = new Dictionary<ExpressionType, string>
    {
        [ExpressionType.GreaterThan] = ">",
        [ExpressionType.LessThan] = "<",
        [ExpressionType.Equal] = "=",
        [ExpressionType.AndAlso] = "AND",
    };
    return words.TryGetValue(type, out string? word) ? word : null;
}
`]],
      '定数を 1 つの腕で分けた': [[`    ConstantExpression { Value: int number } => $"{number}",
    ConstantExpression { Value: string text } => $"'{text}'",
`, `    ConstantExpression c => c.Value switch
    {
        int number => $"{number}",
        string text => $"'{text}'",
        _ => null,
    },
`]],
    },
  },
  ex3: {
    wrong: {
      '値段をそのまま int に入れた': [[describeBody, '    int yen = card.Price;\n    return $"{name} {yen} 円";\n']],
      'Price がない記録を確かめなかった': [[describeBody, `    object? price = card.Price;
    if (price is null)
    {
        return $"{name} 値段なし";
    }
    return price is int yen ? $"{name} {yen} 円" : $"{name} 値段が読めない";
`]],
      'null を読めない値にした': [[' || price is null', '']],
      '文字列を数に直した': [['return price is int yen ?', 'return int.TryParse($"{price}", out int yen) ?']],
      'Convert.ToInt32 で数に直した': [['price is int yen ? $"{name} {yen} 円"', 'price is int or long or double ? $"{name} {Convert.ToInt32(price)} 円"']],
      '項目の名前を綴り間違えた': [['TryGetValue("Price"', 'TryGetValue("Prise"']],
      '0 円を値段なしにした': [[' || price is null', ' || price is null or 0']],
      'int に入れてみて例外で分けた': [['    return price is int yen ? $"{name} {yen} 円" : $"{name} 値段が読めない";\n', `    try
    {
        int yen = card.Price;
        return $"{name} {yen} 円";
    }
    catch (Microsoft.CSharp.RuntimeBinder.RuntimeBinderException)
    {
        return $"{name} 値段が読めない";
    }
`]],
      'short も数として扱った': [['price is int yen ? $"{name} {yen} 円"', 'price is int or short ? $"{name} {price} 円"']],
      '負の値段を読めないとした': [['price is int yen ?', 'price is int yen && yen >= 0 ?']],
      'byte も円で出した': [['price is int yen ? $"{name} {yen} 円"', 'price is int or byte ? $"{name} {price} 円"']],
      '項目があるかを確かめずに辞書から読んだ': [['    if (!items.TryGetValue("Price", out object? price) || price is null)\n', '    object? price = items["Price"];\n    if (price is null)\n']],
    },
    right: {
      '読めなかったときの例外を捕まえた': [[describeBody, `    object? price;
    try
    {
        price = card.Price;
    }
    catch (Microsoft.CSharp.RuntimeBinder.RuntimeBinderException)
    {
        return $"{name} 値段なし";
    }
    if (price is null)
    {
        return $"{name} 値段なし";
    }
    return price is int yen ? $"{name} {yen} 円" : $"{name} 値段が読めない";
`]],
      'ContainsKey で確かめた': [[describeBody, `    var items = (IDictionary<string, object?>)card;
    if (!items.ContainsKey("Price"))
    {
        return $"{name} 値段なし";
    }
    return items["Price"] switch
    {
        null => $"{name} 値段なし",
        int yen => $"{name} {yen} 円",
        _ => $"{name} 値段が読めない",
    };
`]],
      'dynamic のまま型を確かめた': [[describeBody, `    var items = (IDictionary<string, object?>)card;
    if (!items.ContainsKey("Price") || card.Price is null)
    {
        return $"{name} 値段なし";
    }
    if (card.Price is int)
    {
        int yen = card.Price;
        return $"{name} {yen} 円";
    }
    return $"{name} 値段が読めない";
`]],
      'GetType で型を比べた': [['price is int yen ? $"{name} {yen} 円"', 'price.GetType() == typeof(int) ? $"{name} {price} 円"']],
      'as int? で取り出した': [['    return price is int yen ? $"{name} {yen} 円" : $"{name} 値段が読めない";\n', `    int? yen = price as int?;
    return yen is null ? $"{name} 値段が読めない" : $"{name} {yen} 円";
`]],
      'switch 式でまとめた': [[describeBody, `    var items = (IDictionary<string, object?>)card;
    items.TryGetValue("Price", out object? price);
    return price switch
    {
        null => $"{name} 値段なし",
        int yen => $"{name} {yen} 円",
        _ => $"{name} 値段が読めない",
    };
`]],
    },
  },
};

function rewrite(solution, edits) {
  return edits.reduce((source, [from, to]) => {
    assert.equal(source.split(from).length, 2, `解答に「${from}」がちょうど 1 か所ありません。`);
    return source.replace(from, () => to);
  }, solution);
}

async function grade(exercise, answer) {
  const build = await answer.build();
  assert.ok(build.ok, build.log);
  const result = await answer.run();
  assert.equal(result.timedOut, false, '終わらない答案です。');
  return { ...result, correct: result.ok && gradeOutput(await read(`${exercise}.out`), result.stdout).correct };
}

before(() => batch.compile());
after(() => batch.cleanup());

describe('演習の答案', { concurrency: 4 }, () => {
  for (const [exercise, { wrong, right }] of Object.entries(exercises)) {
    const solution = batch.add(() => read(`${exercise}.cs`));
    test(`${exercise}: 解答は合格`, async () => {
      const result = await grade(exercise, solution);
      assert.ok(result.correct, result.log);
    });
    const starter = batch.add(() => read(`${exercise}.starter.cs`));
    test(`${exercise}: 初期コードは不合格`, async () => {
      assert.equal((await grade(exercise, starter)).correct, false);
    });
    for (const [name, edits] of Object.entries(right)) {
      const answer = batch.add(async () => rewrite(await read(`${exercise}.cs`), edits));
      test(`${exercise}: 別解も合格 — ${name}`, async () => {
        const result = await grade(exercise, answer);
        assert.ok(result.correct, result.log);
      });
    }
    for (const [name, edits] of Object.entries(wrong)) {
      const answer = batch.add(async () => rewrite(await read(`${exercise}.cs`), edits));
      test(`${exercise}: 不合格になる — ${name}`, async () => {
        const result = await grade(exercise, answer);
        assert.equal(result.correct, false, 'この間違いでも合格します。違いが出力に表れる入力を選んでください。');
        // 例外で止まったときだけ、正常に終わらなくてよい。
        if (!result.ok) assert.match(result.log, /Unhandled exception/, result.log);
      });
    }
  }
});
