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
List<Expense> expenses = new List<Expense>();
int skipped = 0;
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(",");
    if (cells.Length != 2 || cells[0].Trim() == "" ||
        !decimal.TryParse(cells[1], out decimal amount) ||
        amount < 0m || amount > 1000000m || amount * 100m % 1m != 0m)
    {
        skipped++;
        continue;
    }
    expenses.Add(new Expense(cells[0].Trim(), amount));
}
var groups = expenses.GroupBy(e => e.Category).OrderBy(g => g.Key);
List<string> report = new List<string>();
report.Add("category,total");
foreach (var group in groups)
{
    report.Add($"{group.Key},{group.Sum(e => e.Amount):F2}");
    Console.WriteLine($"{group.Key}: {group.Sum(e => e.Amount):F2} 円");
}
Console.WriteLine($"合計: {expenses.Sum(e => e.Amount):F2} 円");
Console.WriteLine($"除外: {skipped} 行");
File.WriteAllText("summary.csv", string.Join("\n", report) + "\n");
Console.WriteLine("summary.csv に保存しました");

record Expense(string Category, decimal Amount);
