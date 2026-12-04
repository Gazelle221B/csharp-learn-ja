// すべての型は、最終的に object を継承している
Dog d = new Dog();
Console.WriteLine(d.ToString());             // object のメソッド
Console.WriteLine(d.GetType().Name);         // 実際の型名
Animal animal = d;                          // 基底クラスの変数でも同じ犬を使える
Console.WriteLine(animal.GetType().Name);

object o = d;                                // object の変数には何でも入る
Console.WriteLine(o.GetType().Name);

class Animal
{
}

// sealed を付けると、これ以上は継承できない
sealed class Dog : Animal
{
}

// class Puppy : Dog { }   // コンパイルエラー: sealed なクラスは継承できない
