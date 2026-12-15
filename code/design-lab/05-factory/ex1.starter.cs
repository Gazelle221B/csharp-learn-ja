Desk desk = new Grove();
foreach (int n in new[] { 1, 4, 3 })
    Console.WriteLine(desk.Issue(n));

class Grove : Desk
{
    // TODO: 林の札を作る
    protected override ITicket MakeTicket() =>
        throw new NotImplementedException();
}

class GroveTicket : ITicket
{
    // TODO: 枚数に林の印を付ける
    public string Print(int n) => "";
}

abstract class Desk
{
    protected abstract ITicket MakeTicket();

    public string Issue(int n)
    {
        if (n < 1 || n > 3) return "見送り";
        return MakeTicket().Print(n);
    }
}

interface ITicket { string Print(int n); }
