// 確かめる側(書き換えない)。1, 2, 4, 8, ... のうち 1000 未満だけを集める
List<int> small = [];
foreach (int n in Powers())
{
    if (n >= 1000) break;
    small.Add(n);
}
Console.WriteLine(string.Join(",", small));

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
