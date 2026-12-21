object a = 5;
dynamic b = 5;

// object の変数は、コンパイルのときに呼ぶ先が決まる
Console.WriteLine($"object: {Label.Kind(a)}");
// dynamic の変数は、実行したときの中身を見て決まる
Console.WriteLine($"dynamic: {Label.Kind(b)}");

b = "柿";
Console.WriteLine($"dynamic: {Label.Kind(b)}");

static class Label
{
    public static string Kind(object value) => "何か";
    public static string Kind(int value) => "数";
    public static string Kind(string value) => "文字列";
}
