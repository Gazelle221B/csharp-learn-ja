if (!File.Exists("guests.txt"))
{
    Console.WriteLine("ファイルがありません");
    return;
}
int count = 0;
foreach (string line in File.ReadAllLines("guests.txt"))
{
    if (line.Trim() != "") count++;
}
Console.WriteLine($"受付: {count} 人");
