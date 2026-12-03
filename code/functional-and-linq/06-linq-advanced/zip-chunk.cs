string[] names = ["春", "夏", "秋", "冬"];
int[] temps = [15, 28, 17, 5];

// Zip: 2 つの列を同じ位置どうしで組にする
foreach (var (name, temp) in names.Zip(temps))
{
    Console.WriteLine($"{name}: {temp}");
}
Console.WriteLine(string.Join(",", names.Zip(temps, (n, t) => $"{n}{t}")));

// 長さが違うと、短い方に合わせて打ち切られる
Console.WriteLine(new[] { 1, 2, 3 }.Zip(new[] { 10, 20 }).Count());

// Chunk: 決まった個数ずつに分ける(最後は余り)
int[] numbers = [1, 2, 3, 4, 5, 6, 7];
foreach (var chunk in numbers.Chunk(3))
{
    Console.WriteLine(string.Join(",", chunk));
}
