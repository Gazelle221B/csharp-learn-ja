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

// TODO: 2 から max までの偶数を、5 ミリ秒待ちながら 1 つずつ yield return する
async IAsyncEnumerable<int> EvensAsync(int max)
{
    await Task.Delay(1);
    yield break;
}
