int Wrap(int angle) => (angle % 360 + 360) % 360;

foreach (var (from, to) in new[] { (350, 10), (10, 350), (0, 180) })
{
    int raw = to - from;
    int delta = Wrap(raw + 180) - 180;
    Console.WriteLine($"差 {raw} → {delta}度");
}
