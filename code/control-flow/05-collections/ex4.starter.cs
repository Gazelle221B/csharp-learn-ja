var stock = new Dictionary<string, int>();
stock["みかん"] = 1; // はじめから 1 個ある

// 届いた品物と、その数(同じ番号どうしが組)
string[] names = { "りんご", "みかん", "りんご" };
int[] amounts = { 3, 5, 4 };

for (int i = 0; i < names.Length; i++)
{
    // TODO: names[i] が登録済みなら、今の数に amounts[i] を足す
    //       まだなければ、amounts[i] の数で新しく登録する
}

stock.TryGetValue("りんご", out int apples);
stock.TryGetValue("みかん", out int oranges);
Console.WriteLine($"種類: {stock.Count}");
Console.WriteLine($"りんご: {apples}");
Console.WriteLine($"みかん: {oranges}");
