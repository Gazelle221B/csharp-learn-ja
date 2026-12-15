bool flipped = false;
bool shown = false;
foreach (bool open in new[] { true, true })
{
    flipped = !flipped;
    shown = open;
    Console.WriteLine($"反転 {flipped} / 指定 {shown}");
}
