// catch に when を付けると、条件が成り立つときだけその catch が選ばれる。
string[] values = { "12", "-5", "x" };

foreach (string v in values)
{
    try
    {
        int n = int.Parse(v);
        if (n < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(v), "負の数は使えません");
        }
        Console.WriteLine($"{v}: OK");
    }
    catch (FormatException) when (v.Length == 1)
    {
        Console.WriteLine($"{v}: 1 文字の数字以外です");
    }
    catch (FormatException)
    {
        Console.WriteLine($"{v}: 形式が不正です");
    }
    catch (ArgumentOutOfRangeException ex)
    {
        Console.WriteLine($"{v}: 範囲外({ex.ParamName})");
    }
}
