// 共通部分を Animal に書き、Dog と Cat はそれを引き継ぐ
Dog dog = new Dog();
dog.Name = "ポチ";
dog.Eat();          // Animal から引き継いだメソッド
dog.Bark();         // Dog 独自のメソッド

Cat cat = new Cat();
cat.Name = "タマ";
cat.Eat();
cat.Meow();

// 派生クラスのインスタンスは、基底クラスの変数に入れられる
Animal pet = dog;
Console.WriteLine($"{pet.Name} は Animal として扱える");
// pet.Bark();      // コンパイルエラー: Animal 型には Bark がない

class Animal
{
    public string Name = "";

    public void Eat()
    {
        Console.WriteLine($"{Name} は食べています");
    }
}

class Dog : Animal
{
    public void Bark()
    {
        Console.WriteLine($"{Name}: ワン");
    }
}

class Cat : Animal
{
    public void Meow()
    {
        Console.WriteLine($"{Name}: ニャー");
    }
}
