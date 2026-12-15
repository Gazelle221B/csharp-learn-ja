// 1 個のチャイムは 500 ms 続く。同時に鳴らすのは 2 個まで
var endings = new List<int>();

foreach (int now in new[] { 0, 100, 200, 500, 550, 600 })
{
    // TODO: 鳴り終わった物を endings から外す
    // TODO: 2 個より少ないときだけ鳴らし、終わる時刻を足す
    Console.WriteLine($"{now} ms: 鳴らす");
}
