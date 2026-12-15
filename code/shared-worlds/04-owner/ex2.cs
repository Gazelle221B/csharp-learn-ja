var seats = new List<string> { "東", "西", "北" };
string owner = "北";
foreach (string leaving in new[] { "西", "北", "東" })
{
    seats.Remove(leaving);
    if (leaving == owner)
        owner = seats.Count == 0 ? "なし" : seats[0];
    Console.WriteLine($"{leaving}が退室 → 担当{owner}");
}
