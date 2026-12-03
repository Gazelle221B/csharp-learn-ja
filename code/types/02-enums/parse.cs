// 文字列から enum へ。入力は信用できないので TryParse を使う。
string[] inputs = ["Green", "green", "Purple", "1", "99"];

foreach (string text in inputs)
{
    if (Enum.TryParse(text, ignoreCase: true, out Color color))
    {
        bool defined = Enum.IsDefined(color);
        Console.WriteLine($"\"{text}\" -> {color} (定義済み: {defined})");
    }
    else
    {
        Console.WriteLine($"\"{text}\" -> 変換できません");
    }
}

// 大文字・小文字を区別する(既定)と "green" は失敗する。
Console.WriteLine(Enum.TryParse<Color>("green", out _));

enum Color
{
    Red,
    Green,
    Blue,
}
