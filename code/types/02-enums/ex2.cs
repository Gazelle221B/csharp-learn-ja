Style style = Style.None;

style |= Style.Bold | Style.Underline;
style |= Style.Italic;
style &= ~Style.Italic;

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
