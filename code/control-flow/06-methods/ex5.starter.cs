Console.WriteLine(Order("麦茶"));

// TODO: 下の 2 つの呼び出しに、足りない引数だけを書き足す
//   紅茶は 3 杯で氷あり / 緑茶は 1 杯で氷なし
Console.WriteLine(Order("紅茶"));
Console.WriteLine(Order("緑茶"));

string Order(string name, int cups = 1, bool ice = true)
{
    return $"{name} {cups} 杯 {(ice ? "氷あり" : "氷なし")}";
}
