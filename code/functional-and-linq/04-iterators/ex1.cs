foreach (var n in Countdown(5))
{
    Console.WriteLine(n);
}

static IEnumerable<int> Countdown(int n)
{
    for (int i = n; i >= 1; i--)
    {
        yield return i;
    }
}
