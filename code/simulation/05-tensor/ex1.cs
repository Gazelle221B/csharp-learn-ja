int[] rgb = [255, 0, 0, 0, 51, 204, 51, 102, 153];
for (int p = 0; p < rgb.Length / 3; p++)
{
    int blue = rgb[p * 3 + 2];
    Console.WriteLine($"画素 {p}: 青 {blue}");
}
