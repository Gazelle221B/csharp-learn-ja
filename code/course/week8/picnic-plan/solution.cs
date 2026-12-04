if (!int.TryParse(Console.ReadLine(), out int count) || count < 0 || count > 10)
{
    Console.WriteLine("入力エラー");
    return;
}
List<OutingPlan> plans = new List<OutingPlan>();
for (int i = 0; i < count; i++)
{
    string[] parts = (Console.ReadLine() ?? "").Split(",");
    if (parts.Length != 2 || parts[0].Trim().Length == 0
        || !int.TryParse(parts[1].Trim(), out int minutes)
        || minutes < 1 || minutes > 600)
    {
        Console.WriteLine("入力エラー");
        return;
    }
    OutingPlan plan = new OutingPlan(parts[0].Trim(), minutes);
    if (!plans.Contains(plan))
    {
        plans.Add(plan);
    }
}
Console.WriteLine($"候補{plans.Count}件");
foreach (OutingPlan plan in plans)
{
    Console.WriteLine($"{plan.Place} {plan.Minutes}分");
}

record OutingPlan(string Place, int Minutes);
