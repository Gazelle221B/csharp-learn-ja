int card = 144;
int gap = 16;
foreach (int width in new[] { 303, 304, 360 })
{
    int columns = width >= 2 * card + gap ? 2 : 1;
    Console.WriteLine($"{width}px {columns}列");
}
