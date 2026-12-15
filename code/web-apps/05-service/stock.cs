int stock = 3;
var saved = new List<int>();
foreach (string input in new[] { "?", "0", "2", "2" })
{
    string result = Accept(input);
    Console.WriteLine($"{result} 残り{stock}個 保存{saved.Count}件");
}

string Accept(string input)
{
    if (!int.TryParse(input, out int n)) return "整数で入力";
    if (n < 1 || n > 3) return "1〜3個で入力";
    if (n > stock) return "在庫不足";
    saved.Add(n);
    stock -= n;
    return "受付";
}
