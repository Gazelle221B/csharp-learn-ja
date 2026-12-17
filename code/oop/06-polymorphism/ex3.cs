object[] values = [10, "abc", 3.5, true, "hello world", -7, "10", ""];

foreach (object v in values)
{
    Console.WriteLine(Describe(v));
}

string Describe(object value) => value switch
{
    int n => $"整数: {n}",
    string s => $"文字列(長さ {s.Length})",
    _ => "その他",
};
