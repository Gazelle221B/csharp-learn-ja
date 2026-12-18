Console.WriteLine(new Box(1).Show());

// TODO 2: Box を Box<T> にしたら、上の 1 行を消し、
//         下の 6 行のコメントを外す
// Box<int> a = new(5);
// Box<string> b = new("abc");
// Console.WriteLine(a.Show());
// Console.WriteLine(b.Show());
// Console.WriteLine(a.Value + 1);         // int のまま計算できる
// Console.WriteLine(b.Value.Length);      // string のまま長さを読める

// TODO 1: 入れる型を後から決められる Box<T> にする
class Box(object value)
{
    public object Value { get; } = value;

    public string Show() => $"[{Value}]";
}
