Desk[] desks = { new Hill(), new River() };
foreach (var desk in desks)
    Console.WriteLine($"{desk.Issue(2)} {desk.Issue(4)}");

abstract class Desk
{
    protected abstract ITicket MakeTicket();

    public string Issue(int n)
    {
        if (n < 1 || n > 3) return "見送り";
        return MakeTicket().Print(n);
    }
}

class Hill : Desk
{
    protected override ITicket MakeTicket() => new HillTicket();
}
class River : Desk
{
    protected override ITicket MakeTicket() => new RiverTicket();
}

interface ITicket { string Print(int n); }
class HillTicket : ITicket
{
    public string Print(int n) => $"丘-{n}";
}
class RiverTicket : ITicket
{
    public string Print(int n) => $"川/{n}";
}
