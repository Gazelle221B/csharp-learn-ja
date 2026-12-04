string[] parts = (Console.ReadLine() ?? "")
    .Split(" ", StringSplitOptions.RemoveEmptyEntries);

if (parts.Length == 0)
{
    Console.WriteLine("記録なし");
    return;
}

if (parts.Length > 7)
{
    Console.WriteLine("入力エラー");
    return;
}

List<int> steps = new List<int>();
foreach (string part in parts)
{
    if (!int.TryParse(part, out int count) || count < 0 || count > 50000)
    {
        Console.WriteLine("入力エラー");
        return;
    }
    steps.Add(count);
}

Console.WriteLine($"合計: {steps.Sum()}歩");
Console.WriteLine($"達成: {steps.Count(count => count >= 8000)}日");
Console.WriteLine($"多い順: {string.Join(" ", steps.OrderByDescending(count => count))}");
