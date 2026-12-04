// TODO: Box をジェネリッククラス Box<T> にする。そのあと、次の 1 行を消して、その下の 4 行のコメントを外す
Console.WriteLine(new Box(1).Show());
// Box<int> a = new(5);
// Box<string> b = new("abc");
// Console.WriteLine(a.Show());
// Console.WriteLine(b.Show());

class Box(object value)
{
    // TODO: Value の型を T にする
    public object Value { get; } = value;

    // "[値]" の形で返す
    public string Show() => $"[{Value}]";
}
