Console.WriteLine(Request(2, 1));
Console.WriteLine(Request(1, 2));

static string Request(int sheets, int bags) =>
    $"シート{sheets}枚 袋{bags}個";
