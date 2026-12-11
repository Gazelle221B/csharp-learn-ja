// 点数の文字を数に直して平均を出します。途中の記録(ログ)を、重さの段階つきで出します。
// LOG_LEVEL で、どの段階から出すかを決めます。debug < info < error の順に重くなります。
var rank = new Dictionary<string, int> { { "debug", 0 }, { "info", 1 }, { "error", 2 } };
string level = Environment.GetEnvironmentVariable("LOG_LEVEL") ?? "info";

void Log(string kind, string message)
{
    if (rank[kind] >= rank[level])
    {
        Console.Error.WriteLine($"[{kind}] {message}");
    }
}

string[] inputs = { "70", "85", "abc", "90" };
Log("info", $"{inputs.Length} 個の点数を読みます");
int total = 0;
int count = 0;
foreach (string input in inputs)
{
    if (int.TryParse(input, out int score))
    {
        total += score;
        count++;
        Log("debug", $"{input} を足して total={total}");
    }
    else
    {
        Log("error", $"{input} は数ではないので飛ばします");
    }
}
Log("info", $"{count} 個を足しました");
Console.WriteLine($"平均: {total / count}");
