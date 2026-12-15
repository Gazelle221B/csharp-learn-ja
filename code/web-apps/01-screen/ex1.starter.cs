int card = 144;
int gap = 16;
foreach (int width in new[] { 303, 304, 360 })
{
    // TODO: 2枚とすき間が入れば2列にする
    int columns = 1;
    Console.WriteLine($"{width}px {columns}列");
}
