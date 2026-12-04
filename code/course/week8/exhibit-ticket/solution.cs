string? kind = Console.ReadLine();
if ((kind != "通常" && kind != "子ども")
    || !int.TryParse(Console.ReadLine(), out int quantity)
    || quantity < 0 || quantity > 10)
{
    Console.WriteLine("入力エラー");
    return;
}
Ticket ticket;
if (kind == "通常")
{
    ticket = new Ticket();
}
else
{
    ticket = new JuniorTicket();
}
Console.WriteLine($"合計{ticket.Price() * quantity}円");

class Ticket
{
    public virtual int Price() => 600;
}

class JuniorTicket : Ticket
{
    public override int Price() => 300;
}
