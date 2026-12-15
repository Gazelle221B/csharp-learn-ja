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
    while (i < left.Length && j < right.Length)
    {
        compares++;
        // 同じ値なら左を先に取る。こうすると元の順番が崩れない
        if (left[i] <= right[j])
        {
            merged[k++] = left[i++];
        }
        else
        {
            merged[k++] = right[j++];
        }
    }
    while (i < left.Length) merged[k++] = left[i++];
    while (j < right.Length) merged[k++] = right[j++];
    return (merged, compares);
}
