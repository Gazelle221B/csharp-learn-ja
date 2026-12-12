namespace Learner.Greeting;

public static class Greeter
{
    // 2.0.0 で、呼び方(敬称)も渡す形に変えました。前の Hello(name) は使えません。
    public static string Hello(string name, string title) => "こんにちは、" + name + " " + title;

    public static string Bye(string name) => "またね、" + name + " さん";
}
