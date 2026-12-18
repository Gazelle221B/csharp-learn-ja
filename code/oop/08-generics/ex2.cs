Console.WriteLine(FirstOr([7, 2, 3], -1));
Console.WriteLine(FirstOr([0], -1));            // 先頭が 0 でも、空ではない
Console.WriteLine(FirstOr(new List<int>(), -1));
Console.WriteLine(FirstOr(["x", "y"], "なし"));
Console.WriteLine(FirstOr(new List<string>(), "なし"));

// list の先頭を返す。list が空なら fallback を返す
T FirstOr<T>(List<T> list, T fallback)
{
    return list.Count > 0 ? list[0] : fallback;
}
