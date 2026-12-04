foreach (var n in Powers())
{
    if (n >= 100) break;
    Console.WriteLine(n);
}

static IEnumerable<int> Powers()
{
    int value = 1;
    while (true)
    {
        yield return value;
        value *= 2;
    }
}
