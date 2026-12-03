// await の前後でどこまで進むかを、番号付きの出力で確かめる
Console.WriteLine("1. Main: CountAsync を呼ぶ");
Task<int> task = CountAsync();
Console.WriteLine("3. Main: CountAsync が最初の await で戻ってきた");
int result = await task;
Console.WriteLine($"5. Main: await が終わった。結果 = {result}");

async Task<int> CountAsync()
{
    Console.WriteLine("2. CountAsync: 開始(まだ呼び出し側と同じ流れ)");
    await Task.Delay(50);
    Console.WriteLine("4. CountAsync: 待ちが終わって再開");
    return 42;
}
