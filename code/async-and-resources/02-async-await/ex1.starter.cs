// 確かめる側(書き換えない)。待ち終わりの合図は、確かめる側が出す
var signal = new TaskCompletionSource();
Task<int> pending = AddAfterWaitAsync(2, 9, () => signal.Task);
Console.WriteLine($"合図の前に終わっているか: {pending.IsCompleted}");
signal.SetResult();
Console.WriteLine($"2 + 9 = {await pending}");
Console.WriteLine($"3 + 4 = {await AddAfterWaitAsync(3, 4, () => Task.Delay(10))}");
Console.WriteLine($"-5 + 5 = {await AddAfterWaitAsync(-5, 5, () => Task.Delay(10))}");

// TODO: wait() が返す Task を await で待ってから、a + b を返すように書く
async Task<int> AddAfterWaitAsync(int a, int b, Func<Task> wait)
{
    return 0;
}
