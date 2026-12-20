using System.Runtime.CompilerServices;

var parts = new TaskCompletionSource<string>();
var memo = new RepairMemo(parts.Task);

memo.MoveNext();
Console.WriteLine("店長: 別の自転車を見る");
Console.WriteLine($"次の手順の番号: {memo.Step}");

parts.SetResult("チェーン");
Console.WriteLine($"代金 {await memo.Finished} 円");

// RepairAsync を、await の前と後で 2 つの手順に分けたメモ
class RepairMemo(Task<string> delivery)
{
    private int fee;
    private TaskAwaiter<string> awaiter;
    private readonly TaskCompletionSource<int> finished = new();

    public int Step { get; private set; } = 1;
    public Task<int> Finished => finished.Task;

    public void MoveNext()
    {
        if (Step == 1)
        {
            fee = 500;
            Console.WriteLine("係員: 部品を頼んだ");
            awaiter = delivery.GetAwaiter();
            Step = 2;
            if (!awaiter.IsCompleted)
            {
                // まだなら、届いた後に呼ぶメソッドを登録して戻る
                awaiter.OnCompleted(MoveNext);
                return;
            }
        }

        string part = awaiter.GetResult();
        Console.WriteLine($"係員: {part}を付けた");
        finished.SetResult(fee + 1200);
    }
}
