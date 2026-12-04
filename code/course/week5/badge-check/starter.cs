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
    // TODO: 学習時間に応じた表示を返します。
    return "";
}

void Check(string expected, string actual)
{
    // TODO: 一致した場合と違った場合の確認結果を表示します。
}
