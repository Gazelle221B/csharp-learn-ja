await foreach (int value in EvensAsync(6))
{
    Console.WriteLine($"偶数: {value}");
}

// TODO: 2 から max までの偶数を、5 ミリ秒待ちながら 1 つずつ yield return する
async IAsyncEnumerable<int> EvensAsync(int max)
{
    await Task.Delay(1);
    yield break;
}
