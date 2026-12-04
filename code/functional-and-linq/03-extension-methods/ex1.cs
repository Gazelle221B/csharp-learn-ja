Console.WriteLine(4.IsEven());
Console.WriteLine(7.IsEven());
Console.WriteLine(0.IsEven());

static class IntExtensions
{
    public static bool IsEven(this int n) => n % 2 == 0;
}
