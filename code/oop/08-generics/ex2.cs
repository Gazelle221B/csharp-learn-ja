Console.WriteLine(FirstOr([1, 2, 3], -1));
Console.WriteLine(FirstOr(new List<int>(), -1));
Console.WriteLine(FirstOr(["x", "y"], "なし"));
Console.WriteLine(FirstOr(new List<string>(), "なし"));

T FirstOr<T>(List<T> list, T fallback)
{
    return list.Count > 0 ? list[0] : fallback;
}
