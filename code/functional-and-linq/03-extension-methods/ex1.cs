// 確かめる側(書き換えない)。マイナスの数と、クラス名から呼ぶ書き方でも確かめる
Console.WriteLine(4.IsEven());
Console.WriteLine(7.IsEven());
Console.WriteLine(0.IsEven());
Console.WriteLine((-3).IsEven());
Console.WriteLine((-8).IsEven());
Console.WriteLine(IntExtensions.IsEven(11));

static class IntExtensions
{
    public static bool IsEven(this int n) => n % 2 == 0;
}
