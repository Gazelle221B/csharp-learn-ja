// TODO: 流れごとに別の値を持てる入れ物に変える
string? current = null;

// 確かめる側。書き換えない
var orderA = new TaskCompletionSource();   // A-1 が部品を頼んだ合図
var orderB = new TaskCompletionSource();   // B-2 が部品を頼んだ合図
var partsA = new TaskCompletionSource();   // A-1 の部品が届く合図
var partsB = new TaskCompletionSource();   // B-2 の部品が届く合図
Write("開店");
Task a = RepairAsync("A-1", () =>
{
    orderA.SetResult();
    return partsA.Task;
});
await orderA.Task;   // A-1 の受け付けが済んでから、B-2 を始める
Task b = RepairAsync("B-2", () =>
{
    orderB.SetResult();
    return partsB.Task;
});
await orderB.Task;   // B-2 の受け付けが済んでから、掃除する
Write("店の掃除");
partsB.SetResult();
await b;
partsA.SetResult();
await a;
Write("閉店");

async Task RepairAsync(string number, Func<Task> orderParts)
{
    // TODO: 新しい入れ物に番号を入れる
    current = number;
    Write("受け付けた");
    await orderParts();   // 部品を頼み、届くまで待つ
    Write("直した");
}

void Write(string text)
{
    // TODO: 新しい入れ物から番号を読む
    Console.WriteLine($"[{current ?? "番号なし"}] {text}");
}
