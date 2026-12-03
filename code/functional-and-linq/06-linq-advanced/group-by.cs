Student[] students =
[
    new("青木", "A", 82), new("井上", "B", 64), new("上田", "A", 91),
    new("遠藤", "C", 55), new("小川", "B", 78), new("加藤", "A", 70),
];

// GroupBy: キーごとにまとめる。各グループは Key と、中身の要素の列を持つ
foreach (var g in students.GroupBy(s => s.Class))
{
    Console.WriteLine($"クラス {g.Key}: {g.Count()} 人");
    foreach (var s in g)
    {
        Console.WriteLine($"  {s.Name} {s.Score}");
    }
}

// グループごとの集計を Select で作る
var averages = students
    .GroupBy(s => s.Class)
    .Select(g => new { Class = g.Key, Average = g.Average(s => s.Score) })
    .OrderBy(x => x.Class);
foreach (var x in averages)
{
    Console.WriteLine($"{x.Class}: {x.Average:F1}");
}

record Student(string Name, string Class, int Score);
