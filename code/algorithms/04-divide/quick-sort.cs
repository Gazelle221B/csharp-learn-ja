// クイックソート: 基準より小さい値を左へ集め、基準を間に置いてから、左右を並べます。
int[] a = { 6, 3, 8, 1, 7, 2, 5, 4 };
int compares = 0;
int deepest = 0;

Sort(0, a.Length - 1, 1);
Console.WriteLine($"できた: {string.Join(" ", a)}");
Console.WriteLine($"比べた {compares} 回、深さ {deepest}");

// a の lo 番から hi 番まで(両端を含む)を並べる
void Sort(int lo, int hi, int depth)
{
    if (lo >= hi)
    {
        return; // 1 個以下なら、もう並んでいる
    }
    deepest = Math.Max(deepest, depth);
    int p = Partition(lo, hi);
    string pad = new string(' ', (depth - 1) * 2);
    string small = Part(lo, p);
    string large = Part(p + 1, hi + 1);
    Console.WriteLine($"{pad}基準 {a[p]}: {small} [{a[p]}] {large}");
    Sort(lo, p - 1, depth + 1);
    Sort(p + 1, hi, depth + 1);
}

// 一番右の値を基準にする。小さい値を左から詰めていき、最後に基準を置く
int Partition(int lo, int hi)
{
    int pivot = a[hi];
    int store = lo; // 次に小さい値を置く席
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
    return store;
}

string Part(int lo, int hi) => lo < hi ? string.Join(" ", a[lo..hi]) : "-";
