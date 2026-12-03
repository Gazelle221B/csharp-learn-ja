// 既存の型(string)に、あたかも元からあったようにメソッドを足す
Console.WriteLine("hello".Shout());
Console.WriteLine("  C# は楽しい  ".Trim().Shout());

// 実体はただの static メソッド呼び出し。次の 2 行は同じ意味
Console.WriteLine(StringExtensions.Repeat("ab", 3));
Console.WriteLine("ab".Repeat(3));

// 呼び出し側が null でもメソッドは呼ばれる(インスタンスメソッドとの違い)
string? nothing = null;
Console.WriteLine(nothing.OrDefault("(なし)"));

static class StringExtensions
{
    // 最初の引数に this を付けると、その型の拡張メソッドになる
    public static string Shout(this string s) => s.ToUpper() + "!";

    public static string Repeat(this string s, int times) =>
        string.Concat(Enumerable.Repeat(s, times));

    public static string OrDefault(this string? s, string fallback) =>
        string.IsNullOrEmpty(s) ? fallback : s;
}
