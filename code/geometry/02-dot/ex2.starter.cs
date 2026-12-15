int best = int.MaxValue;
string name = "なし";
var signs = new[] { ("A", 4, 0), ("B", 3, 3), ("C", -1, 0) };
foreach (var (id, x, y) in signs)
{
    // TODO: 視野に入り、今までより手前なら更新する
    if (x < best)
    {
        best = x;
        name = id;
    }
}
Console.WriteLine(name);
