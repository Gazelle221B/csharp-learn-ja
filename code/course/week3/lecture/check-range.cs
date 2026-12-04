string text = Console.ReadLine() ?? "";
if (!int.TryParse(text, out int pots))
{
    Console.WriteLine("整数に変換できません");
}
else if (pots < 1 || pots > 6)
{
    Console.WriteLine("1～6 の鉢数で申し込んでください");
}
else
{
    Console.WriteLine($"申込: {pots} 鉢");
}
