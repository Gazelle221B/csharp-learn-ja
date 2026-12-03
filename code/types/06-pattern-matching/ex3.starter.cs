var inputs = new[]
{
    new string[] { },
    ["help"],
    ["add", "milk"],
    ["add", "bread", "butter"],
    ["remove", "milk"],
};

foreach (var cmd in inputs)
{
    Console.WriteLine($"[{string.Join(" ", cmd)}] => {Run(cmd)}");
}

// TODO: リストパターンで、次のように分類する(上から順に判定)
//   []                     => "コマンドなし"
//   ["help"]               => "使い方を表示"
//   ["add", var item]      => "追加: <item>"
//   ["add", ..var items]   => "まとめて追加: <個数> 個"   (items.Length を使う)
//   上のどれでもない       => "不明なコマンド"
string Run(string[] cmd)
{
    return "";
}
