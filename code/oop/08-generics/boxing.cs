int ticket = 7;
object item = ticket;
ticket = 8;
Console.WriteLine($"ticket は {ticket}、item の中は {item}");

if (item is int number)
{
    Console.WriteLine($"取り出した数は {number}");
}
