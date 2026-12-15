string[] seats = { "東", "西", "北" };
foreach (string self in seats)
{
    var others = new List<string>();
    foreach (string seat in seats)
    {
        if (seat != self) others.Add(seat);
    }
    Console.WriteLine($"{self}から {string.Join("・", others)}へ");
}
