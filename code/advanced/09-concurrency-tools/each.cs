var arrived = new TaskCompletionSource();  // 返事が来た合図
string[] shops = ["駅前", "本町", "港"];

int wrong = 0;
Parallel.ForEach(shops, async shop =>
{
    await arrived.Task;
    Interlocked.Increment(ref wrong);
});
Console.WriteLine($"ForEach の後: {wrong} 店");

arrived.SetResult();

int right = 0;
var options = new ParallelOptions { MaxDegreeOfParallelism = 2 };
await Parallel.ForEachAsync(shops, options, async (shop, token) =>
{
    await arrived.Task;
    Interlocked.Increment(ref right);
});
Console.WriteLine($"ForEachAsync の後: {right} 店");
