var next = new Dictionary<string, int> { ["西"] = 0, ["北"] = 0 };
foreach (string to in new[] { "西", "西", "北", "西", "北" })
{
    next[to]++;
    Console.WriteLine($"{to}あて {next[to]}番");
}
