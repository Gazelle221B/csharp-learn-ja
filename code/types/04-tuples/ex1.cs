var (q, r) = DivRem(17, 5);
Console.WriteLine($"商={q}, あまり={r}");

(int Quotient, int Remainder) DivRem(int a, int b)
{
    return (a / b, a % b);
}
