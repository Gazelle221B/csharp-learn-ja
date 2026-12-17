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

// TODO: リストパターンで、次のように分類する(上から順に判定)
//   空                      => "コマンドなし"
//   help だけ               => "使い方を表示"
//   add と品物がちょうど 1 個 => "追加: <品物>"
//   add で始まる、ほかの形    => "まとめて追加: <add の後ろの個数> 個"
//   上のどれでもない         => "不明なコマンド"
string Run(string[] cmd)
{
    return "";
}
