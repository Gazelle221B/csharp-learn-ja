int card = 160;
int gap = 12;
foreach (int width in new[] { 320, 332, 500 })
{
    bool fits = width >= card * 2 + gap;
    Console.WriteLine($"{width}px で {(fits ? 2 : 1)}列");
}
