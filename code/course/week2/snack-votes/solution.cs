Dictionary<string, int> votes = new Dictionary<string, int>
{
    ["せんべい"] = 0,
    ["ゼリー"] = 0,
    ["ラムネ"] = 0
};
int invalidCount = 0;
while (true)
{
    string? line = Console.ReadLine();
    if (line == null)
    {
        break;
    }
    string choice = line.Trim();
    if (choice == "おわり")
    {
        break;
    }
    if (votes.ContainsKey(choice))
    {
        votes[choice]++;
    }
    else
    {
        invalidCount++;
    }
}
string[] displayOrder = { "せんべい", "ゼリー", "ラムネ" };
foreach (string choice in displayOrder)
{
    Console.WriteLine($"{choice}: {votes[choice]}");
}
Console.WriteLine($"無効: {invalidCount}");
