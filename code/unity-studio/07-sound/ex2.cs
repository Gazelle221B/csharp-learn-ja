// 1 個のチャイムは 500 ms 続く。同時に鳴らすのは 2 個まで
var endings = new List<int>();

foreach (int now in new[] { 0, 100, 200, 500, 550, 600 })
{
    endings.RemoveAll(end => end <= now);
    if (endings.Count < 2)
    {
        endings.Add(now + 500);
        Console.WriteLine($"{now} ms: 鳴らす");
    }
    else
    {
        Console.WriteLine($"{now} ms: 見送る");
    }
}
