Func<int, int> addOne = x => x + 1;
Func<int, int> doubleIt = x => x * 2;

// 5 に addOne → doubleIt の順で適用する
var f = Compose(addOne, doubleIt);
Console.WriteLine(f(5));
Console.WriteLine(f(0));

// 逆順で適用する
var g = Compose(doubleIt, addOne);
Console.WriteLine(g(5));
Console.WriteLine(g(0));

// TODO: first を先に、次に second を適用する関数を返す
static Func<int, int> Compose(Func<int, int> first, Func<int, int> second)
{
    return x => x;
}
