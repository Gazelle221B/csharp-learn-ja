foreach (int number in new[] { 10, 20, 30, 15, 0, 40 })
{
    Console.WriteLine($"{number}: {LevelName(number)}");
}

string LevelName(int number)
{
    Level level = (Level)number;
    if (Enum.IsDefined(level))
    {
        return $"{level}";
    }
    return "不明";
}

enum Level
{
    Low = 10,
    Mid = 20,
    High = 30,
}
