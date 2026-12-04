string text = Console.ReadLine() ?? "";
try
{
    int pots = int.Parse(text);
    Console.WriteLine($"鉢: {pots}");
}
catch (FormatException)
{
    Console.WriteLine("整数で入力してください");
}
Console.WriteLine("確認が終わりました");
