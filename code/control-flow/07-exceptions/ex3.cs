int[] ages = { 30, -4, 0, 150, 200, 18 };

foreach (int age in ages)
{
    try
    {
        Check(age);
        Console.WriteLine($"{age}: OK");
    }
    catch (ArgumentOutOfRangeException ex)
    {
        Console.WriteLine($"{age}: {ex.ParamName} が範囲外です");
    }
}

void Check(int age)
{
    if (age < 0 || age > 150)
    {
        throw new ArgumentOutOfRangeException("age");
    }
}
