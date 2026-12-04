string? blueText = Console.ReadLine();
string? clearText = Console.ReadLine();
if (!int.TryParse(blueText, out int blue) || (blue < 0 || blue > 1000)
    || !int.TryParse(clearText, out int clear) || (clear < 0 || clear > 1000)
    || blue + clear == 0)
{
    Console.WriteLine("入力エラー");
    return;
}

decimal percent = 100m * blue / (blue + clear);
decimal rounded = Math.Round(percent, 1, MidpointRounding.AwayFromZero);
Console.WriteLine(FormattableString.Invariant($"青 {rounded:F1}%"));
