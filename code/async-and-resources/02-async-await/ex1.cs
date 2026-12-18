// 確かめる側(書き換えない)。頼んだ直後は、まだ待っている途中のはず
Task<int> pending = AddAfterDelayAsync(2, 9);
Console.WriteLine($"頼んだ直後に終わっているか: {pending.IsCompleted}");
Console.WriteLine($"2 + 9 = {await pending}");
Console.WriteLine($"3 + 4 = {await AddAfterDelayAsync(3, 4)}");
Console.WriteLine($"-5 + 5 = {await AddAfterDelayAsync(-5, 5)}");

async Task<int> AddAfterDelayAsync(int a, int b)
{
    await Task.Delay(10);
    return a + b;
}
