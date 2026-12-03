Task<int> t1 = SquareAsync(1);
Task<int> t2 = SquareAsync(2);
Task<int> t3 = SquareAsync(3);

// TODO: Task.WhenAll で 3 つをまとめて待ち、結果を results に入れる
int[] results = [];

Console.WriteLine(string.Join(",", results));
Console.WriteLine($"合計 {results.Sum()}");

async Task<int> SquareAsync(int n)
{
    await Task.Delay(10);
    return n * n;
}
