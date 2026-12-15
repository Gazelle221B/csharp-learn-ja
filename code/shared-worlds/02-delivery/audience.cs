string[] seats = { "東", "西", "北" };
string self = "東";

foreach (string to in new[] { "全員", "西", "ほか", "南" })
{
    var list = new List<string>();
    foreach (string seat in seats)
    {
        if (to == "全員" || to == seat || (to == "ほか" && seat != self))
            list.Add(seat);
    }
    string names = list.Count == 0 ? "なし" : string.Join("・", list);
    Console.WriteLine($"{to} → {names}");
}
