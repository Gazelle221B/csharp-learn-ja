Box<int> a = new(5);
Box<string> b = new("abc");

Console.WriteLine(a.Show());
Console.WriteLine(b.Show());
Console.WriteLine(a.Value + 1);         // int のまま計算できる
Console.WriteLine(b.Value.Length);      // string のまま長さを読める

class Box<T>(T value)
{
    public T Value { get; } = value;

    public string Show() => $"[{Value}]";
}
