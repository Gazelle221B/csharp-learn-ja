(int Id, int Tea, int Sec, int? Score)[] brews =
[
    (11, 1, 60, 4), (12, 2, 90, null),
    (13, 1, 90, 5), (14, 1, 45, 0)
];
Console.WriteLine($"記録 {brews.Length}");
Console.WriteLine($"採点 {brews.Count(b => b.Score.HasValue)}");
Console.WriteLine($"茶葉 {brews.Select(b => b.Tea).Distinct().Count()}");
