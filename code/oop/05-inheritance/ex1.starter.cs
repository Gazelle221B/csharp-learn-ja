Cat tama = new Cat();
tama.Name = "タマ";
tama.Introduce();
tama.Meow();

class Animal
{
    public string Name = "";

    public void Introduce()
    {
        Console.WriteLine($"わたしは{Name}です");
    }
}

// TODO: Meow メソッドを完成させる。Name は Animal から引き継いだものを使う
class Cat : Animal
{
    public void Meow()
    {
        // TODO: 「(名前): ニャー」と表示する
    }
}
