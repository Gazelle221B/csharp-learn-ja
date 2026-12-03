string[] inputs = ["High", "low", "Urgent", "Normal"];

foreach (string text in inputs)
{
    if (Enum.TryParse(text, ignoreCase: true, out Priority p))
    {
        Console.WriteLine($"{text} -> {p}({(int)p})");
    }
    else
    {
        Console.WriteLine($"{text} -> 不明");
    }
}

enum Priority
{
    Low = 1,
    Normal = 5,
    High = 10,
}
