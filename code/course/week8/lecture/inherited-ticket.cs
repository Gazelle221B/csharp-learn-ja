Ticket[] tickets = { new Ticket("通常券"), new JuniorTicket("子ども券") };
foreach (Ticket ticket in tickets)
{
    Console.WriteLine($"{ticket.Name} {ticket.Price()}円");
}

class Ticket
{
    public string Name { get; }

    public Ticket(string name)
    {
        Name = name;
    }

    public virtual int Price() => 600;
}

class JuniorTicket : Ticket
{
    public JuniorTicket(string name) : base(name) { }

    public override int Price() => 300;
}
