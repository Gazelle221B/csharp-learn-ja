string[] colors = { "赤", "青", "黄" };
var line = new Queue<string>(); // 並んで待つ列
var pile = new Stack<string>(); // 積み重ねる山
string fromLine = "";
string fromPile = "";

foreach (string color in colors)
{
    // TODO 1: color を、line と pile の両方に入れる
}

// TODO 2: 1 つずつ取り出して、fromLine と fromPile に入れる

Console.WriteLine($"列から: {fromLine}");
Console.WriteLine($"山から: {fromPile}");
Console.WriteLine($"残り: {line.Count} と {pile.Count}");
