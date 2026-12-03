// enum と switch 式は相性がよい。名前で分岐できるので読みやすい。
foreach (Size size in Enum.GetValues<Size>())
{
    Console.WriteLine($"{size}: {Price(size)} 円, 直径 {Diameter(size)} cm");
}

int Price(Size s) => s switch
{
    Size.Small => 300,
    Size.Medium => 400,
    Size.Large => 500,
    _ => throw new ArgumentOutOfRangeException(nameof(s)),
};

int Diameter(Size s)
{
    switch (s)
    {
        case Size.Small:
            return 18;
        case Size.Medium:
            return 24;
        case Size.Large:
            return 30;
        default:
            return 0;
    }
}

// 値を明示すると、ほかの仕組み(保存形式など)と対応を取りやすい。
enum Size : byte
{
    Small = 1,
    Medium = 2,
    Large = 3,
}
