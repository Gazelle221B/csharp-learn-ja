foreach (int? result in new int?[] { null, 0, 3, null })
{
    string text = result switch
    {
        null => "もう一度読む",
        0 => "別の日を選ぶ",
        _ => $"{result}種類から選ぶ"
    };
    Console.WriteLine(text);
}
