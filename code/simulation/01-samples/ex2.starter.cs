int?[] readings = [0, null, 6, 3, null, 7];
int used = 0;
int bright = 0;
foreach (int? sample in readings)
{
    // TODO: 記録があれば数え、その中で明るい回数も数える。
}
Console.WriteLine($"明るい {bright} / 記録 {used}");
