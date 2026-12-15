foreach (IKit kit in new IKit[] { new HillKit(), new RiverKit() })
    Console.WriteLine(Issue(kit, 2));

static string Issue(IKit kit, int n)
{
    if (n < 1 || n > 3) return "見送り";
    var ticket = kit.Ticket();
    var guide = kit.Guide();
    return $"{ticket.Print(n)} → {guide.ReturnTo()}";
}

interface IGuide { string ReturnTo(); }
class HillGuide : IGuide
{
    public string ReturnTo() => "丘の箱";
}
class RiverGuide : IGuide
{
    public string ReturnTo() => "川の箱";
}

interface IKit
{
    ITicket Ticket();
    IGuide Guide();
}
class HillKit : IKit
{
    public ITicket Ticket() => new HillTicket();
    public IGuide Guide() => new HillGuide();
}
class RiverKit : IKit
{
    public ITicket Ticket() => new RiverTicket();
    public IGuide Guide() => new RiverGuide();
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
