Show(8, 3);
Show(2, 9);
Show(5, 5);
Show(-1, -6);
Show(4, 3);
Show(3, 4);

void Show(int a, int b)
{
    var (small, large) = Sort(a, b);
    Console.WriteLine($"{a} と {b} → {small}, {large}");
}

(int Small, int Large) Sort(int a, int b)
{
    if (a > b)
    {
        (a, b) = (b, a);
    }
    return (a, b);
}
