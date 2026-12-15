int?[] readings = [0, null, 6, 3, null, 7];
int used = 0;
int bright = 0;
foreach (int? sample in readings)
{
    if (sample is int value)
    {
        used++;
        if (value >= 6) bright++;
    }
}
Console.WriteLine($"明るい {bright} / 記録 {used}");
