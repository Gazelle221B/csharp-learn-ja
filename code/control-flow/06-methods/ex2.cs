Console.WriteLine(Average(80, 90));
Console.WriteLine(Average(80, 85));
Console.WriteLine(Average(70, 85, 100));
Console.WriteLine(Average());

double Average(params int[] values)
{
    if (values.Length == 0)
    {
        return 0;
    }

    int sum = 0;
    foreach (int v in values)
    {
        sum += v;
    }
    return (double)sum / values.Length;
}
