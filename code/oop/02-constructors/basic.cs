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
        // C# は大文字と小文字を区別するので、フィールドの Name とパラメーターの name は別の名前。
        // this. を省いても区別できるが、ここではフィールドだと分かるように付けた。
        // 大文字と小文字まで同じ名前どうしなら、this. がないとパラメーターを指すので、this. が必要になる
        this.Name = name;
        this.Age = age;
    }

    public void Introduce()
    {
        Console.WriteLine($"{Name} ({Age} 歳)");
    }
}
