using System.Text.RegularExpressions;

Console.WriteLine(Locker.Code().IsMatch("K-07"));
Console.WriteLine(Locker.Code().IsMatch("K-107"));

partial class Locker
{
    [GeneratedRegex(@"\AK-[0-9][0-9]\z")]
    public static partial Regex Code();
}
