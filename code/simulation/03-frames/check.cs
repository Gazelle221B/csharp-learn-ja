foreach (int raw in new[] { 90, 100, 110 })
{
    int angle = (raw - 100) * -2;
    int back = 100 - angle / 2;
    Console.WriteLine($"{raw} → {angle} 度 → {back}");
}
