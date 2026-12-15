// 小さい順にそろった 2 つの束を、1 つの束に合わせます。
int[] left = { 2, 4, 4, 9 };
int[] right = { 1, 4, 7 };

(int[] merged, int compares) = Merge(left, right);
Console.WriteLine(string.Join(" ", merged));
Console.WriteLine($"比べた {compares} 回");

(int[] merged, int compares) Merge(int[] left, int[] right)
{
    int[] merged = new int[left.Length + right.Length];
    int i = 0, j = 0, k = 0;
    int compares = 0;
    // TODO: i も j も束の中を指しているあいだ、left[i] と right[j] を比べる。
    // 1 回比べるごとに compares を 1 増やす。
    // left[i] <= right[j] なら left[i] を、そうでなければ right[j] を
    // merged[k] に入れ、取った側の添字と k を 1 進める
    while (i < left.Length) merged[k++] = left[i++];
    while (j < right.Length) merged[k++] = right[j++];
    return (merged, compares);
}
