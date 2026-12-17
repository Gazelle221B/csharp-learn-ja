// コンストラクターで、作った時点で必要な値をそろえる
Person ann = new Person("Ann", 20);
Person bob = new Person("Bob", 35);

ann.Introduce();
bob.Introduce();

class Person
{
    public string Name;
    public int Age;
    public string Nickname = "";    // あだ名。なくてもよいので、初めは空

    // 戻り値の型は書かない。名前はクラス名と同じ
    public Person(string name, int age)
    {
        // フィールドとパラメーターが同名なので this. で区別する
        this.Name = name;
        this.Age = age;
    }

    public void Introduce()
    {
        Console.WriteLine($"{Name} ({Age} 歳)");
    }
}
