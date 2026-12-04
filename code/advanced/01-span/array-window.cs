int[] readings = [12, 18, 24, 30];
int[] copy = readings[1..3];
copy[0] = 99;
Console.WriteLine($"コピーの変更後: {readings[1]}");

Span<int> window = readings.AsSpan(1, 2);
window[0] = 21;
Console.WriteLine($"窓の変更後: {readings[1]}");
Console.WriteLine($"窓の長さ: {window.Length}");
