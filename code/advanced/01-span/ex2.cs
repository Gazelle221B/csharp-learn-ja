string line = "個数=27";
ReadOnlySpan<char> digits = line.AsSpan(3);
int count = int.Parse(digits);
Console.WriteLine($"個数: {count}");
