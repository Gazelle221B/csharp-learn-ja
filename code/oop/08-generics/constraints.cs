Console.WriteLine(Larger(3, 8));
Console.WriteLine(Larger("apple", "banana"));

Console.WriteLine(CreateTwo<List<int>>().Count);

// where T : IComparable<T> で、「比べられる型だけ」に限定する
T Larger<T>(T a, T b) where T : IComparable<T>
{
    // 制約があるので、CompareTo を呼べる
    return a.CompareTo(b) >= 0 ? a : b;
}

// where T : new() で、引数なしコンストラクターを持つ型に限定する
List<T> CreateTwo<T>() where T : new()
{
    return [new T(), new T()];
}
