// 入れる並べ替え: 左側はいつも並んでいる。次の 1 つを、入る所まで戻します。
int[] a = { 5, 2, 4, 6, 1, 3 };
int compares = 0;
int shifts = 0;

Console.WriteLine($"はじめ: {string.Join(" ", a)}");
for (int i = 1; i < a.Length; i++)
{
    int key = a[i];
    int j = i - 1;
    while (j >= 0)
    {
        compares++;
        if (a[j] <= key)
        {
            break; // 自分以下の値に会ったら、その右が入る所
        }
        a[j + 1] = a[j]; // 大きい値を 1 つ右へずらして席を空ける
        shifts++;
        j--;
    }
    a[j + 1] = key;
    Console.WriteLine($"{key} を入れる → {string.Join(" ", a)}");
}
Console.WriteLine($"比べた {compares} 回、ずらした {shifts} 回");
