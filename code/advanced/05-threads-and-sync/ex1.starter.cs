int completed = 0;
Task first = Task.Run(() =>
{
    // TODO: completed を安全に 1 増やします。
});
Task second = Task.Run(() =>
{
    // TODO: completed を安全に 1 増やします。
});
await Task.WhenAll(first, second);
Console.WriteLine($"完了 {completed} 件");
