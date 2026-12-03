var a = new Tag("news", 1);
var b = new Tag("news", 1);
var c = new Tag("news", 2);

Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a == c: {a == c}");
Console.WriteLine(c);

// TODO: この class を、Name(string)と Level(int)を持つ record に書き換える
class Tag(string name, int level)
{
    public string Name { get; } = name;
    public int Level { get; } = level;
}
