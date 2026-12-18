// 確かめる側(書き換えない)。上限が奇数のときと、偶数が 1 つもないときも確かめる
await ShowAsync(6);
await ShowAsync(7);
await ShowAsync(2);
await ShowAsync(1);

async Task ShowAsync(int max)
{
    List<int> values = [];
    await foreach (int value in EvensAsync(max))
    {
        values.Add(value);
    }
    string text = values.Count == 0 ? "なし" : string.Join(",", values);
    Console.WriteLine($"{max} まで: {text}");
}

async IAsyncEnumerable<int> EvensAsync(int max)
{
    for (int n = 2; n <= max; n += 2)
    {
        await Task.Delay(5);
        yield return n;
    }
}
