// 確かめる側(書き換えない)。値段の並びを変えて 3 回確かめる。値段はどれも 0 以上。
// 2 つ目は税込みの値段が、3 つ目は税込みの合計が、int に収まらない
Report([125, 80, 300, 55, 200_000_000]);
Report([2_000_000_000]);
Report([1_900_000_000, 200_000_000]);

void Report(int[] prices)
{
    int calls = 0;
    // 税込みの値段(1 円未満は切り捨て)。10 % を足すので、p に p / 10 を足す。
    // int に収まらない値段もあるので、long にしてから足す。計算するたびに calls を 1 増やす
    // TODO: 計算した値段をリストに保存して、1 品につき 1 回だけ計算するようにする
    var withTax = prices.Select(p =>
    {
        calls++;
        return (long)p + p / 10;
    });

    // 確かめる側(書き換えない)。同じ値段を 3 回使う
    Console.WriteLine($"最高 {withTax.Max()} 円 / 合計 {withTax.Sum()} 円 / 最安 {withTax.Min()} 円 / 計算した回数 {calls}");
}
