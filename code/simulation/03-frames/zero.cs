int home = 40;
foreach (int raw in new[] { 30, 40, 60 })
{
    int angle = raw - home;
    Console.WriteLine($"目盛り {raw} → {angle} 度");
}
