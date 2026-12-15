string[] scans = ["B7", "a2", "b7", "B7", "A2"];
var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
foreach (string tag in scans)
{
    counts.TryGetValue(tag, out int old);
    counts[tag] = old + 1;
}
foreach (string tag in new[] { "A2", "B7", "C3" })
{
    counts.TryGetValue(tag, out int n);
    Console.WriteLine($"{tag} {n}回");
}
