// 型引数を持つ拡張メソッド。IEnumerable<T> に足せば、配列にもリストにも使える
int[] numbers = [3, 8, 1, 9, 4];
var names = new List<string> { "ann", "bob", "carol" };

Console.WriteLine(numbers.JoinToString(" / "));
Console.WriteLine(names.JoinToString(", "));
Console.WriteLine(numbers.CountIf(n => n > 3));
Console.WriteLine(names.CountIf(s => s.Length == 3));

static class EnumerableExtensions
{
    public static string JoinToString<T>(this IEnumerable<T> source, string separator) =>
        string.Join(separator, source);

    public static int CountIf<T>(this IEnumerable<T> source, Func<T, bool> predicate)
    {
        int count = 0;
        foreach (var item in source)
        {
            if (predicate(item)) count++;
        }
        return count;
    }
}
