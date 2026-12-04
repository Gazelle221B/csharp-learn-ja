string[] labels = { "絵本", "積み木", "絵本", "絵本" };
Dictionary<string, int> counts = new Dictionary<string, int>();
foreach (string label in labels)
{
    if (!counts.ContainsKey(label))
    {
        counts[label] = 0;
    }
    counts[label]++;
}

// 表示の順序を決めておくと、毎回同じ順番で読めます。
string[] displayOrder = { "積み木", "絵本" };
foreach (string label in displayOrder)
{
    Console.WriteLine($"{label}: {counts[label]}");
}
