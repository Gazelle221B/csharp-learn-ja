Stepper s = new Stepper(5);
Console.WriteLine(s.Next());
Console.WriteLine(s.Next());
Console.WriteLine(s.Next());

class Stepper(int step)
{
    int total;

    public int Next()
    {
        total += step;
        return total;
    }
}
