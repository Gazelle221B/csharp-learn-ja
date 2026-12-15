int Wrap(int a) => (a % 360 + 360) % 360;

foreach (var (from, to) in new[] { (20, 340), (330, 30), (45, 225), (10, 18) })
{
    // TODO: 最短の差を求め、1回の回転を制限する
    int step = 0;
    Console.WriteLine($"{Wrap(from + step)}度");
}
