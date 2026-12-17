object[] values = [10, "abc", 3.5, true, "hello world", -7, "10", ""];

foreach (object v in values)
{
    Console.WriteLine(Describe(v));
}

string Describe(object value) => value switch
{
    // TODO: 整数の腕と、文字列の腕を足す
    _ => "その他",
};
