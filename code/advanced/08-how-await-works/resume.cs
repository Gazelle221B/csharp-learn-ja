// 部品が届いた合図。SetResult を呼ぶまで終わらない
var parts = new TaskCompletionSource<string>();

Task<int> repair = RepairAsync(parts.Task);
Console.WriteLine("店長: 別の自転車を見る");

parts.SetResult("チェーン");
Console.WriteLine($"代金 {await repair} 円");

async Task<int> RepairAsync(Task<string> delivery)
{
    int fee = 500;
    Console.WriteLine("係員: 部品を頼んだ");
    string part = await delivery;
    Console.WriteLine($"係員: {part}を付けた");
    return fee + 1200;
}
