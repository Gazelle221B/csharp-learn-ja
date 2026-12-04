File.WriteAllText("lecture-input.csv", "name,count\n紙皿,12\n紙コップ,8\n");
string[] lines = File.ReadAllLines("lecture-input.csv");
List<string> report = new List<string> { "name,boxes" };
for (int i = 1; i < lines.Length; i++)
{
    string[] cells = lines[i].Split(",");
    int count = int.Parse(cells[1]);
    int boxes = (count + 9) / 10;
    report.Add($"{cells[0]},{boxes}");
}
File.WriteAllText("lecture-report.csv", string.Join("\n", report) + "\n");
Console.Write(File.ReadAllText("lecture-report.csv"));
