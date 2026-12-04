Console.WriteLine(Power(2, 10));
Console.WriteLine(Power(5, 3));
Console.WriteLine(Power(7, 0));

long Power(long b, int exponent)
{
    if (exponent == 0)
    {
        return 1;
    }
    return b * Power(b, exponent - 1);
}
