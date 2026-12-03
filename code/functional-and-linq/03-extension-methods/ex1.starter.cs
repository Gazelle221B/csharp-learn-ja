Console.WriteLine(4.IsEven());
Console.WriteLine(7.IsEven());
Console.WriteLine(0.IsEven());

static class IntExtensions
{
    // TODO: 偶数なら true を返すように書き換える
    public static bool IsEven(this int n) => false;
}
