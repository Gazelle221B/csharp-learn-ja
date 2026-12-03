Ticket first = new Ticket();
Ticket second = new Ticket();
Ticket third = new Ticket();
Console.WriteLine($"発行数: {Ticket.Issued}");

class Ticket
{
    // 発行した枚数を数える static フィールド(全チケットで共有する)
    public static int Issued;

    public Ticket()
    {
        // TODO: 作られるたびに Issued を 1 増やす
    }
}
