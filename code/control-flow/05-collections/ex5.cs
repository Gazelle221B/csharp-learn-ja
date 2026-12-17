string[] colors = { "赤", "青", "黄" };
var line = new Queue<string>(); // 並んで待つ列
var pile = new Stack<string>(); // 積み重ねる山
string fromLine = "";
string fromPile = "";

foreach (string color in colors)
{
    line.Enqueue(color);
    pile.Push(color);
}

fromLine = line.Dequeue();
fromPile = pile.Pop();

Console.WriteLine($"列から: {fromLine}");
Console.WriteLine($"山から: {fromPile}");
Console.WriteLine($"残り: {line.Count} と {pile.Count}");
