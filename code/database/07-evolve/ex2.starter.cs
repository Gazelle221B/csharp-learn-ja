(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var next = brews.Select(b => (b.Id, b.Sec, Ms: b.Sec * 1000)).ToArray();
next[2].Ms = 9000;
// TODO: 秒とミリ秒が対応しない番号を全て表示し、使う版を決める
