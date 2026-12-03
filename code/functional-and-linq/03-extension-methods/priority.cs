// 同じ名前のインスタンスメソッドがあれば、そちらが優先される
var greeter = new Greeter();
Console.WriteLine(greeter.Hello());      // インスタンスメソッドが呼ばれる
Console.WriteLine(greeter.Hello("世界")); // 引数が合うので拡張メソッドが呼ばれる

class Greeter
{
    public string Hello() => "インスタンスメソッドの Hello";
}

static class GreeterExtensions
{
    public static string Hello(this Greeter g) => "拡張メソッドの Hello (呼ばれない)";

    public static string Hello(this Greeter g, string name) => $"拡張メソッドの Hello, {name}";
}
