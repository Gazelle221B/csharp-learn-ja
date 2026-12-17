IGreeter[] greeters = [new Japanese(), new English()];

foreach (IGreeter g in greeters)
{
    Console.WriteLine(g.Greet("Ken"));
    Console.WriteLine(g.Greet("Mio"));
}

interface IGreeter
{
    string Greet(string name);
}

class Japanese : IGreeter
{
    public string Greet(string name) => $"こんにちは、{name} さん";
}

class English : IGreeter
{
    public string Greet(string name) => $"Hello, {name}!";
}
