int weight = 2300; // 荷物の重さ(グラム)

int fee = weight switch
{
    <= 500 => 200,
    <= 1000 => 400,
    <= 3000 => 700,
    _ => 1200,
};

Console.WriteLine($"{weight} g の送料は {fee} 円");
