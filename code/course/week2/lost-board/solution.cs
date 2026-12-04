List<string> items = new List<string>();
while (true)
{
    string? line = Console.ReadLine();
    if (line == null)
    {
        break;
    }
    string item = line.Trim();
    if (item == "おわり")
    {
        break;
    }
    if (item == "")
    {
        continue;
    }
    items.Add(item);
}
Console.WriteLine($"件数: {items.Count}");
for (int index = items.Count - 1; index >= 0; index--)
{
    Console.WriteLine(items[index]);
}
