int Wrap(int a) => (a % 360 + 360) % 360;

foreach (var (from, to) in new[] { (20, 340), (330, 30), (45, 225), (10, 18) })
{
    int delta = Wrap(to - from + 180) - 180;
    int step = Math.Clamp(delta, -25, 25);
    Console.WriteLine($"{Wrap(from + step)}度");
}
