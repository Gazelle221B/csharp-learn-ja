Console.WriteLine("開始");

try
{
    Console.WriteLine("処理中");
    int[] data = { 1, 2, 3 };
    int index = 5;
    Console.WriteLine(data[index]);
    Console.WriteLine("ここには来ない");
}
catch (Exception)
{
    // TODO: 受け止める例外を IndexOutOfRangeException に絞り、
    //       「範囲外でした」と表示する
}
// TODO: 例外の有無にかかわらず「後片付け」と表示する finally を追加する

Console.WriteLine("終了");
