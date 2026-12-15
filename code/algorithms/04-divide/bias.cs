// 並びの偏りと同じ値の多さで、クイックソートの手数と深さがどう変わるかを比べます。
// 16 個の 3 種類の並びを、基準の選び方を変えて並べます。
int[] scattered = { 1, 7, 13, 2, 8, 14, 3, 9, 15, 4, 10, 16, 5, 11, 17, 6 };
int[] sorted = new int[16];
int[] same = new int[16];
for (int i = 0; i < 16; i++)
{
    sorted[i] = i + 1;
    same[i] = 5;
}

Compare("ばらばら", scattered);
Compare("整列済み", sorted);
Compare("全部同じ", same);

void Compare(string name, int[] input)
{
    Console.WriteLine(name);
    Quick quickLast = new(false);
    quickLast.Sort((int[])input.Clone());
    Console.WriteLine($"  基準は右端: {quickLast.Result()}");
    Quick quickMiddle = new(true);
    quickMiddle.Sort((int[])input.Clone());
    Console.WriteLine($"  基準は真ん中: {quickMiddle.Result()}");
    Quick3 three = new();
    three.Sort((int[])input.Clone());
    Console.WriteLine($"  3 つに分ける: {three.Result()}");
}

// 2 つに分けるクイックソート。middle が true なら真ん中の値を基準にする
class Quick(bool middle)
{
    int compares;
    int deepest;

    public string Result() => $"比べた {compares} 回、深さ {deepest}";

    public void Sort(int[] a) => Sort(a, 0, a.Length - 1, 1);

    void Sort(int[] a, int lo, int hi, int depth)
    {
        if (lo >= hi) return;
        deepest = Math.Max(deepest, depth);
        if (middle)
        {
            int mid = (lo + hi) / 2; // 真ん中の値を右端へ移してから同じ手順
            (a[mid], a[hi]) = (a[hi], a[mid]);
        }
        int pivot = a[hi];
        int store = lo;
        for (int j = lo; j < hi; j++)
        {
            compares++;
            if (a[j] < pivot)
            {
                (a[store], a[j]) = (a[j], a[store]);
                store++;
            }
        }
        (a[store], a[hi]) = (a[hi], a[store]);
        Sort(a, lo, store - 1, depth + 1);
        Sort(a, store + 1, hi, depth + 1);
    }
}

// 基準より小さい・同じ・大きいの 3 つに分ける。同じ値は真ん中に集めて終わり
class Quick3
{
    int compares;
    int deepest;

    public string Result() => $"比べた {compares} 回、深さ {deepest}";

    public void Sort(int[] a) => Sort(a, 0, a.Length - 1, 1);

    void Sort(int[] a, int lo, int hi, int depth)
    {
        if (lo >= hi) return;
        deepest = Math.Max(deepest, depth);
        int pivot = a[(lo + hi) / 2];
        int lt = lo, i = lo, gt = hi;
        while (i <= gt)
        {
            compares++; // 1 個の値を、基準と見比べた回数として数える
            if (a[i] < pivot)
            {
                (a[lt], a[i]) = (a[i], a[lt]);
                lt++;
                i++;
            }
            else if (a[i] > pivot)
            {
                (a[i], a[gt]) = (a[gt], a[i]);
                gt--;
            }
            else
            {
                i++;
            }
        }
        Sort(a, lo, lt - 1, depth + 1);
        Sort(a, gt + 1, hi, depth + 1);
    }
}
