int[] data = { 4, 8, 15, 16, 23, 42, 8, 4, 15, 4 };

var unique = new HashSet<int>(data);
Console.WriteLine($"異なる値は {unique.Count} 個");

int[] extended = [-1, ..data];
Console.WriteLine($"extended は {extended.Length} 個");
Console.WriteLine(string.Join(" ", extended));
