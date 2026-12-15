// 小さな束は「入れる並べ替え」に任せるマージソート。区切りを変えて比べます。
int[] data = { 1, 7, 13, 2, 8, 14, 3, 9, 15, 4, 10, 16, 5, 11, 17, 6 };
Run(1);
Run(4);

void Run(int cutoff)
{
    int[] a = (int[])data.Clone();
    Sorter sorter = new(a, cutoff);
    sorter.Sort(0, a.Length);
    Console.WriteLine(
        $"区切り {sorter.Cutoff}: 呼んだ {sorter.Calls} 回、" +
        $"合わせた {sorter.Merges} 回、比べた {sorter.Compares} 回");
    Console.WriteLine($"  {string.Join(" ", a)}");
}

class Sorter(int[] a, int cutoff)
{
    readonly int[] buffer = new int[a.Length];
    public int Cutoff { get; } = cutoff;
    public int Calls { get; private set; }
    public int Merges { get; private set; }
    public int Compares { get; private set; }

    // a の lo 番から hi 番の手前までを並べる
    public void Sort(int lo, int hi)
    {
        Calls++;
        // 小さな束になったら分けるのをやめ、入れる並べ替えで並べて終える
        if (hi - lo <= Cutoff)
        {
            Insertion(lo, hi);
            return;
        }
        int mid = (lo + hi) / 2;
        Sort(lo, mid);
        Sort(mid, hi);
        Merge(lo, mid, hi);
    }

    void Insertion(int lo, int hi)
    {
        for (int i = lo + 1; i < hi; i++)
        {
            int key = a[i];
            int j = i - 1;
            while (j >= lo)
            {
                Compares++;
                if (a[j] <= key) break;
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
        }
    }

    void Merge(int lo, int mid, int hi)
    {
        Merges++;
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi)
        {
            Compares++;
            buffer[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        }
        while (i < mid) buffer[k++] = a[i++];
        while (j < hi) buffer[k++] = a[j++];
        for (int t = lo; t < hi; t++) a[t] = buffer[t];
    }
}
