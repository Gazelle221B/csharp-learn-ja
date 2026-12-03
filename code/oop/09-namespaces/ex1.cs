using Zoo.Animals;

Cat cat = new("タマ");
Console.WriteLine(cat.Speak());

namespace Zoo.Animals
{
    class Cat(string name)
    {
        public string Speak() => $"{name}: ニャー";
    }
}
