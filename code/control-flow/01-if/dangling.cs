// 波かっこを省略した if。インデントは実行内容と関係ない点に注意。
int value = 5;

if (value > 10)
    Console.WriteLine("10 より大きいです。");
    Console.WriteLine("この行は if の外なので、いつも表示されます。");

// 波かっこで囲めば、2 行とも if の一部になる。
if (value > 10)
{
    Console.WriteLine("10 より大きいです。");
    Console.WriteLine("この行は条件が成り立ったときだけ表示されます。");
}
