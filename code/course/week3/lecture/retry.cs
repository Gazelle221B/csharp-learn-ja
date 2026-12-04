while (true)
{
    Console.WriteLine("鉢数を入力してください");
    string? text = Console.ReadLine();
    if (text == null)
    {
        Console.WriteLine("申込を終了します");
        break;
    }
    if (!int.TryParse(text, out int pots))
    {
        Console.WriteLine("整数に変換できません");
        continue;
    }
    if (pots < 1 || pots > 6)
    {
        Console.WriteLine("1～6 の鉢数で申し込んでください");
        continue;
    }
    Console.WriteLine($"申込: {pots} 鉢");
    break;
}
