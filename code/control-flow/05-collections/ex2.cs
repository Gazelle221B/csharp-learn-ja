var prices = new Dictionary<string, int>
{
    ["コーヒー"] = 350,
    ["紅茶"] = 300,
    ["ケーキ"] = 450,
};

string[] order = { "コーヒー", "ケーキ", "ラーメン", "紅茶" };
int total = 0;

foreach (string item in order)
{
    if (prices.TryGetValue(item, out int price))
    {
        total += price;
    }
    else
    {
        Console.WriteLine($"{item}はメニューにありません");
    }
}

Console.WriteLine($"合計: {total} 円");
