int[] prices = { 120, 200, 350 };
string[] inputs = { "1", "x", "3", "9999999999" };

foreach (string text in inputs)
{
    try
    {
        int index = int.Parse(text);
        Console.WriteLine($"{text}: {prices[index]} 円");
    }
    catch (FormatException)
    {
        Console.WriteLine($"{text}: 数字ではない");
    }
    catch (IndexOutOfRangeException)
    {
        Console.WriteLine($"{text}: 番号がない");
    }
    catch (Exception)
    {
        Console.WriteLine($"{text}: 失敗");
    }
}
