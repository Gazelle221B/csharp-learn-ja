List<int> counts = new List<int> { 2, 0, 3 };
IEnumerable<int> planned = counts.Where(count => count > 0);
int[] saved = planned.ToArray();

counts.Add(4);

Console.WriteLine($"後で取り出す: {string.Join(", ", planned)}");
Console.WriteLine($"先に保存する: {string.Join(", ", saved)}");
