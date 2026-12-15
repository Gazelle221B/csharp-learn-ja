Desk desk = new Grove();
foreach (int n in new[] { 1, 4, 3 })
    Console.WriteLine(desk.Issue(n));

class Grove : Desk
{
    protected override ITicket MakeTicket() => new GroveTicket();
}

class GroveTicket : ITicket
{
    public string Print(int n) => $"林・{n}";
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
