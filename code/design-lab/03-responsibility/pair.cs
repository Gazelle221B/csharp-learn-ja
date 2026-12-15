var shared = new Shelf();
var hill = new Desk(shared, "丘");
var river = new Desk(shared, "川");
Console.WriteLine(hill.Lend(2));
Console.WriteLine(river.Lend(2));
Console.WriteLine(river.Lend(1));

class Desk(Shelf shelf, string mark)
{
    public string Lend(int want) => $"{mark} {shelf.Take(want)}枚";
}

class Shelf
{
    private int left = 3;
    public int Take(int want)
    {
        if (want < 1 || want > 3 || want > left) return 0;
        left -= want;
        return want;
    }
}
