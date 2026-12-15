int[] rgb = [255, 0, 0, 0, 51, 204];
int pixels = 2;
int[] planes = new int[rgb.Length];
for (int p = 0; p < pixels; p++)
{
    for (int c = 0; c < 3; c++)
        planes[c * pixels + p] = rgb[p * 3 + c];
}
Console.WriteLine(string.Join(" ", planes));
