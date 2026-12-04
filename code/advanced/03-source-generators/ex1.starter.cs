using System.Text.RegularExpressions;

// TODO: メソッドで作った札の決まりを使って二つの入力を調べる。
Console.WriteLine("未確認");

partial class Ticket
{
    public static partial Regex Rule();
}

partial class Ticket
{
    // TODO: U- に続いて数字が二つ並ぶ決まりにする。
    public static partial Regex Rule() => new Regex(@"\AU-[0-9]\z");
}
