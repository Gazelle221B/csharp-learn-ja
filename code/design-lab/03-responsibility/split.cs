var shelf = new Shelf();
foreach (int want in new[] { 2, 2 })
{
    int give = shelf.Take(want);
    Console.WriteLine(Ticket.Print(give, shelf.Left));
}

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

static class Ticket
{
    public static string Print(int give, int left) =>
        give == 0 ? "見送り" : $"貸出{give}枚 残り{left}枚";
}
