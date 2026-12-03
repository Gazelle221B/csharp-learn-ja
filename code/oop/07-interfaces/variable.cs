// 継承関係のない型でも、同じインターフェースなら 1 つのリストに入る
List<INamed> things = [new Person("花子"), new Robot(7), new Person("太郎")];

foreach (INamed thing in things)
{
    Console.WriteLine(thing.DisplayName);
}

// インターフェース型の引数なら、どの実装でも渡せる
Greet(new Robot(1));
Greet(new Person("次郎"));

void Greet(INamed target) => Console.WriteLine($"こんにちは、{target.DisplayName}");

interface INamed
{
    // インターフェースにはプロパティも書ける
    string DisplayName { get; }
}

class Person(string name) : INamed
{
    public string DisplayName => name;
}

class Robot(int number) : INamed
{
    public string DisplayName => $"ロボット{number}号";
}
