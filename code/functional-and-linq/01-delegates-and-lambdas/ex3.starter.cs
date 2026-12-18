Func<int, int> addOne = x => x + 1;
Func<int, int> doubleIt = x => x * 2;

// 確かめる側(書き換えない)。順番を入れ替えると、結果が変わる
var f = Compose(addOne, doubleIt);      // 1 を足してから 2 倍
Console.WriteLine(f(5));
Console.WriteLine(f(0));

var g = Compose(doubleIt, addOne);      // 2 倍してから 1 を足す
Console.WriteLine(g(5));
Console.WriteLine(g(0));

var h = Compose(x => x - 3, x => x * x);    // 3 を引いてから 2 乗
Console.WriteLine(h(1));
Console.WriteLine(h(10));

// TODO: まず first を呼び、その戻り値を second に渡す関数を返す
static Func<int, int> Compose(Func<int, int> first, Func<int, int> second)
{
    return x => x;
}
