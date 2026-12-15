// マージソート: 半分に分け続け、1 枚になったら、並んだ束どうしを合わせていきます。
int[] a = { 6, 3, 8, 1, 7, 2, 5, 4 };
int[] buffer = new int[a.Length]; // 合わせるときに使う、同じ大きさの箱
int compares = 0;
int deepest = 0;

Sort(0, a.Length, 0);
Console.WriteLine(
    $"比べた {compares} 回、借りた箱 {buffer.Length} 個、深さ {deepest}");

// a の lo 番から hi 番の手前までを並べる
void Sort(int lo, int hi, int depth)
{
    if (hi - lo <= 1)
    {
        deepest = Math.Max(deepest, depth);
        return; // 1 枚以下なら、もう並んでいる
    }
    int mid = (lo + hi) / 2;
    string pad = new string(' ', depth * 2);
    Console.WriteLine($"{pad}分ける {Part(lo, mid)} | {Part(mid, hi)}");
    Sort(lo, mid, depth + 1);
    Sort(mid, hi, depth + 1);
    Merge(lo, mid, hi);
    Console.WriteLine($"{pad}合わせる → {Part(lo, hi)}");
}

void Merge(int lo, int mid, int hi)
{
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi)
    {
        compares++;
        buffer[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    }
    while (i < mid) buffer[k++] = a[i++];
    while (j < hi) buffer[k++] = a[j++];
    for (int t = lo; t < hi; t++)
    {
        a[t] = buffer[t]; // 箱から元の配列へ戻す
    }
}

string Part(int lo, int hi) => string.Join(" ", a[lo..hi]);
