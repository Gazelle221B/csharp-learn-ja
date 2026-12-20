Console.WriteLine("控室の係員が動かしているか");

bool main = Thread.CurrentThread.IsThreadPoolThread;
Console.WriteLine($"  最初の流れ: {main}");

bool run = await Task.Run(() => Thread.CurrentThread.IsThreadPoolThread);
Console.WriteLine($"  Task.Run の仕事: {run}");

bool own = true;
var thread = new Thread(() => own = Thread.CurrentThread.IsThreadPoolThread);
thread.Start();
thread.Join();
Console.WriteLine($"  new Thread の仕事: {own}");
