int[] ids = [1, 2, 3];
string[] names = ["春", "夏", "秋"];

foreach (var (id, name) in ids.Zip(names))
{
    Console.WriteLine($"{id}={name}");
}

var dict = ids.Zip(names).ToDictionary(p => p.First, p => p.Second);
Console.WriteLine(dict[3]);
