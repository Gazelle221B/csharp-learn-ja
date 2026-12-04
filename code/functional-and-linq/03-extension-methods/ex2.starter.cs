Console.WriteLine("こんにちは世界".Truncate(5));
Console.WriteLine("短い".Truncate(5));
Console.WriteLine("12345".Truncate(5));

static class StringExtensions
{
    // TODO: maxLength 文字を超える場合は先頭 maxLength 文字 + "..." を返す。
    //       超えない場合はそのまま返す
    public static string Truncate(this string s, int maxLength) => s;
}
