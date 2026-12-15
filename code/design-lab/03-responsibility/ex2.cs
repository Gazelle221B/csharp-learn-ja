var shelf = new Shelf();
var a = new Desk(shelf, n => $"貸出{n}枚");
var b = new Desk(shelf, n => $"川-{n}");
Console.WriteLine(a.Issue(2));
Console.WriteLine(b.Issue(2));
Console.WriteLine(b.Issue(1));

class Desk(Shelf shelf, Func<int, string> print)
{
    public string Issue(int want)
    {
        int give = shelf.Take(want);
        return give == 0 ? "見送り" : print(give);
    }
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
