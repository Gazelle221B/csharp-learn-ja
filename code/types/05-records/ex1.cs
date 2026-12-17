var a = new Tag("news", 1);
var b = new Tag("news", 1);
var c = new Tag("news", 2);
var d = new Tag("event", 1);

Console.WriteLine($"a == b: {a == b}");
Console.WriteLine($"a == c: {a == c}");
Console.WriteLine($"a == d: {a == d}");
Console.WriteLine(c);
Console.WriteLine(d);

record Tag(string Name, int Level);
