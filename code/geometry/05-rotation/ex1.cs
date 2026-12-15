foreach (int angle in new[] { -725, -10, 360, 725 })
{
    int wrapped = (angle % 360 + 360) % 360;
    Console.WriteLine($"{wrapped}度");
}
