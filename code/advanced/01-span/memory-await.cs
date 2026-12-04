int[] counts = [3, 5, 7];
Memory<int> saved = counts.AsMemory(1, 2);
await Task.Delay(1);

Console.WriteLine($"待った後の先頭: {saved.Span[0]}");
saved.Span[0] = 6;
Console.WriteLine($"元の配列: {counts[1]}");
