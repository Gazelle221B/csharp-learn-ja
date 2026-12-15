int[] red = [255, 0, 0, 51, 102, 204];
int width = 3;
for (int y = 0; y < 2; y++)
{
    for (int x = 0; x < width; x++)
    {
        int index = y * width + x;
        Console.WriteLine($"行 {y} 列 {x}: 赤 {red[index]}");
    }
}
