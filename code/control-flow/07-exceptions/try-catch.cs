// 例外が起きうる処理を try に書き、起きたときの対処を catch に書く。
string input = "abc";

try
{
    int number = int.Parse(input);     // 数値に読めない文字列だと FormatException
    Console.WriteLine($"読み取った値: {number}");
}
catch (FormatException)
{
    Console.WriteLine($"「{input}」は整数として読めません。");
}

Console.WriteLine("処理を続けます。");

// 例外が起きなければ、catch は実行されない。
try
{
    int number = int.Parse("123");
    Console.WriteLine($"読み取った値: {number}");
}
catch (FormatException)
{
    Console.WriteLine("ここには来ません。");
}

// 例外オブジェクトから、種類やメッセージを取り出せる。
try
{
    int zero = 0;
    Console.WriteLine(100 / zero);
}
catch (DivideByZeroException ex)
{
    Console.WriteLine($"例外の型: {ex.GetType().Name}");
}
