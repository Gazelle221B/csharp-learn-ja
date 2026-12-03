// await が入れ子になると、「戻る」と「再開する」が順に連鎖する
Console.WriteLine("Main: A を呼ぶ");
Task ta = AAsync();
Console.WriteLine("Main: A から戻った(A はまだ終わっていない)");
await ta;
Console.WriteLine("Main: 終了");

async Task AAsync()
{
    Console.WriteLine("A: B を呼ぶ");
    await BAsync();
    Console.WriteLine("A: B が終わったので再開");
}

async Task BAsync()
{
    Console.WriteLine("B: 開始");
    await Task.Delay(20);
    Console.WriteLine("B: 再開して終了");
}
