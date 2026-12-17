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
        // TODO: total に step を足して、足したあとの total を返す
        return 0;
    }
}
