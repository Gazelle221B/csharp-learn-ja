(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
var next = brews.Select(b => (b.Id, b.Sec, Ms: b.Sec * 1000)).ToArray();
next[1].Ms = 9000;
bool ready = next.All(b => b.Ms == b.Sec * 1000);
Console.WriteLine(ready ? "新版" : "旧版");
foreach (var b in next)
    Console.WriteLine($"{b.Id} {(ready ? b.Ms / 1000 : b.Sec)}");
