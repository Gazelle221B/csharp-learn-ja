int[] temps = [12, 25, 18, 30, 22];
int[] none = [];
List<string> names = ["Ken", "Aya", "Kei", "Mio"];

// 確かめる側(書き換えない)。整数の配列にも、文字列のリストにも続けて呼ぶ。
// 先頭だけが合う場合と、空の配列の場合も確かめる
Console.WriteLine(temps.LastMatch(t => t >= 25, -1));
Console.WriteLine(temps.LastMatch(t => t > 20, -1));
Console.WriteLine(temps.LastMatch(t => t > 40, -1));
Console.WriteLine(temps.LastMatch(t => t < 15, -1));
Console.WriteLine(none.LastMatch(t => t > 0, 99));
Console.WriteLine(names.LastMatch(n => n.StartsWith("K"), "なし"));
Console.WriteLine(names.LastMatch(n => n.Length > 3, "なし"));

static class SequenceExtensions
{
    // 条件に合う要素のうち、いちばん後ろのものを返す。1 つもなければ fallback を返す
    public static T LastMatch<T>(this IEnumerable<T> source, Func<T, bool> match, T fallback)
    {
        T result = fallback;
        foreach (T item in source)
        {
            if (match(item))
            {
                result = item;
            }
        }
        return result;
    }
}
