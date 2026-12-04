// リストパターン: 配列やリストの「形」で判定する。
foreach (int[] numbers in new[]
{
    new int[] { },
    [7],
    [1, 2],
    [1, 2, 3, 4, 5],
    [9, 8, 9],
})
{
    Console.WriteLine($"[{string.Join(", ", numbers)}] => {Describe(numbers)}");
}

string Describe(int[] a) => a switch
{
    [] => "空",
    [var only] => $"1 個だけ({only})",
    [1, 2] => "ちょうど 1, 2",
    [var first, .., var last] when first == last => $"両端が同じ({first})",
    [var first, .. var rest] => $"先頭 {first}、残り {rest.Length} 個",
};

// 文字列にも使える(文字のリストとして)
string word = "ab";
Console.WriteLine(word is ['a', _]);
