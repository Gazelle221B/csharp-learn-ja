foreach (int number in new[] { 10, 20, 30, 15, 0, 40 })
{
    Console.WriteLine($"{number}: {LevelName(number)}");
}

// TODO: 定義にある値なら名前を、定義にない値なら "不明" を返す
string LevelName(int number)
{
    Level level = (Level)number;
    return $"{level}";
}

enum Level
{
    Low = 10,
    Mid = 20,
    High = 30,
}
