List<Dog> dogs = [new Dog("ポチ"), new Dog("ハナ")];

// List<Animal> animals = dogs;   // 猫も足せてしまうのでエラー
IReadOnlyList<Animal> animals = dogs;   // 読むだけなら渡せる
Console.WriteLine($"{animals.Count} 匹、先頭は {animals[0].Name}");

// 出すだけの箱: 犬の箱を、動物の箱として使う
IReadBox<Dog> dogBox = new ReadBox<Dog>(new Dog("クロ"));
IReadBox<Animal> animalBox = dogBox;
Console.WriteLine($"箱から出た動物: {animalBox.Read().Name}");

// 受け取るだけの係: 動物の係に、犬の仕事を任せる
IPrinter<Animal> animalPrinter = new NamePrinter();
IPrinter<Dog> dogPrinter = animalPrinter;
dogPrinter.Print(new Dog("シロ"));

interface IReadBox<out T>
{
    T Read();   // T は出ていくだけ
}

interface IPrinter<in T>
{
    void Print(T item);   // T は入ってくるだけ
}

class ReadBox<T>(T value) : IReadBox<T>
{
    public T Read() => value;
}

class NamePrinter : IPrinter<Animal>
{
    public void Print(Animal item)
    {
        Console.WriteLine($"名札: {item.Name}");
    }
}

class Animal(string name)
{
    public string Name { get; } = name;
}

class Dog(string name) : Animal(name);
