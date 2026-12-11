// 標準入力から 1 行ずつ読み、同じ行が何回出たかを数えます。
// シェルの sort | uniq -c と同じ仕事を、C# で書いたものです。
var counts = new Dictionary<string, int>();
string? line = Console.ReadLine();
while (line != null)
{
    if (counts.TryGetValue(line, out int current))
    {
        counts[line] = current + 1;
    }
    else
    {
        counts[line] = 1;
    }
    line = Console.ReadLine();
}
// 並べ替えはシェルの sort に任せるので、ここでは「回数 名前」の形で出すだけにします。
foreach (var pair in counts)
{
    Console.Write(pair.Value + " " + pair.Key + "\n");
}
