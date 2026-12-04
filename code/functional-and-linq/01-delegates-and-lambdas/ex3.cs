Func<int, int> addOne = x => x + 1;
Func<int, int> doubleIt = x => x * 2;

var f = Compose(addOne, doubleIt);
Console.WriteLine(f(5));
Console.WriteLine(f(0));

var g = Compose(doubleIt, addOne);
Console.WriteLine(g(5));
Console.WriteLine(g(0));

static Func<int, int> Compose(Func<int, int> first, Func<int, int> second)
{
    return x => second(first(x));
}
