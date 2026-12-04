string? cornersText = Console.ReadLine();
string? roundsText = Console.ReadLine();
if (!int.TryParse(cornersText, out int corners) || (corners < 1 || corners > 8)
    || !int.TryParse(roundsText, out int rounds) || (rounds < 1 || rounds > 5))
{
    Console.WriteLine("入力エラー");
    return;
}

Random random = new Random(42);
for (int turn = 1; turn <= rounds; turn++)
{
    // TODO: 1 から corners までの番号を引き、決められた形で表示する。
    Console.WriteLine($"{turn} 回目: {corners}");
}
