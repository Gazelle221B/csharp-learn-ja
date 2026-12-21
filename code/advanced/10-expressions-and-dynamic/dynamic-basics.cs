using Microsoft.CSharp.RuntimeBinder;

// dynamic の変数は、型の確かめを実行するときまで待つ
dynamic box = "かき";
Console.WriteLine($"文字数: {box.Length}");

box = 120;
Console.WriteLine($"足し算: {box + 30}");

try
{
    // int に Length はないが、コンパイルは通る
    Console.WriteLine(box.Length);
}
catch (RuntimeBinderException)
{
    Console.WriteLine("実行したときに失敗");
}
