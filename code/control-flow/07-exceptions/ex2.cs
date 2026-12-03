Console.WriteLine("開始");

try
{
    Console.WriteLine("処理中");
    int[] data = { 1, 2, 3 };
    int index = 5;
    Console.WriteLine(data[index]);
    Console.WriteLine("ここには来ない");
}
catch (IndexOutOfRangeException)
{
    Console.WriteLine("範囲外でした");
}
finally
{
    Console.WriteLine("後片付け");
}

Console.WriteLine("終了");
