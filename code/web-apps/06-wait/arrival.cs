var first = new TaskCompletionSource<string>();
var second = new TaskCompletionSource<string>();
var pending = new[] { first.Task, second.Task };

second.SetResult("日曜");
var winner = await Task.WhenAny(pending);
Console.WriteLine(await winner);
first.SetResult("土曜");
Console.WriteLine(await first.Task);
