// わざと失敗させます。番号順でない控えに、半分ずつ捨てる探し方を使います。
int[] tickets = { 52, 17, 88, 31, 64, 9, 75, 40 };

Console.WriteLine($"順に探す: 9 番は {Place(Linear(tickets, 9))}");
Console.WriteLine($"半分ずつ: 9 番は {Place(Binary(tickets, 9))}");

// 並べ替えてからなら、半分ずつ捨てても正しく見つかる
int[] sorted = (int[])tickets.Clone();
Array.Sort(sorted);
Console.WriteLine($"並べ替えた後: {string.Join(" ", sorted)}");
Console.WriteLine($"半分ずつ: 9 番は {Place(Binary(sorted, 9))}");

string Place(int index) => index >= 0 ? $"{index} 番の位置" : "見つからない";

int Linear(int[] a, int target)
{
    for (int i = 0; i < a.Length; i++)
    {
        if (a[i] == target)
        {
            return i;
        }
    }
    return -1;
}

// 見つからないときは -1 を返す
int Binary(int[] a, int target)
{
    int lo = 0;
    int hi = a.Length;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (a[mid] == target)
        {
            return mid;
        }
        if (a[mid] < target)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    return -1;
}
