// 確かめる側(書き換えない)。どちらの返事を先に届けるかは、確かめる側が決める
var replyA = new TaskCompletionSource<string>();
var replyB = new TaskCompletionSource<string>();
Task<string> pick = FirstReplyAsync(replyA.Task, replyB.Task);
replyB.SetResult("B 店");
Console.WriteLine($"B 店が届いた時点で決まったか: {pick.IsCompleted}");
replyA.SetResult("A 店");
Console.WriteLine(await pick);

var replyC = new TaskCompletionSource<string>();
var replyD = new TaskCompletionSource<string>();
pick = FirstReplyAsync(replyC.Task, replyD.Task);
replyC.SetResult("C 店");
Console.WriteLine($"C 店が届いた時点で決まったか: {pick.IsCompleted}");
replyD.SetResult("D 店");
Console.WriteLine(await pick);

// F 店の Task は、作った時点でもう終わっている
var replyE = new TaskCompletionSource<string>();
pick = FirstReplyAsync(replyE.Task, Task.FromResult("F 店"));
Console.WriteLine($"呼んだ時点で決まったか: {pick.IsCompleted}");
replyE.SetResult("E 店");
Console.WriteLine(await pick);

// TODO: a と b のうち、先に終わったほうの結果を返す
async Task<string> FirstReplyAsync(Task<string> a, Task<string> b)
{
    return await a;
}
