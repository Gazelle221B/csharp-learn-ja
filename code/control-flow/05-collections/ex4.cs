var stock = new Dictionary<string, int>();
stock["みかん"] = 1; // はじめから 1 個ある

// 届いた品物と、その数(同じ番号どうしが組)
string[] names = { "りんご", "みかん", "りんご" };
int[] amounts = { 3, 5, 4 };

for (int i = 0; i < names.Length; i++)
{
    if (stock.TryGetValue(names[i], out int current))
    {
        stock[names[i]] = current + amounts[i];
    }
    else
    {
        stock[names[i]] = amounts[i];
    }
}

stock.TryGetValue("りんご", out int apples);
stock.TryGetValue("みかん", out int oranges);
Console.WriteLine($"種類: {stock.Count}");
Console.WriteLine($"りんご: {apples}");
Console.WriteLine($"みかん: {oranges}");
