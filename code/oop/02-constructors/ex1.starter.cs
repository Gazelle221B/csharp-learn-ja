Pet cat = new Pet("タマ", 3);
Pet dog = new Pet("ポチ", 5);
cat.Describe();
dog.Describe();

class Pet
{
    public string Name = "";
    public int Age;

    // TODO: name と age を受け取り、Name と Age に代入するコンストラクターを書く。
    //       これを書くと、new Pet("タマ", 3) が使えるようになる
    public Pet(string name, int age)
    {
    }

    public void Describe()
    {
        Console.WriteLine($"{Name}は{Age}歳です");
    }
}
