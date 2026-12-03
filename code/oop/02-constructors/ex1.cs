Pet cat = new Pet("タマ", 3);
Pet dog = new Pet("ポチ", 5);
cat.Describe();
dog.Describe();

class Pet
{
    public string Name = "";
    public int Age;

    public Pet(string name, int age)
    {
        Name = name;
        Age = age;
    }

    public void Describe()
    {
        Console.WriteLine($"{Name}は{Age}歳です");
    }
}
