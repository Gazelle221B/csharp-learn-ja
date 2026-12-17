Console.WriteLine(Order("麦茶"));

Console.WriteLine(Order("紅茶", 3));
Console.WriteLine(Order("緑茶", ice: false));

string Order(string name, int cups = 1, bool ice = true)
{
    return $"{name} {cups} 杯 {(ice ? "氷あり" : "氷なし")}";
}
