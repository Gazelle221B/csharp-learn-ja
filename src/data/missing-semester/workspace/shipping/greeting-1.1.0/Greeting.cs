namespace Learner.Greeting;

public static class Greeter
{
    public static string Hello(string name) => "こんにちは、" + name + " さん";

    // 1.1.0 で足したメソッド。前からある Hello はそのままです。
    public static string Bye(string name) => "またね、" + name + " さん";
}
