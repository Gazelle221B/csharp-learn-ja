var a = new Tag("news", 1);
var b = new Tag("news", 1);
var c = new Tag("news", 2);

Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a == c: {a == c}");
Console.WriteLine(c);

record Tag(string Name, int Level);
