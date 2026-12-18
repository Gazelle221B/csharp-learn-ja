var times3 = MakeMultiplier(3);
var times10 = MakeMultiplier(10);
var times0 = MakeMultiplier(0);

// 確かめる側(書き換えない)。どの関数も、自分の倍率を覚えているか確かめる
Console.WriteLine(times3(7));
Console.WriteLine(times10(7));
Console.WriteLine(times3(-2));
Console.WriteLine(times0(9));
Console.WriteLine(times10(times3(2)));

// TODO: 「引数に factor を掛けた値を返す関数」を返すように書き換える
static Func<int, int> MakeMultiplier(int factor)
{
    return x => x;
}
