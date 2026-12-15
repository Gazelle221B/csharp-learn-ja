var orders = new[] { (Owner: "青", No: 21), (Owner: "緑", No: 22),
    (Owner: "青", No: 23) };
foreach (string? user in new string?[] { "青", null, "黄" })
{
    // TODO: 未確認なら案内だけ。確認済みなら自分の分を数える
    int count = 0;
    Console.WriteLine($"{user} {count}件");
}
