// 何も定義しない class の ==・Equals は「同じオブジェクトか」を調べる。
var a = new Coin(100);
var b = new Coin(100);
var c = a;
Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a.Equals(b): {a.Equals(b)}");
Console.WriteLine($"a == c: {a == c}");

// string は特別で、== が「文字の並び」を比べる。
string s1 = "ab" + "c";
string s2 = new string(['a', 'b', 'c']);
Console.WriteLine($"s1 == s2: {s1 == s2}");
Console.WriteLine($"ReferenceEquals: {ReferenceEquals(s1, s2)}");

// struct は Equals の既定が「全フィールドが等しいか」。
var p = new Pair(1, 2);
var q = new Pair(1, 2);
Console.WriteLine($"p.Equals(q): {p.Equals(q)}");
// Console.WriteLine(p == q);   // struct には == が最初から無く、コンパイルエラー

class Coin(int value)
{
    public int Value { get; } = value;
}

struct Pair(int x, int y)
{
    public int X { get; } = x;
    public int Y { get; } = y;
}
