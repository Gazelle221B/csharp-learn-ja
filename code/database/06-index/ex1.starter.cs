(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
// TODO: 茶葉 1 の短い順、同じなら番号順で先頭 2 件にする
var rows = brews;
foreach (var b in rows) Console.WriteLine($"{b.Id} {b.Sec}");
