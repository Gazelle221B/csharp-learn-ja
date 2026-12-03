int[] temps = { 18, 25, 22, 30, 27, 15, 21 };

int max = temps[0];
int min = temps[0];

foreach (int t in temps)
{
    if (t > max)
    {
        max = t;
    }
    if (t < min)
    {
        min = t;
    }
}

Console.WriteLine($"最高: {max} 度、最低: {min} 度");
