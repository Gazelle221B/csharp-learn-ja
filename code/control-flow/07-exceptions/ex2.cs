int[] data = { 1, 2, 3 };
string[] inputs = { "5", "x" };

Console.WriteLine("開始");

foreach (string text in inputs)
{
    try
    {
        Console.WriteLine($"処理中: {text}");
        int index = int.Parse(text);
        Console.WriteLine(data[index]);
        Console.WriteLine("ここには来ない");
    }
    catch (IndexOutOfRangeException)
    {
        Console.WriteLine("範囲外でした");
    }
    catch (Exception)
    {
        Console.WriteLine("ほかの失敗");
        // 今回の残りをとばして次の入力へ進む。その前に finally は必ず実行される
        continue;
    }
    finally
    {
        Console.WriteLine("後片付け");
    }
}

Console.WriteLine("終了");
