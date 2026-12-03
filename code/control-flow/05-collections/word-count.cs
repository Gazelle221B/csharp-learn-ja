// 単語の出現回数を数える、Dictionary の定番の使い方。
string[] words = { "red", "blue", "red", "green", "blue", "red" };
var counts = new Dictionary<string, int>();

foreach (string w in words)
{
    if (counts.TryGetValue(w, out int current))
    {
        counts[w] = current + 1;
    }
    else
    {
        counts[w] = 1;
    }
}

// 並び順に頼らず、確認したいキーを自分で指定して表示する。
Console.WriteLine($"red: {counts["red"]}");
Console.WriteLine($"blue: {counts["blue"]}");
Console.WriteLine($"green: {counts["green"]}");
