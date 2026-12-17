object?[] items = [12, 0, -3, "りんご", "", "0", null, 2.5, true];

for (int i = 0; i < items.Length; i++)
{
    Console.WriteLine($"{i + 1}: {Label(items[i])}");
}

string Label(object? item) => item switch
{
    null => "空き",
    0 => "ゼロ",
    int n => $"整数 {n}",
    string s => $"文字 {s.Length} 個",
    _ => "その他",
};
