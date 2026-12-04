int accepted = 0;
int total = 0;
while (accepted < 3)
{
    Console.WriteLine("寄付額を入力してください");
    string? text = Console.ReadLine();
    if (text == null)
    {
        Console.WriteLine("受付中止");
        return;
    }
    if (!int.TryParse(text, out int amount))
    {
        Console.WriteLine("整数で入力してください");
        continue;
    }
    if (amount < 0 || amount > 10000)
    {
        Console.WriteLine("0～10000 円で入力してください");
        continue;
    }
    total += amount;
    accepted++;
}
Console.WriteLine($"合計: {total} 円");
