// 確かめる側(書き換えない)。届く数を変えて 2 回確かめる
await PrintSquaresAsync(3);
Console.WriteLine("---");
await PrintSquaresAsync(1);

// TODO: SquaresAsync(count) から届く値を await foreach で 1 件ずつ受け取り、
//       「元の数 -> 2 乗」の形で 1 行ずつ表示する
async Task PrintSquaresAsync(int count)
{
    await Task.Delay(1);
}

async IAsyncEnumerable<(int N, int Square)> SquaresAsync(int count)
{
    for (int n = 1; n <= count; n++)
    {
        await Task.Delay(5);
        yield return (n, n * n);
    }
}
