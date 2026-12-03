// Task は「値なし」、Task<T> は「いつか T が届く」約束
Task done = DoWorkAsync();
await done;

Task<int> lengthTask = CountCharsAsync("こんにちは");
int length = await lengthTask;
Console.WriteLine($"文字数: {length}");

// すでに答えが分かっているときは Task.FromResult
Task<int> ready = Task.FromResult(7);
Console.WriteLine($"完了済み? {ready.IsCompleted}, 値: {await ready}");

async Task DoWorkAsync()
{
    await Task.Delay(10);
    Console.WriteLine("作業が終わった");
}

async Task<int> CountCharsAsync(string text)
{
    await Task.Delay(10);
    return text.Length; // 戻り値は int のまま書く。Task<int> に包まれる
}
