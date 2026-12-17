Console.WriteLine(Average(80, 90));
Console.WriteLine(Average(80, 85));
Console.WriteLine(Average(70, 85, 100));
Console.WriteLine(Average());

// TODO: 引数の平均を double で返す Average を定義する(params を使う)
//   引数が 1 つもないときは 0 を返す(0 で割らないように注意)
double Average(params int[] values)
{
    return 0;
}
