// 確かめる側(書き換えない)。ちょうどの長さと、1 文字だけ長い文字列でも確かめる
Console.WriteLine("こんにちは世界".Truncate(5));
Console.WriteLine("短い".Truncate(5));
Console.WriteLine("12345".Truncate(5));
Console.WriteLine("123456".Truncate(5));
Console.WriteLine("こんにちは世界".Truncate(3));
Console.WriteLine(StringExtensions.Truncate("abc", 0));

static class StringExtensions
{
    // TODO: maxLength 文字を超える場合は、先頭 maxLength 文字 + "..." を返す。
    //       超えない場合は、そのまま返す
    public static string Truncate(this string s, int maxLength) => s;
}
