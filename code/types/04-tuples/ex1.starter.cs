Show(17, 5);
Show(20, 4);
Show(3, 7);

void Show(int a, int b)
{
    var (q, r) = DivRem(a, b);
    Console.WriteLine($"{a} ÷ {b}: 商={q}, あまり={r}");
}

// TODO: 商とあまりを、この順でタプルにして返す
(int Quotient, int Remainder) DivRem(int a, int b)
{
    return (0, 0);
}
