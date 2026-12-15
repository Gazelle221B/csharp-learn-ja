// 整理券の控えを番号順にそろえました。真ん中を見て、半分ずつ捨てます。
int[] tickets =
{
    3, 8, 12, 17, 21, 26, 30, 34, 39, 43, 47, 52, 58, 61, 66, 70,
};

if (!int.TryParse(Console.ReadLine(), out int target))
{
    Console.WriteLine("番号を整数で入れてください");
    return;
}

// まだ調べていない範囲は lo 以上 hi 未満。最初は全部
int lo = 0;
int hi = tickets.Length;
int looked = 0;
int found = -1;
while (lo < hi)
{
    int mid = (lo + hi) / 2;
    looked++;
    Console.WriteLine(
        $"{looked} 回目: 範囲 {lo}〜{hi - 1} の真ん中 {mid} 番 = {tickets[mid]}");
    if (tickets[mid] == target)
    {
        found = mid;
        break;
    }
    if (tickets[mid] < target)
    {
        lo = mid + 1; // mid も含めて左は全部小さいので捨てる
    }
    else
    {
        hi = mid;     // mid も含めて右は全部大きいので捨てる
    }
}

if (found >= 0)
{
    Console.WriteLine($"{target} 番は {found} 番の位置。{looked} 回見た");
}
else
{
    Console.WriteLine($"{target} 番はない。{looked} 回見た");
}
