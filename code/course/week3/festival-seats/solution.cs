while (true)
{
    Console.WriteLine("人数を入力してください");
    string? text = Console.ReadLine();
    if (text == null)
    {
        Console.WriteLine("受付を終了します");
        break;
    }
    if (!int.TryParse(text, out int people))
    {
        Console.WriteLine("整数で入力してください");
        continue;
    }
    if (people < 1 || people > 8)
    {
        Console.WriteLine("1～8 人で申し込んでください");
        continue;
    }
    Console.WriteLine($"予約: {people} 人");
    break;
}
