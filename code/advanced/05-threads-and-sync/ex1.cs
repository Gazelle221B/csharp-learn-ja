int completed = 0;
Task first = Task.Run(() =>
{
    Interlocked.Increment(ref completed);
});
Task second = Task.Run(() =>
{
    Interlocked.Increment(ref completed);
});
await Task.WhenAll(first, second);
Console.WriteLine($"完了 {completed} 件");
