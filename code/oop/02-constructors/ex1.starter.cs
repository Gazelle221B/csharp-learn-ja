Pet cat = new Pet("タマ", 3);
Pet dog = new Pet("ポチ", 5);
Pet chick = new Pet("ピヨ", 0);
cat.Describe();
dog.Describe();
chick.Describe();

class Pet
{
    public string Name = "";
    public int Age;

    public Pet(string name, int age)
    {
        // TODO: 受け取った name と age を、Name と Age に保存する
    }

    public void Describe()
    {
        Console.WriteLine($"{Name}は{Age}歳です");
    }
}
