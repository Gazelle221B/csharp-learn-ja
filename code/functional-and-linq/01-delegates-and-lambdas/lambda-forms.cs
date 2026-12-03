// 式形式のラムダ式: 式 1 つの結果が戻り値になる
Func<int, int> twice = x => x * 2;

// 文形式のラムダ式: { } の中に複数の文を書き、return で値を返す
Func<int, string> describe = n =>
{
    if (n < 0) return "負";
    if (n == 0) return "ゼロ";
    return "正";
};

// 引数の型を書くと、var で受けられる(型は自動で決まる)
var half = (double x) => x / 2;

// 使わない引数は _ で受ける
Func<int, int, string> constant = (_, _) => "固定";

// 引数の既定値(C# 12)
var greet = (string name = "名無し") => $"やあ、{name}";

Console.WriteLine(twice(21));
Console.WriteLine(describe(-5) + " " + describe(0) + " " + describe(8));
Console.WriteLine(half(5));
Console.WriteLine(constant(1, 2));
Console.WriteLine(greet());
Console.WriteLine(greet("花子"));
