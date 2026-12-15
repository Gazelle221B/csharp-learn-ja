var shelf = new Shelf();
foreach (int want in new[] { 4, 2, 2, 1 })
    Console.WriteLine($"貸出{shelf.Take(want)} 残り{shelf.Left}");

class Shelf
{
    public int Left { get; private set; } = 3;
    public int Take(int want)
    {
        if (want < 1 || want > 3 || want > Left) return 0;
        Left -= want;
        return want;
    }
}
