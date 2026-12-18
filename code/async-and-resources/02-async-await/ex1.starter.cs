// 確かめる側(書き換えない)。待ち終わりの合図は、確かめる側が出す。
// 渡した wait が呼ばれると「待ちに入る」と表示されるので、本当に呼んだかが分かる
var signal = new TaskCompletionSource();
Task<int> pending = AddAfterWaitAsync(2, 9, () =>
{
    Console.WriteLine("2 + 9: 合図を待ちに入る");
    return signal.Task;
});
Console.WriteLine($"合図の前に終わっているか: {pending.IsCompleted}");
signal.SetResult();
Console.WriteLine($"2 + 9 = {await pending}");

int sum = await AddAfterWaitAsync(3, 4, () =>
{
    Console.WriteLine("3 + 4: 10 ミリ秒の待ちに入る");
    return Task.Delay(10);
});
Console.WriteLine($"3 + 4 = {sum}");
sum = await AddAfterWaitAsync(-5, 5, () =>
{
    Console.WriteLine("-5 + 5: 10 ミリ秒の待ちに入る");
    return Task.Delay(10);
});
Console.WriteLine($"-5 + 5 = {sum}");

// TODO: wait() が返す Task を await で待ってから、a + b を返すように書く
async Task<int> AddAfterWaitAsync(int a, int b, Func<Task> wait)
{
    return 0;
}
