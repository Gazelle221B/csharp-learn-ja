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
    // TODO: 負の時間は例外にし、それ以外は料金を返します。
    return 0;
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
    // TODO: expected と actual を比較し、確認結果を表示します。
}
