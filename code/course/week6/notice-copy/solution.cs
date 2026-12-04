if (!File.Exists("notes.txt"))
{
    Console.WriteLine("ファイルがありません");
    return;
}
List<string> notices = new List<string>();
foreach (string line in File.ReadAllLines("notes.txt"))
{
    string text = line.Trim();
    if (text != "") notices.Add(text);
}
string output = string.Join("\n", notices);
if (notices.Count > 0) output += "\n";
File.WriteAllText("notice.txt", output);
Console.WriteLine($"保存: {notices.Count} 行");
