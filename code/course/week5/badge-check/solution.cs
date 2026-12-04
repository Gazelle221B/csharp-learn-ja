if (!int.TryParse(Console.ReadLine(), out int minutes)
    || minutes < 0 || minutes > 180)
{
    Console.WriteLine("入力エラー");
    return;
}
string expected = Console.ReadLine() ?? "";
Check(expected, Badge(minutes));

string Badge(int minutes)
{
    return minutes >= 30 ? "達成" : "まだ";
}

void Check(string expected, string actual)
{
    Console.WriteLine(expected == actual
        ? "OK"
        : $"NG 期待={expected} 実際={actual}");
}
