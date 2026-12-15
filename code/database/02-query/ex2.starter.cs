(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
// TODO: 60 秒以上から、秒数、番号とも大きい順に 2 件選ぶ
var rows = brews;
foreach (var b in rows)
    Console.WriteLine($"{b.Id} {b.Sec}");
