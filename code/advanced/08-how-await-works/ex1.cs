var current = new AsyncLocal<string?>();

// 確かめる側。書き換えない
var partsA = new TaskCompletionSource();
var partsB = new TaskCompletionSource();
Write("開店");
Task a = RepairAsync("A-1", partsA.Task);
Task b = RepairAsync("B-2", partsB.Task);
Write("店の掃除");
partsB.SetResult();
await b;
partsA.SetResult();
await a;
Write("閉店");

async Task RepairAsync(string number, Task delivery)
{
    current.Value = number;
    Write("受け付けた");
    await delivery;
    Write("直した");
}

void Write(string text)
{
    Console.WriteLine($"[{current.Value ?? "番号なし"}] {text}");
}
