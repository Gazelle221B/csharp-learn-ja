(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var shelf = brews.GroupBy(b => b.Tea).ToDictionary(
    g => g.Key,
    g => g.OrderByDescending(b => b.Sec).ThenBy(b => b.Id).ToArray());
if (shelf.TryGetValue(1, out var rows))
{
    Console.WriteLine(string.Join(" ", rows.Select(b => b.Id)));
    Console.WriteLine($"{rows[0].Id} {rows[0].Sec}");
}
