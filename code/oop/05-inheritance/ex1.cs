Cat tama = new Cat();
tama.Name = "タマ";
tama.Introduce();
tama.Meow();

Cat mike = new Cat();
mike.Name = "ミケ";
mike.Introduce();
mike.Meow();

class Animal
{
    public string Name = "";

    public void Introduce()
    {
        Console.WriteLine($"わたしは{Name}です");
    }
}

class Cat : Animal
{
    public void Meow()
    {
        Console.WriteLine($"{Name}: ニャー");
    }
}
