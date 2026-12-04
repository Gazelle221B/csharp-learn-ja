string draft = Console.ReadLine() ?? "";
string label = draft.Trim();
label = label.Replace("/", "・");

Console.WriteLine($"入力そのまま: [{draft}]");
Console.WriteLine($"札に印刷する文字: [{label}]");
