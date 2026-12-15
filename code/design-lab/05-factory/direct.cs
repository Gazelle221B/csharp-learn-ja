foreach (bool hill in new[] { true, false })
{
    ITicket ticket = hill ? new HillTicket() : new RiverTicket();
    var guide = new HillGuide();
    Console.WriteLine($"{ticket.Print(2)} → {guide.ReturnTo()}");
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
class HillGuide
{
    public string ReturnTo() => "丘の箱";
}
