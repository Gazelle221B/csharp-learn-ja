using System.Threading.Channels;

var belt = Channel.CreateBounded<string>(2);

// TryWrite は待たない。載せられたかを返す
Console.WriteLine($"食パン: {belt.Writer.TryWrite("食パン")}");
Console.WriteLine($"メロンパン: {belt.Writer.TryWrite("メロンパン")}");
Console.WriteLine($"あんパン: {belt.Writer.TryWrite("あんパン")}");

// WriteAsync は、空くまで待つ
Task waiting = belt.Writer.WriteAsync("クロワッサン").AsTask();
Console.WriteLine($"載せ終えたか: {waiting.IsCompleted}");

Console.WriteLine($"取る: {await belt.Reader.ReadAsync()}");
await waiting;
Console.WriteLine("クロワッサンを載せた");
