// 番号順にそろえた整理券の控えから、半分ずつ捨てて探します。
int[] tickets =
{
    3, 8, 12, 17, 21, 26, 30, 34, 39, 43, 47, 52, 58, 61, 66, 70,
};

Report(3);
Report(70);
Report(47);
Report(50);

void Report(int target)
{
    (int index, int looked) = Search(tickets, target);
    string place = index >= 0 ? $"{index} 番" : "ない";
    Console.WriteLine($"{target}: {place}、{looked} 回見た");
}

(int index, int looked) Search(int[] a, int target)
{
    int lo = 0;
    int hi = a.Length;
    int looked = 0;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        looked++;
        if (a[mid] == target)
        {
            return (mid, looked);
        }
        if (a[mid] < target)
        {
            lo = mid + 1; // mid から左は、どれも target より小さい
        }
        else
        {
            hi = mid;     // mid から右は、どれも target より大きい
        }
    }
    return (-1, looked);
}
