double x = 2, width = 1;
foreach (double z in new[] { 2, 4, 8 })
{
    double k = 120 / z;
    Console.WriteLine($"奥行き {z} 正射影 {160 + 30 * x} 幅 {30 * width}");
    Console.WriteLine($"奥行き {z} 透視 {160 + k * x} 幅 {k * width}");
}
