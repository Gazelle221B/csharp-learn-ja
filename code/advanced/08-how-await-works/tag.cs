string board = "";                     // 全員で使う 1 枚の黒板
var tag = new AsyncLocal<string>();    // 流れごとの名札

var partsA = new TaskCompletionSource();
var partsB = new TaskCompletionSource();
Task a = RepairAsync("A-1", partsA.Task);
Task b = RepairAsync("B-2", partsB.Task);

partsA.SetResult();
await a;
partsB.SetResult();
await b;

async Task RepairAsync(string number, Task delivery)
{
    board = number;
    tag.Value = number;
    await delivery;
    Console.WriteLine($"{number} の続き");
    Console.WriteLine($"  黒板 {board} / 名札 {tag.Value}");
}
