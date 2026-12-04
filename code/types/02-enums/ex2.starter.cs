Style style = Style.None;

// TODO: Bold と Underline を追加する
// TODO: Italic を追加してから、すぐ取り除く(最終的には Italic を含まない)

Console.WriteLine(style);
Console.WriteLine($"Bold を含む: {style.HasFlag(Style.Bold)}");
Console.WriteLine($"Italic を含む: {style.HasFlag(Style.Italic)}");

[Flags]
enum Style
{
    None = 0,
    Bold = 1,
    Italic = 2,
    Underline = 4,
}
