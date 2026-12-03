Console.WriteLine("こんにちは世界".Truncate(5));
Console.WriteLine("短い".Truncate(5));
Console.WriteLine("12345".Truncate(5));

static class StringExtensions
{
    public static string Truncate(this string s, int maxLength) =>
        s.Length <= maxLength ? s : s.Substring(0, maxLength) + "...";
}
