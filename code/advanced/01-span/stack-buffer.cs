Span<int> counts = stackalloc int[3];
counts.Clear();
counts[0] = 4;
counts[1] = 7;
counts[2] = 2;

int total = 0;
foreach (int count in counts)
{
    total += count;
}
Console.WriteLine($"合計: {total}");
