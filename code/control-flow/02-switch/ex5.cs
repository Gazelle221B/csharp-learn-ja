int number = 30;

string mark = number switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};

Console.WriteLine($"札 {number}: {mark}");

number = 9;
mark = number switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};
Console.WriteLine($"札 {number}: {mark}");

number = 10;
mark = number switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};
Console.WriteLine($"札 {number}: {mark}");

number = 7;
mark = number switch
{
    int n when n % 3 == 0 && n % 5 == 0 => "大当たり",
    int n when n % 3 == 0 => "当たり",
    _ => "はずれ",
};
Console.WriteLine($"札 {number}: {mark}");
