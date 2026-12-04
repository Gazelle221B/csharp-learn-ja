string text = Console.ReadLine() ?? "";
if (int.TryParse(text, out int pots))
{
    Console.WriteLine($"鉢: {pots}");
}
else
{
    Console.WriteLine("整数に変換できません");
}
