string[] scans = ["e1", "X", "E1", "p3", "x", "E1"];
var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
foreach (string tag in scans)
{
    counts.TryGetValue(tag, out int old);
    counts[tag] = old + 1;
    if (counts[tag] == 2) Console.WriteLine(tag);
}
