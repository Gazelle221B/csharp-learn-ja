// 複数の値を返したいときは、タプルを戻り値にする。
var stats = Analyze([4, 8, 15, 16, 23, 42]);
Console.WriteLine($"最小={stats.Min}, 最大={stats.Max}, 平均={stats.Average}");

// 受け取りながら分解する。
var (min, max, _) = Analyze([3, 9, 5]);   // 要らない要素は _ で捨てる
Console.WriteLine($"min={min}, max={max}");

// 既存の変数に分解して代入することもできる。
int lo, hi;
(lo, hi, _) = Analyze([10, 20, 30]);
Console.WriteLine($"lo={lo}, hi={hi}");

(int Min, int Max, double Average) Analyze(int[] numbers)
{
    int minimum = numbers[0];
    int maximum = numbers[0];
    int sum = 0;
    foreach (int n in numbers)
    {
        if (n < minimum) minimum = n;
        if (n > maximum) maximum = n;
        sum += n;
    }
    return (minimum, maximum, (double)sum / numbers.Length);
}
