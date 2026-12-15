foreach (IKit kit in new IKit[] { new RiverKit(), new HillKit() })
    Console.WriteLine(Pair(kit, 3));

static string Pair(IKit kit, int n)
{
    // TODO: 受け取った一式から札と案内を取り出す
    return "";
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
    // TODO: 川の返却先に直す
    public IGuide Guide() => new HillGuide();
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
