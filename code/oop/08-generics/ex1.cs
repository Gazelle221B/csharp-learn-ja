Box<int> a = new(5);
Box<string> b = new("abc");

Console.WriteLine(a.Show());
Console.WriteLine(b.Show());

class Box<T>(T value)
{
    public T Value { get; } = value;

    public string Show() => $"[{Value}]";
}
