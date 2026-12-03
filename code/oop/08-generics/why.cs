// object で作った箱: 何でも入るが、取り出すときにキャストが必要
ObjectBox objectBox = new(42);
int n = (int)objectBox.Value;
Console.WriteLine(n);

try
{
    // 間違った型へのキャストは、コンパイルでは見つからず実行時に失敗する
    string s = (string)objectBox.Value;
    Console.WriteLine(s);
}
catch (InvalidCastException)
{
    Console.WriteLine("実行時に InvalidCastException");
}

// ジェネリックの箱: 型をあらかじめ決めておくので、キャストが要らない
Box<int> intBox = new(42);
int m = intBox.Value;
Console.WriteLine(m);

// string s2 = intBox.Value;  // コンパイルエラー。間違いを実行前に見つけられる

class ObjectBox(object value)
{
    public object Value { get; } = value;
}

class Box<T>(T value)
{
    public T Value { get; } = value;
}
