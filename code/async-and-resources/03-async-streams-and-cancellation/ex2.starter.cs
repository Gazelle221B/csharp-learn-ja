// 確かめる側(書き換えない)。一休みの合図は、確かめる側が出す。
// 合図を待つ間は、まだ集め終わっていないはず
var signal = new TaskCompletionSource();
Task first = ShowAsync(6, () => signal.Task);
Console.WriteLine($"合図の前に集め終わっているか: {first.IsCompleted}");
signal.SetResult();
await first;

// 上限が奇数のときと、偶数が 1 つもないときも確かめる。ここでは 5 ミリ秒ずつ一休みする
await ShowAsync(7, () => Task.Delay(5));
await ShowAsync(2, () => Task.Delay(5));
await ShowAsync(1, () => Task.Delay(5));

async Task ShowAsync(int max, Func<Task> rest)
{
    List<int> values = [];
    await foreach (int value in EvensAsync(max, rest))
    {
        values.Add(value);
    }
    string text = values.Count == 0 ? "なし" : string.Join(",", values);
    Console.WriteLine($"{max} まで: {text}");
}

// TODO: 2 から max までの偶数を、1 つ渡す前に毎回 rest() を await で待ってから、
//       1 つずつ yield return する
async IAsyncEnumerable<int> EvensAsync(int max, Func<Task> rest)
{
    await Task.Delay(1);
    yield break;
}
