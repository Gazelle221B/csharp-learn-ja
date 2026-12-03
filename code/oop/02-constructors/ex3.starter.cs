Stepper s = new Stepper(5);
Console.WriteLine(s.Next());
Console.WriteLine(s.Next());
Console.WriteLine(s.Next());

class Stepper(int step)
{
    int total;

    public int Next()
    {
        // TODO: total に step を足して、足したあとの total を返す
        return 0;
    }
}
