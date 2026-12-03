// is と switch 式で使える「パターン」。まずは型・定数・関係・論理。
object?[] things = [42, "hello", 3.5, null, -7, 'x'];

foreach (object? thing in things)
{
    Console.WriteLine($"{thing ?? "null"} => {Describe(thing)}");
}

string Describe(object? o) => o switch
{
    null => "null",
    int n when n < 0 => "負の整数",
    int => "整数",           // 型パターン
    string s => $"文字列({s.Length})",
    double => "小数",
    _ => "その他",
};

// 関係パターンと論理パターン
foreach (int score in new[] { 95, 80, 65, 30 })
{
    string grade = score switch
    {
        >= 90 => "優",
        >= 70 and < 90 => "良",
        >= 50 and < 70 => "可",
        _ => "不可",
    };
    Console.WriteLine($"{score}: {grade}");
}

// is not null / is not
object value = "text";
if (value is not int)
{
    Console.WriteLine("value は int ではない");
}
char c = 'b';
Console.WriteLine($"母音: {c is 'a' or 'e' or 'i' or 'o' or 'u'}");
