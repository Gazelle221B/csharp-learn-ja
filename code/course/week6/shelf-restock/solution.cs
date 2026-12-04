if (!File.Exists("stock.csv"))
{
    Console.WriteLine("ファイルがありません");
    return;
}
string[] lines = File.ReadAllLines("stock.csv");
List<string> orders = new List<string> { "name,order" };
int skipped = 0;
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(",");
    if (cells.Length != 3 || cells[0].Trim() == "" ||
        !int.TryParse(cells[1], out int current) ||
        !int.TryParse(cells[2], out int target) ||
        current < 0 || current > 10000 || target < 0 || target > 10000)
    {
        skipped++;
        continue;
    }
    if (current < target)
    {
        orders.Add($"{cells[0].Trim()},{target - current}");
    }
}
File.WriteAllText("order.csv", string.Join("\n", orders) + "\n");
Console.WriteLine($"発注: {orders.Count - 1} 品目");
Console.WriteLine($"除外: {skipped} 行");
