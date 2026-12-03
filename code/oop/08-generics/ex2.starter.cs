// TODO: FirstOr をジェネリックメソッド FirstOr<T> にしたら、下の 2 行のコメントを外す
Console.WriteLine(FirstOr([1, 2, 3], -1));
Console.WriteLine(FirstOr(new List<int>(), -1));
// Console.WriteLine(FirstOr(["x", "y"], "なし"));
// Console.WriteLine(FirstOr(new List<string>(), "なし"));

// list の先頭を返す。list が空なら fallback を返す
int FirstOr(List<int> list, int fallback)
{
    // TODO: 空のときだけ fallback を返すようにする
    return fallback;
}
