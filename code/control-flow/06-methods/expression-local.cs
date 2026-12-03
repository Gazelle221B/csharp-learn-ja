// 式形式のメンバー: 本体が 1 つの式なら、{ return ...; } を => で置き換えられる。
int Square(int n) => n * n;
bool IsAdult(int age) => age >= 18;
string Greeting(string name) => $"やあ、{name}!";

Console.WriteLine(Square(9));
Console.WriteLine(IsAdult(17));
Console.WriteLine(Greeting("花子"));

// ローカル関数: メソッドの中で定義して、そのメソッドの中だけで使う補助の関数。
// 上の Square なども、トップレベルステートメント内のローカル関数。
// 次は、別のメソッドの中に定義するローカル関数の例。
Console.WriteLine(Stats.Describe(new[] { 4, 8, 15, 16 }));

static class Stats
{
    public static string Describe(int[] values)
    {
        // 補助の処理を、この関数の中に閉じ込める。
        double Average() => (double)Total() / values.Length;
        int Total()
        {
            int sum = 0;
            foreach (int v in values)
            {
                sum += v;
            }
            return sum;
        }

        return $"合計 {Total()}、平均 {Average()}";
    }
}
