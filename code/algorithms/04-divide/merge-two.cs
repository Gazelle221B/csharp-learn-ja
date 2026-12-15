// 出席番号順にそろった 2 つの束を、上の 1 枚どうしを比べて 1 つにします。
int[] left = { 3, 9, 14, 20 };
int[] right = { 5, 9, 11, 30, 31 };
int[] merged = new int[left.Length + right.Length];
int i = 0, j = 0, k = 0;
int compares = 0;

while (i < left.Length && j < right.Length)
{
    compares++;
    // 同じ番号なら左の束から取る。左にあった物が先に出る
    if (left[i] <= right[j])
    {
        Console.WriteLine($"左 {left[i]} と右 {right[j]} → 左の {left[i]}");
        merged[k++] = left[i++];
    }
    else
    {
        Console.WriteLine($"左 {left[i]} と右 {right[j]} → 右の {right[j]}");
        merged[k++] = right[j++];
    }
}
// 片方が空になったら、残りはもう並んでいるので比べずに写す
while (i < left.Length) merged[k++] = left[i++];
while (j < right.Length) merged[k++] = right[j++];

Console.WriteLine($"できた束: {string.Join(" ", merged)}");
Console.WriteLine($"比べた {compares} 回");
