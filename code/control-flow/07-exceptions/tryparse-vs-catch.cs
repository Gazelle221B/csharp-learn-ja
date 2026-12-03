// 「よく起きる失敗」は、例外ではなく Try 系のメソッドで処理するのが基本。
string[] inputs = { "42", "4x2", "" };

foreach (string text in inputs)
{
    if (int.TryParse(text, out int value))
    {
        Console.WriteLine($"「{text}」→ {value}");
    }
    else
    {
        Console.WriteLine($"「{text}」は整数ではありません");
    }
}

// 同じ処理を try/catch で書くと長く、失敗のたびに例外が作られて遅くもなる。
int Parse(string s)
{
    try
    {
        return int.Parse(s);
    }
    catch (FormatException)
    {
        return -1;
    }
}
Console.WriteLine($"try/catch 版: {Parse("42")}、{Parse("4x2")}");
