Stepper s = new Stepper(5);
Stepper t = new Stepper(3);
Console.WriteLine($"s: {s.Next()}");
Console.WriteLine($"s: {s.Next()}");
Console.WriteLine($"t: {t.Next()}");    // t は t だけの合計を持つ
Console.WriteLine($"s: {s.Next()}");
Console.WriteLine($"t: {t.Next()}");

class Stepper(int step)
{
    int total;

    public int Next()
    {
        total += step;
        return total;
    }
}
