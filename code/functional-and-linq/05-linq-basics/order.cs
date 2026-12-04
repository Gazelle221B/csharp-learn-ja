Person[] people =
[
    new("佐藤", 30), new("鈴木", 25), new("高橋", 30), new("田中", 25), new("伊藤", 41),
];

// OrderBy: 昇順 / OrderByDescending: 降順
Console.WriteLine(string.Join(" ", people.OrderBy(p => p.Age).Select(p => p.Name)));
Console.WriteLine(string.Join(" ", people.OrderByDescending(p => p.Age).Select(p => p.Name)));

// ThenBy: 同じ値のときの、第 2 の並べ替えキー
var sorted = people.OrderBy(p => p.Age).ThenByDescending(p => p.Name, StringComparer.Ordinal);
foreach (var p in sorted)
{
    Console.WriteLine($"{p.Age} {p.Name}");
}

// 元の配列は並べ替わらない
Console.WriteLine(people[0].Name);

record Person(string Name, int Age);
