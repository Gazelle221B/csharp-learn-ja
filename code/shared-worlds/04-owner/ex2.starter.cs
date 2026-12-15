var seats = new List<string> { "東", "西", "北" };
string owner = "北";
foreach (string leaving in new[] { "西", "北", "東" })
{
    seats.Remove(leaving);
    // TODO: 担当が退出したら残った先頭へ。空室も扱う
    Console.WriteLine($"{leaving}が退室 → 担当{owner}");
}
