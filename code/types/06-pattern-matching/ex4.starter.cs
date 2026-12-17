object?[] items = [12, 0, -3, "りんご", "", "0", null, 2.5, true];

for (int i = 0; i < items.Length; i++)
{
    Console.WriteLine($"{i + 1}: {Label(items[i])}");
}

// TODO: null は "空き"、整数の 0 は "ゼロ"、ほかの整数は "整数 <値>"、
//       文字列は "文字 <文字数> 個"、それ以外は "その他" を返す行を足す
string Label(object? item) => item switch
{
    _ => "その他",
};
