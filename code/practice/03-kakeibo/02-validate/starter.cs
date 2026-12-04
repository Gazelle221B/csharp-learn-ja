// 入力欄を使うときも、保存済みの表を使うときも同じ読み方にそろえます。
string inputPath = "ledger.csv";
string? firstLine = Console.ReadLine();
if (firstLine != null)
{
    List<string> input = new List<string>();
    input.Add(firstLine);
    while (true)
    {
        string? line = Console.ReadLine();
        if (line == null) break;
        input.Add(line);
    }
    inputPath = "input.csv";
    File.WriteAllText(inputPath, string.Join("\n", input) + "\n");
}
if (!File.Exists(inputPath))
{
    Console.WriteLine("家計簿がありません");
    return;
}
string[] lines = File.ReadAllLines(inputPath);
if (lines.Length == 0 || lines[0] != "category,amount")
{
    Console.WriteLine("見出しを確認してください");
    return;
}
Console.WriteLine($"明細: {lines.Length - 1} 行");
