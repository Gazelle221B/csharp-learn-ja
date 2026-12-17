Style style = Style.None;

style = Add(style, Style.Bold | Style.Underline);
Console.WriteLine($"太字と下線を追加: {style}");
style = Add(style, Style.Italic);
Console.WriteLine($"斜体を追加: {style}");
style = Add(style, Style.Italic);
Console.WriteLine($"もう一度追加: {style}");

style = Remove(style, Style.Italic);
Console.WriteLine($"斜体を外す: {style}");
style = Remove(style, Style.Italic);
Console.WriteLine($"もう一度外す: {style}");
style = Remove(style, Style.Bold | Style.Italic);
Console.WriteLine($"太字と斜体を外す: {style}");

Console.WriteLine($"何もない所に斜体を追加: {Add(Style.None, Style.Italic)}");
Console.WriteLine($"太字だけの所に斜体を追加: {Add(Style.Bold, Style.Italic)}");
Console.WriteLine($"斜体だけの所に太字を追加: {Add(Style.Italic, Style.Bold)}");
Console.WriteLine($"太字だけの所に下線を追加: {Add(Style.Bold, Style.Underline)}");
Console.WriteLine($"下線だけの所に太字を追加: {Add(Style.Underline, Style.Bold)}");
Console.WriteLine($"斜体と下線に、下線を追加: {Add(Style.Italic | Style.Underline, Style.Underline)}");
Console.WriteLine($"斜体と太字から太字を外す: {Remove(Style.Italic | Style.Bold, Style.Bold)}");
Console.WriteLine($"太字と下線から太字を外す: {Remove(Style.Bold | Style.Underline, Style.Bold)}");
Console.WriteLine($"太字と下線から下線を外す: {Remove(Style.Bold | Style.Underline, Style.Underline)}");
Console.WriteLine($"太字と斜体から斜体を外す: {Remove(Style.Bold | Style.Italic, Style.Italic)}");
Console.WriteLine($"斜体と下線から太字を外す: {Remove(Style.Italic | Style.Underline, Style.Bold)}");
Console.WriteLine($"斜体だけの所から下線を外す: {Remove(Style.Italic, Style.Underline)}");
Console.WriteLine($"何もない所から斜体を外す: {Remove(Style.None, Style.Italic)}");
Console.WriteLine($"何もない所から下線を外す: {Remove(Style.None, Style.Underline)}");

Console.WriteLine($"太字と斜体に、太字と下線を追加: {Add(Style.Bold | Style.Italic, Style.Bold | Style.Underline)}");
Console.WriteLine($"太字と斜体から、太字と下線を外す: {Remove(Style.Bold | Style.Italic, Style.Bold | Style.Underline)}");
Console.WriteLine($"3 つ全部から、太字と下線を外す: {Remove(Style.Bold | Style.Italic | Style.Underline, Style.Bold | Style.Underline)}");
Console.WriteLine($"斜体と下線から、斜体と下線を外す: {Remove(Style.Italic | Style.Underline, Style.Italic | Style.Underline)}");
Console.WriteLine($"何もない所に、3 つ全部を追加: {Add(Style.None, Style.Bold | Style.Italic | Style.Underline)}");
Console.WriteLine($"斜体だけの所から、3 つ全部を外す: {Remove(Style.Italic, Style.Bold | Style.Italic | Style.Underline)}");
Console.WriteLine($"太字と斜体から、3 つ全部を外す: {Remove(Style.Bold | Style.Italic, Style.Bold | Style.Italic | Style.Underline)}");

// TODO 1: current に item を追加した値を返す
Style Add(Style current, Style item)
{
    return current;
}

// TODO 2: current から item を取り除いた値を返す
Style Remove(Style current, Style item)
{
    return current;
}

[Flags]
enum Style
{
    None = 0,
    Bold = 1,
    Italic = 2,
    Underline = 4,
}
