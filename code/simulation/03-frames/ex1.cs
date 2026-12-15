int[] readings = [26, 30, 32];
foreach (int raw in readings)
{
    int angle = (raw - 30) * -3;
    Console.WriteLine($"右の羽 {angle} 度");
}
