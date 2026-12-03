var times3 = MakeMultiplier(3);
var times10 = MakeMultiplier(10);
Console.WriteLine(times3(7));
Console.WriteLine(times10(7));

static Func<int, int> MakeMultiplier(int factor)
{
    return x => x * factor;
}
