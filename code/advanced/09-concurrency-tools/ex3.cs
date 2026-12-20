// 確かめる側。書き換えない
var gate = new System.Threading.Lock();
int now = 0;     // 問い合わせの最中の店の数
int most = 0;    // 最中の店が最も多かったときの数
var two = new TaskCompletionSource();    // 2 店の最中になった合図
var open = new TaskCompletionSource();   // 返事を始める合図
var last = new TaskCompletionSource();   // 最後の店が返事をした合図

Task<int[]> asking = AskAllAsync(["駅前", "本町", "港", "丘"], 2);
bool together = await Task.WhenAny(two.Task, Task.Delay(1000)) == two.Task;
open.SetResult();
int[] counts = await asking;
Console.WriteLine($"返事: {string.Join(",", counts)}");
Console.WriteLine($"2 店が同時に進んだか: {together}");
Console.WriteLine($"最も多いとき: {most} 店");

int[] none = await AskAllAsync([], 2);
Console.WriteLine($"店がないとき: {none.Length} 件");

async Task<int[]> AskAllAsync(string[] shops, int limit)
{
    int[] results = new int[shops.Length];
    var options = new ParallelOptions { MaxDegreeOfParallelism = limit };
    await Parallel.ForEachAsync(Enumerable.Range(0, shops.Length), options,
        async (i, token) => results[i] = await AskAsync(shops[i]));
    return results;
}

// 1 店に残りの数を尋ねる。書き換えない
async Task<int> AskAsync(string shop)
{
    lock (gate)
    {
        now++;
        most = Math.Max(most, now);
        if (now == 2)
        {
            two.TrySetResult();
        }
    }
    await open.Task;
    if (shop == "駅前")
    {
        // 最後の店の返事より後に返す。来なければ 1 秒であきらめる
        await Task.WhenAny(last.Task, Task.Delay(1000));
    }
    lock (gate)
    {
        now--;
    }
    if (shop == "丘")
    {
        last.TrySetResult();
    }
    return shop switch { "駅前" => 7, "本町" => 0, "港" => 12, _ => 5 };
}
