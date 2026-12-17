string[] inputs = ["High", "low", "nORMAL", "Urgent", "5", "7", "0", "99"];

foreach (string text in inputs)
{
    if (Enum.TryParse(text, ignoreCase: true, out Priority p) && Enum.IsDefined(p))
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
