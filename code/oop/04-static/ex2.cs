Ticket first = new Ticket();
Ticket second = new Ticket();
Ticket third = new Ticket();
Console.WriteLine($"発行数: {Ticket.Issued}");

class Ticket
{
    public static int Issued;

    public Ticket()
    {
        Issued++;
    }
}
