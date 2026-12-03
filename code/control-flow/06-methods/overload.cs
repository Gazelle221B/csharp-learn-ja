// 同じ名前で、引数の型や個数が違うメソッドを複数定義できる(オーバーロード)。
// ローカル関数は同名で複数定義できないので、ここでは static クラスの中に書く。
// (クラスは oop パスで詳しく学ぶ。今は「メソッドを入れる箱」と考えればよい。)
Console.WriteLine(Describe.Of(42));
Console.WriteLine(Describe.Of("hello"));
Console.WriteLine(Describe.Of(3, 4));
Console.WriteLine(Describe.Of(2.5));

// 型定義はトップレベルステートメントのあとに置く。
static class Describe
{
    public static string Of(int n) => $"整数 {n}";
    public static string Of(string s) => $"文字列 \"{s}\"(長さ {s.Length})";
    public static string Of(int a, int b) => $"整数が 2 つ: {a} と {b}";
    public static string Of(double d) => $"小数 {d}";
}
