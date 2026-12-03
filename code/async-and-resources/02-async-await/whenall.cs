// WhenAll: すべてが終わるまで待つ。結果は渡した順に並ぶ
int[] inputs = [3, 1, 2];
Task<int>[] tasks = inputs.Select(SquareAsync).ToArray();
int[] results = await Task.WhenAll(tasks);
Console.WriteLine(string.Join(",", results));

// 複数が失敗しても、await が投げるのは 1 つだけ。全部は Exception に残る
Task all = Task.WhenAll(FailAsync("A", 10), FailAsync("B", 5));
try
{
    await all;
}
catch (InvalidOperationException)
{
    Console.WriteLine("await が投げたのは 1 つ");
}

// 例外の並びは終わった順で決まらないので、並べ替えて表示する
var messages = all.Exception!.InnerExceptions.Select(e => e.Message).Order();
Console.WriteLine($"全部の失敗: {string.Join(" / ", messages)}");

async Task<int> SquareAsync(int n)
{
    await Task.Delay(n * 10); // 長く待つものが先頭にあっても結果の順序は変わらない
    return n * n;
}

async Task FailAsync(string name, int delay)
{
    await Task.Delay(delay);
    throw new InvalidOperationException($"{name} が失敗");
}
