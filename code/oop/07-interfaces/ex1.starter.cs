IGreeter[] greeters = [new Japanese(), new English()];

foreach (IGreeter g in greeters)
{
    Console.WriteLine(g.Greet("Ken"));
}

interface IGreeter
{
    string Greet(string name);
}

class Japanese : IGreeter
{
    // TODO: "こんにちは、Ken さん" の形(名前は name)を返す
    public string Greet(string name) => "";
}

class English : IGreeter
{
    // TODO: "Hello, Ken!" の形(名前は name)を返す
    public string Greet(string name) => "";
}
