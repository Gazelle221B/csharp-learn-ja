using System.Threading.Channels;

var belt = Channel.CreateBounded<string>(2);

// 容量 2 のベルト。TryWrite は待たずに、載せられたかを返す
Console.WriteLine($"食パン: {belt.Writer.TryWrite("食パン")}");
Console.WriteLine($"メロンパン: {belt.Writer.TryWrite("メロンパン")}");
Console.WriteLine($"あんパン: {belt.Writer.TryWrite("あんパン")}");

// 既定の設定なので、満杯なら WriteAsync は空くまで待つ。
// 返ってくる ValueTask は変数に入れておき、後で 1 回だけ await する
ValueTask waiting = belt.Writer.WriteAsync("クロワッサン");
Console.WriteLine($"載せ終えたか: {waiting.IsCompleted}");

Console.WriteLine($"取る: {await belt.Reader.ReadAsync()}");
await waiting;
Console.WriteLine("クロワッサンを載せた");
