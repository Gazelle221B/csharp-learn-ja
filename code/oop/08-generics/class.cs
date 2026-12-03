Box<int> number = new(10);
Box<string> text = new("こんにちは");
Console.WriteLine(number.Describe());
Console.WriteLine(text.Describe());

// 型引数を 2 つ取るジェネリッククラス
Pair<string, int> age = new("花子", 20);
Console.WriteLine($"{age.First} は {age.Second} 歳");

// 型引数に、別のジェネリック型も指定できる
Box<List<int>> listBox = new([1, 2, 3]);
Console.WriteLine(listBox.Value.Count);

class Box<T>(T value)
{
    public T Value { get; } = value;

    // typeof(T) で、T に指定された型を調べられる
    public string Describe() => $"{typeof(T).Name}: {Value}";
}

class Pair<TFirst, TSecond>(TFirst first, TSecond second)
{
    public TFirst First { get; } = first;
    public TSecond Second { get; } = second;
}
