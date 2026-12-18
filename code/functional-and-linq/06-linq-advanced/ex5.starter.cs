int calls = 0;
// 値段はどれも 0 以上。最後の 2 億円は、11 倍すると int に収まらない
int[] prices = [125, 80, 300, 55, 200_000_000];

// 税込みの値段(1 円未満は切り捨て)。10 % を足すので、p に p / 10 を足す。
// 計算するたびに calls を 1 増やす
// TODO: 計算した値段をリストに保存して、1 品につき 1 回だけ計算するようにする
var withTax = prices.Select(p =>
{
    calls++;
    return p + p / 10;
});

// 確かめる側(書き換えない)。同じ値段を 3 回使う
Console.WriteLine($"最高 {withTax.Max()} 円");
Console.WriteLine($"合計 {withTax.Sum()} 円");
Console.WriteLine($"最安 {withTax.Min()} 円");
Console.WriteLine($"計算した回数 {calls}");
