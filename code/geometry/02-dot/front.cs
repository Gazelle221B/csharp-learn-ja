int fx = 1, fy = 0;
foreach (var (x, y) in new[] { (4, 3), (0, 3), (-2, 3) })
{
    int dot = fx * x + fy * y;
    string side = dot > 0 ? "前" : dot < 0 ? "後ろ" : "横";
    Console.WriteLine($"{dot} {side}");
}
