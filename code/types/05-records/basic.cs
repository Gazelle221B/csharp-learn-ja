// record は「値の入れ物」を 1 行で定義できる。
var a = new PersonRecord("Aki", 20);
var b = new PersonRecord("Aki", 20);
Console.WriteLine(a);                       // ToString が自動で作られる
Console.WriteLine($"a == b: {a == b}");     // 中身が同じなら等しい
Console.WriteLine($"参照が同じか: {ReferenceEquals(a, b)}");

// 同じ内容の class は、== では別物になる。
var c = new PersonClass("Aki", 20);
var d = new PersonClass("Aki", 20);
Console.WriteLine($"c == d: {c == d}");

// プロパティは自動で作られる(init 専用なので、後から書き換えられない)。
Console.WriteLine($"{a.Name} は {a.Age} 歳");
// a.Age = 21;   // コンパイルエラー: init 専用

record PersonRecord(string Name, int Age);

class PersonClass(string name, int age)
{
    public string Name { get; } = name;
    public int Age { get; } = age;
}
