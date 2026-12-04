using System.Globalization;

if (!int.TryParse(Console.ReadLine(), out int minutes)
    || minutes < -120 || minutes > 120)
{
    Console.WriteLine("入力エラー");
    return;
}
string expected = Console.ReadLine() ?? "";
CheckPrice(minutes, expected);

int LockerPrice(int minutes)
{
    if (minutes < 0)
    {
        throw new ArgumentOutOfRangeException(nameof(minutes));
    }
    return ((minutes + 29) / 30) * 100;
}

void CheckPrice(int minutes, string expected)
{
    string actual;
    try
    {
        actual = LockerPrice(minutes).ToString(CultureInfo.InvariantCulture);
    }
    catch (ArgumentOutOfRangeException)
    {
        actual = "ERROR";
    }
    Console.WriteLine(expected == actual
        ? "OK"
        : $"NG 期待={expected} 実際={actual}");
}
