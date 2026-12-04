// 例外の種類ごとに catch を分けられる。上から順に調べ、最初に合ったものだけが実行される。
// 具体的な型を先に、広い型(Exception)を最後に書く。
string[] inputs = { "10", "abc", "0", "99999999999" };

foreach (string text in inputs)
{
    try
    {
        int n = int.Parse(text);
        Console.WriteLine($"100 / {n} = {100 / n}");
    }
    catch (FormatException)
    {
        Console.WriteLine($"{text}: 数値ではありません");
    }
    catch (OverflowException)
    {
        Console.WriteLine($"{text}: int に収まらない大きさです");
    }
    catch (DivideByZeroException)
    {
        Console.WriteLine($"{text}: 0 では割れません");
    }
    catch (Exception ex)
    {
        // 想定外のものを受け止める最後の砦。
        Console.WriteLine($"想定外の例外: {ex.GetType().Name}");
    }
}
