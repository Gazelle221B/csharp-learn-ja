string? blueText = Console.ReadLine();
string? clearText = Console.ReadLine();
if (!int.TryParse(blueText, out int blue) || (blue < 0 || blue > 1000)
    || !int.TryParse(clearText, out int clear) || (clear < 0 || clear > 1000)
    || blue + clear == 0)
{
    Console.WriteLine("入力エラー");
    return;
}

// TODO: 青インクの割合を百分率で求め、小数第 1 位まで表示する。
decimal percent = 0;
Console.WriteLine(percent);
