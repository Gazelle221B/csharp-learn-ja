// 確かめる側(書き換えない)。IGreeter 型の変数から呼ぶ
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
    // TODO 1: 「こんにちは、(名前) さん」の形で返す
    public string Greet(string name) => "";
}

class English : IGreeter
{
    // TODO 2: 「Hello, (名前)!」の形で返す
    public string Greet(string name) => "";
}
