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
    // TODO 1: この位置に、IndexOutOfRangeException だけを受け止めて
    //         「範囲外でした」と表示する catch を足す
    catch (Exception)
    {
        Console.WriteLine("ほかの失敗");
        // 今回の残りをとばして次の入力へ進む。その前に finally は必ず実行される
        continue;
    }
    // TODO 2: この位置に、例外の有無にかかわらず
    //         「後片付け」と表示する finally を足す
}

Console.WriteLine("終了");
