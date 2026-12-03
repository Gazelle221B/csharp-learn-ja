// 曜日の番号(1=月 ... 7=日)から、平日か休日かを判定する。
int day = 6;

switch (day)
{
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
        // 複数の case ラベルを重ねると、どれに一致しても同じ処理になる。
        Console.WriteLine("平日です。");
        break;
    case 6:
    case 7:
        Console.WriteLine("休日です。");
        break;
    default:
        Console.WriteLine("1〜7 の範囲外です。");
        break;
}

// 文字列でも使える。大文字小文字は区別される。
string command = "stop";
switch (command)
{
    case "start":
        Console.WriteLine("開始します。");
        break;
    case "stop":
        Console.WriteLine("停止します。");
        break;
    default:
        Console.WriteLine($"未知のコマンド: {command}");
        break;
}
