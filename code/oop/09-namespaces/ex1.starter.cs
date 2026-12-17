// TODO 2: 次の行のコメントを外す
// using Zoo.Animals;

Cat tama = new Cat("タマ");
Cat mike = new Cat("ミケ");
Console.WriteLine(tama.Speak());
Console.WriteLine(mike.Speak());
Console.WriteLine(typeof(Cat).FullName);    // 名前空間を含む型の名前

// TODO 1: Cat クラスを、Zoo.Animals という名前空間の { } で囲む
class Cat(string name)
{
    public string Speak() => $"{name}: ニャー";
}
