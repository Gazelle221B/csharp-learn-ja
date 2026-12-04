File.WriteAllText("lecture-supplies.csv", "name,count\n紙皿,12\n紙コップ,8\n");
string[] lines = File.ReadAllLines("lecture-supplies.csv");
int total = 0;
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(',');
    int count = int.Parse(cells[1]);
    total += count;
    Console.WriteLine($"{cells[0]}: {count} 個");
}
Console.WriteLine($"合計: {total} 個");
