int red = 30;
int blue = 9;

string redMark = red switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};

string blueMark = blue switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};

Console.WriteLine($"赤い札 {red}: {redMark}");
Console.WriteLine($"青い札 {blue}: {blueMark}");
