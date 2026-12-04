string line = "箱数=42";
ReadOnlySpan<char> digits = line.AsSpan(3);
int boxes = int.Parse(digits);
Console.WriteLine($"箱数: {boxes}");
Console.WriteLine($"元の行: {line}");
