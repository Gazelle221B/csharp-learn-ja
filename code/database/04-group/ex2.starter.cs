(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
// TODO: 60 秒以上を集めてから茶葉別にし、2 件以上の組だけ表示する
var groups = brews.GroupBy(b => b.Tea);
foreach (var g in groups)
    Console.WriteLine($"{g.Key} {g.Count()}");
