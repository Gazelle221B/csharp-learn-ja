int[] ages = { 30, -4, 0, 150, 200, 18 };

foreach (int age in ages)
{
    try
    {
        Check(age);
        Console.WriteLine($"{age}: OK");
    }
    catch (ArgumentOutOfRangeException ex)
    {
        Console.WriteLine($"{age}: {ex.ParamName} が範囲外です");
    }
}

// TODO: age が 0〜150 の範囲外のとき、ArgumentOutOfRangeException を投げる
//   new ArgumentOutOfRangeException("age") と書くと、ParamName が "age" になる
void Check(int age)
{
}
