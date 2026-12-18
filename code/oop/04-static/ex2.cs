Console.WriteLine($"発行数: {Ticket.Issued}");

Ticket first = new Ticket();
Console.WriteLine($"発行数: {Ticket.Issued}");

Ticket second = new Ticket();
Ticket third = new Ticket();
Console.WriteLine($"発行数: {Ticket.Issued}");

class Ticket
{
    // 発行した枚数(全チケットで共有する)
    public static int Issued;

    public Ticket()
    {
        Issued++;
    }
}
