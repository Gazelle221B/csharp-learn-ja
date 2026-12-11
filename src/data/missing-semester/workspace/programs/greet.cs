// 環境変数 GREETING を読んで、あいさつを出します。
// 環境変数が無いときは null が返るので、先に確かめます。
string? greeting = Environment.GetEnvironmentVariable("GREETING");
if (greeting == null)
{
    Console.WriteLine("GREETING はありません");
}
else
{
    Console.WriteLine(greeting + "、C# です");
}
