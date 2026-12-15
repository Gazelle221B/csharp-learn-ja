int[] light = [2, 8, 2, 8, 2, 8];
int step = 2;
for (int i = 0; i < light.Length; i += step)
{
    Console.WriteLine($"{i * 10} ms: {light[i]}");
}
