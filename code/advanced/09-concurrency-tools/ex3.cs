// 確かめる側。書き換えない
string[] allShops = ["駅前", "本町", "港", "丘"];
var gate = new System.Threading.Lock();
int now = 0;       // 問い合わせの最中の店の数
int most = 0;      // 最中の店が最も多かったときの数
int started = 0;   // 尋ね始めた店の数
var holding = new List<(string Shop, TaskCompletionSource Reply)>();  // 返事を止めている店
TaskCompletionSource[] begun = [];   // n 店目が尋ね始めた合図

await CheckAsync(1);
await CheckAsync(2);
await CheckAsync(3);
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

// 尋ね始めた店が limit 店(残りが少なければ残り全部)ふえるのを待ってから、
// その数だけ続けて返事をさせる。これを全部の店が返事をするまで繰り返す。
// 書き換えない
async Task CheckAsync(int limit)
{
    most = 0;
    started = 0;
    begun = allShops.Select(_ => new TaskCompletionSource()).ToArray();
    Task<int[]> asking = AskAllAsync(allShops, limit);
    int replied = 0;   // 返事をさせた数
    while (replied < allShops.Length)
    {
        int round = Math.Min(limit, allShops.Length - replied);
        await begun[replied + round - 1].Task;
        for (int i = 0; i < round; i++)
        {
            ReplyOne();
        }
        replied += round;
    }
    int[] counts = await asking;
    Console.WriteLine($"{limit} 店まで: {string.Join(",", counts)}");
    Console.WriteLine($"  最も多いとき: {most} 店");
}

// 返事を止めている店のうち、後から尋ね始めた店へ先に返事をさせる。
// 駅前は、ほかの店がいなくなるまで止めておく。書き換えない
void ReplyOne()
{
    TaskCompletionSource reply;
    lock (gate)
    {
        int pick = holding.Count - 1;
        for (int i = holding.Count - 1; i >= 0; i--)
        {
            if (holding[i].Shop != "駅前")
            {
                pick = i;
                break;
            }
        }
        reply = holding[pick].Reply;
        holding.RemoveAt(pick);
    }
    reply.SetResult();
}

// 1 店に残りの数を尋ねる。返事は、確かめる側の合図まで止まる。書き換えない
async Task<int> AskAsync(string shop)
{
    var reply = new TaskCompletionSource();   // 返事をしてよい合図
    int order;
    lock (gate)
    {
        now++;
        most = Math.Max(most, now);
        holding.Add((shop, reply));
        order = started;
        started++;
    }
    if (order < begun.Length)
    {
        begun[order].SetResult();
    }
    await reply.Task;
    lock (gate)
    {
        now--;
    }
    return shop switch { "駅前" => 7, "本町" => 0, "港" => 12, _ => 5 };
}
