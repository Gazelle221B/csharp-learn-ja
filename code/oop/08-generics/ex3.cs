Console.WriteLine(Smaller(7, 3));
Console.WriteLine(Smaller(9, 10));
Console.WriteLine(Smaller("pear", "apple"));
Console.WriteLine(Smaller("fig", "kiwi"));
Console.WriteLine(Smaller(2.5, 4.5));

T Smaller<T>(T a, T b) where T : IComparable<T>
{
    return a.CompareTo(b) <= 0 ? a : b;
}
