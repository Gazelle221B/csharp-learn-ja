int[] a = { 10, 20, 30, 40, 50 };

// ^n は「末尾から n 番目」。^1 が最後の要素。
Console.WriteLine($"最後: {a[^1]}、最後から 2 番目: {a[^2]}");

// 範囲 start..end は、start を含み end を含まない。結果は新しい配列。
int[] mid = a[1..4];
Console.WriteLine($"a[1..4]: {string.Join(", ", mid)}");
Console.WriteLine($"a[..2]: {string.Join(", ", a[..2])}");
Console.WriteLine($"a[3..]: {string.Join(", ", a[3..])}");
Console.WriteLine($"a[^2..]: {string.Join(", ", a[^2..])}");

// 範囲で取り出した配列は「コピー」。元の配列は変わらない。
mid[0] = 999;
Console.WriteLine($"mid[0] を変えても a[1] は {a[1]}");

// 範囲外の添字は実行時に例外になる。事前に Length で確かめる。
int index = 5;
if (index >= 0 && index < a.Length)
{
    Console.WriteLine(a[index]);
}
else
{
    Console.WriteLine($"添字 {index} は範囲外です(有効: 0〜{a.Length - 1})");
}
