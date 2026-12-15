// 点数の低い順にそろえた記録から、ある点数の人数を数えます。
int[] scores = { 55, 62, 70, 70, 70, 78, 85, 91 };

Console.WriteLine($"70 点: {Count(scores, 70)} 人");
Console.WriteLine($"65 点: {Count(scores, 65)} 人");
Console.WriteLine($"80 点以上: {scores.Length - FirstAtLeast(scores, 80)} 人");
Console.WriteLine($"空の記録で 70 点: {Count([], 70)} 人");

// x 点の人は「x 以上が始まる所」から「x + 1 以上が始まる所」の手前まで
int Count(int[] a, int x) => FirstAtLeast(a, x + 1) - FirstAtLeast(a, x);

// a[i] >= x になる最初の添字。どれも x 未満なら a.Length
int FirstAtLeast(int[] a, int x)
{
    int lo = 0;
    int hi = a.Length;
    // 空の配列なら lo == hi なので、1 回も見ずに 0 を返す
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (a[mid] < x)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    return lo;
}
