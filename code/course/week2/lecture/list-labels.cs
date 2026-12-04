List<string> labels = new List<string>();
while (true)
{
    string? line = Console.ReadLine();
    if (line == null || line == "おわり")
    {
        break;
    }

    string label = line.Trim();
    if (label == "")
    {
        continue;
    }

    labels.Add(label);
}
for (int index = 0; index < labels.Count; index++)
{
    Console.WriteLine($"{index + 1}. {labels[index]}");
}
Console.WriteLine($"登録数: {labels.Count}");
