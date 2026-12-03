// すべての型は、最終的に object を継承している
Dog d = new Dog();
Console.WriteLine(d.ToString());             // object のメソッド
Console.WriteLine(d.GetType().Name);         // 実際の型名
Console.WriteLine(d is Animal);

object o = d;                                // object の変数には何でも入る
Console.WriteLine(o.GetType().Name);

Console.WriteLine(typeof(Dog).BaseType!.Name);
Console.WriteLine(typeof(Animal).BaseType!.Name);

class Animal
{
}

// sealed を付けると、これ以上は継承できない
sealed class Dog : Animal
{
}

// class Puppy : Dog { }   // コンパイルエラー: sealed なクラスは継承できない
