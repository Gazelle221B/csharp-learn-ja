var times3 = MakeMultiplier(3);
var times10 = MakeMultiplier(10);
Console.WriteLine(times3(7));
Console.WriteLine(times10(7));

// TODO: 「引数に factor を掛けた値を返す関数」を返すように書き換える
static Func<int, int> MakeMultiplier(int factor)
{
    return x => x;
}
