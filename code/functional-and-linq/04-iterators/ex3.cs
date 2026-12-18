// 確かめる側(書き換えない)。1, 2, 4, 8, ... のうち 1000 未満だけを集める。
// 止めるきっかけになった、1000 以上の最初の値も表示する
List<int> small = [];
int stopped = 0;
foreach (int n in Powers())
{
    if (n >= 1000)
    {
        stopped = n;
        break;
    }
    small.Add(n);
}
Console.WriteLine(string.Join(",", small));
Console.WriteLine($"止めた値: {stopped}");

// もう一度取り出すと、また 1 から始まる。今度は 3 個で止める
List<int> firstThree = [];
foreach (int n in Powers())
{
    firstThree.Add(n);
    if (firstThree.Count == 3) break;
}
Console.WriteLine(string.Join(",", firstThree));

static IEnumerable<int> Powers()
{
    int value = 1;
    while (true)
    {
        yield return value;
        value *= 2;
    }
}
