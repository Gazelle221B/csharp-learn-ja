// 基底クラス型の配列に、派生クラスのインスタンスをまとめて入れる
Animal[] animals = [new Animal(), new Dog(), new Cat()];

foreach (Animal a in animals)
{
    // 変数の型はすべて Animal。呼ばれるのは実体の型のメソッド
    Console.WriteLine($"{a.Name}: {a.Speak()}");
}

class Animal
{
    public virtual string Name => "動物";
    public virtual string Speak() => "...";
}

class Dog : Animal
{
    public override string Name => "犬";
    public override string Speak() => "ワン";
}

class Cat : Animal
{
    public override string Name => "猫";
    public override string Speak() => "ニャー";
}
