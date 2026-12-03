object[] values = [10, "abc", 3.5, true, "hello world"];

foreach (object v in values)
{
    Console.WriteLine(Describe(v));
}

string Describe(object value)
{
    // TODO: switch 式の型パターンで書き換える
    //   int n    -> "整数: n"
    //   string s -> "文字列(長さ s.Length)"
    //   それ以外 -> "その他"
    return "その他";
}
