int weight = 500; // 荷物の重さ(グラム)

int fee = weight switch
{
    <= 500 => 200,
    <= 1000 => 400,
    <= 3000 => 700,
    _ => 1200,
};

Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 1000;
fee = weight switch
{
    <= 500 => 200,
    <= 1000 => 400,
    <= 3000 => 700,
    _ => 1200,
};
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 3000;
fee = weight switch
{
    <= 500 => 200,
    <= 1000 => 400,
    <= 3000 => 700,
    _ => 1200,
};
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 3500;
fee = weight switch
{
    <= 500 => 200,
    <= 1000 => 400,
    <= 3000 => 700,
    _ => 1200,
};
Console.WriteLine($"{weight} g の送料は {fee} 円");
