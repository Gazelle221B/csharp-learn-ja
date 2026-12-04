using System.Globalization;
using System.Text;

if (!File.Exists("sales.csv"))
{
    Console.WriteLine("ファイルがありません");
    return;
}
string[] lines = File.ReadAllLines("sales.csv");
var names = new List<string>();
var totals = new Dictionary<string, long>();
int skipped = 0;
long total = 0;
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(',');
    if (cells.Length != 3 || cells[0].Trim() == "" ||
        !int.TryParse(cells[1], out int price) ||
        !int.TryParse(cells[2], out int quantity) ||
        price < 0 || price > 10000 || quantity < 0 || quantity > 1000)
    {
        skipped++;
        continue;
    }
    string name = cells[0].Trim();
    if (!totals.ContainsKey(name))
    {
        names.Add(name);
        totals[name] = 0;
    }
    long amount = (long)price * quantity;
    totals[name] += amount;
    total += amount;
}
using (var writer = new StreamWriter("report.csv", false,
    new UTF8Encoding(false)))
{
    writer.NewLine = "\n";
    writer.WriteLine("booth,total");
    foreach (string name in names)
    {
        writer.WriteLine(name + "," +
            totals[name].ToString(CultureInfo.InvariantCulture));
    }
}
Console.WriteLine("合計: " + total.ToString(CultureInfo.InvariantCulture) + " 円");
Console.WriteLine($"除外: {skipped} 行");
