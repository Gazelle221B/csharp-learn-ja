#:property AllowUnsafeBlocks=true

int[] readings = [10, 20, 30];
unsafe
{
    fixed (int* first = readings)
    {
        for (int index = 0; index < readings.Length; index++)
        {
            first[index] += 2;
        }
    }
}
Console.WriteLine(string.Join(",", readings));
