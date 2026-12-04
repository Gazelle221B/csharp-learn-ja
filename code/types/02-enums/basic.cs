// enum は「選択肢が決まっている値」に名前を付ける。
Weekday today = Weekday.Wednesday;
Console.WriteLine($"今日: {today}");
Console.WriteLine($"数値: {(int)today}");

// 数値から enum へはキャストで戻す。
Weekday next = (Weekday)((int)today + 1);
Console.WriteLine($"明日: {next}");

// 範囲外の数値もキャストできてしまう点に注意。
Weekday strange = (Weekday)42;
Console.WriteLine($"42 を変換: {strange}");
Console.WriteLine($"定義されている値か: {Enum.IsDefined(strange)}");

// すべての値を列挙する。
foreach (Weekday d in Enum.GetValues<Weekday>())
{
    Console.Write($"{d}={(int)d} ");
}
Console.WriteLine();

enum Weekday
{
    Monday,
    Tuesday,
    Wednesday,
    Thursday,
    Friday,
}
