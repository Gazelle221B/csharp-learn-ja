// 確かめる側(書き換えない)。どちらの返事を先に届けるかは、確かめる側が決める。
// 先に届いた返事はうまくいき、遅いほうの返事は「休み」の失敗で届く
var replyA = new TaskCompletionSource<string>();
var replyB = new TaskCompletionSource<string>();
Task<string> pick = FirstReplyAsync(replyA.Task, replyB.Task);
replyB.SetResult("B 店");
await ShowAsync(pick, replyA, "A 店");

var replyC = new TaskCompletionSource<string>();
var replyD = new TaskCompletionSource<string>();
pick = FirstReplyAsync(replyC.Task, replyD.Task);
replyC.SetResult("C 店");
await ShowAsync(pick, replyD, "D 店");

// F 店の Task は、作った時点でもう終わっている
var replyE = new TaskCompletionSource<string>();
pick = FirstReplyAsync(replyE.Task, Task.FromResult("F 店"));
await ShowAsync(pick, replyE, "E 店");

// 先に届いた返事で決まるのを待ってから、遅いほうを失敗で届ける。
// 1 秒待っても決まらない答案は、遅いほうまで待っているので、そう表示してから先へ進む。
// 決まった結果を表示したあと、遅いほうの失敗も受け取っておく
async Task ShowAsync(Task<string> answer, TaskCompletionSource<string> late, string lateName)
{
    Task done = await Task.WhenAny(answer, Task.Delay(1000));
    if (done != answer)
    {
        Console.WriteLine("遅い店を待ってしまった");
    }
    late.SetException(new InvalidOperationException($"{lateName}は休み"));
    Console.WriteLine(await answer);
    try
    {
        await late.Task;
    }
    catch (InvalidOperationException e)
    {
        Console.WriteLine($"あとで届いた知らせ: {e.Message}");
    }
}

// TODO: a と b のうち、先に終わったほうの結果を返す
async Task<string> FirstReplyAsync(Task<string> a, Task<string> b)
{
    await Task.Delay(1);
    return "まだ決めていない";
}
