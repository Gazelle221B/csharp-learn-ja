object?[] items = ["hello", 42, new Dog("ポチ"), new Cat("タマ"), null];

foreach (object? item in items)
{
    // 型パターン: 判定と変数の宣言を同時に行う
    string text = item switch
    {
        string s => $"文字列 {s.Length} 文字",
        int n => $"整数 {n}",
        Dog d => $"犬 {d.Name} が吠える",
        Animal a => $"動物 {a.Name}",
        null => "null です",
        _ => "不明",
    };
    Console.WriteLine(text);
}

// as: 変換できなければ null になる(例外は出ない)
Animal pet = new Cat("ミケ");
Dog? asDog = pet as Dog;
Console.WriteLine(asDog is null);

// is パターンで、判定に成功したときだけ変数を使う
if (pet is Cat cat)
{
    Console.WriteLine($"猫の名前は {cat.Name}");
}

// キャスト: 失敗すると InvalidCastException
try
{
    Dog dog = (Dog)pet;
    Console.WriteLine(dog.Name);
}
catch (InvalidCastException)
{
    Console.WriteLine("Cat を Dog にはキャストできません");
}

class Animal(string name)
{
    public string Name { get; } = name;
}

class Dog(string name) : Animal(name);

class Cat(string name) : Animal(name);
