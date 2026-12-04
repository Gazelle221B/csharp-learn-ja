// using Zoo.Animals;

Cat cat = new("タマ");
Console.WriteLine(cat.Speak());

// TODO: Cat クラスを、Zoo.Animals という名前空間(ブロック形式)の中に入れ、
//       先頭の using のコメントを外す
class Cat(string name)
{
    public string Speak() => $"{name}: ニャー";
}
