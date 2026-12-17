var inputs = new[]
{
    new string[] { },
    ["help"],
    ["help", "me"],
    ["add"],
    ["add", "milk"],
    ["add", "tea"],
    ["add", "bread", "butter"],
    ["add", "egg", "salt", "tea"],
    ["remove"],
    ["remove", "milk"],
    ["remove", "egg", "salt"],
};

foreach (var cmd in inputs)
{
    Console.WriteLine($"[{string.Join(" ", cmd)}] => {Run(cmd)}");
}

string Run(string[] cmd) => cmd switch
{
    [] => "コマンドなし",
    ["help"] => "使い方を表示",
    ["add", var item] => $"追加: {item}",
    ["add", .. var items] => $"まとめて追加: {items.Length} 個",
    _ => "不明なコマンド",
};
