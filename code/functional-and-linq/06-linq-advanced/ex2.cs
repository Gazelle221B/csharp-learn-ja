// 番号は小さい順に並んでいない。同じ番号は 2 回出てこない。名前は 1 つ多い
int[] ids = [103, 101, 102];
string[] names = ["春", "夏", "秋", "冬"];

foreach (var (id, name) in ids.Zip(names))
{
    Console.WriteLine($"{id}={name}");
}

var dict = ids.Zip(names).ToDictionary(p => p.First, p => p.Second);

// 確かめる側(書き換えない)
Console.WriteLine(dict[102]);
Console.WriteLine(dict[103]);
Console.WriteLine(dict[101]);
Console.WriteLine($"{dict.Count} 組");
