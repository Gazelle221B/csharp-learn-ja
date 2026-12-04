if (!File.Exists("lanterns.csv"))
{
    Console.WriteLine("ファイルがありません");
    return;
}
string[] lines = File.ReadAllLines("lanterns.csv");
int total = 0;
int skipped = 0;
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(',');
    if (cells.Length != 2 || cells[0].Trim() == "" ||
        !int.TryParse(cells[1], out int count) || count < 0 || count > 1000)
    {
        skipped++;
        continue;
    }
    total += count;
}
Console.WriteLine($"合計: {total} 個");
Console.WriteLine($"除外: {skipped} 行");
