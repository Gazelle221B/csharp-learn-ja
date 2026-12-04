int[] stock = [5, 8, 11, 14];
Span<int> window = stock.AsSpan(1, 2);
window[0] = 9;
Console.WriteLine(string.Join(",", stock));
