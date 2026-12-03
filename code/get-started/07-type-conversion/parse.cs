// 文字列を数値に変える
int a = int.Parse("123");
Console.WriteLine(a + 1);

// 変換できない文字列を Parse に渡すと、例外になる
try
{
    int b = int.Parse("abc");
    Console.WriteLine(b);
}
catch (FormatException)
{
    Console.WriteLine("数値に変換できません");
}

// TryParse: 成功したかを bool で返し、結果は out 引数に入る
if (int.TryParse("456", out int ok))
{
    Console.WriteLine($"成功: {ok}");
}

if (!int.TryParse("12x", out int ng))
{
    Console.WriteLine($"失敗(結果は {ng})");
}

// out var と書くと型は推論される
bool success = double.TryParse("2.5", out var value);
Console.WriteLine($"{success} {value}");

// 数値から文字列へ
string text = 42.ToString();
Console.WriteLine(text + "!");
