// 隣どうしの入れ替え: 隣と比べて、逆なら入れ替えるのを左から右へくり返します。
int[] a = { 5, 2, 4, 6, 1, 3 };
int compares = 0;
int swaps = 0;

Console.WriteLine($"はじめ: {string.Join(" ", a)}");
for (int pass = 0; pass < a.Length - 1; pass++)
{
    bool swapped = false;
    // 1 周するたびに、一番大きい値が右端に着くので、見る範囲を 1 つ縮める
    for (int j = 0; j < a.Length - 1 - pass; j++)
    {
        compares++;
        if (a[j] > a[j + 1])
        {
            (a[j], a[j + 1]) = (a[j + 1], a[j]);
            swaps++;
            swapped = true;
        }
    }
    Console.WriteLine($"{pass + 1} 周目 → {string.Join(" ", a)}");
    if (!swapped)
    {
        break; // 1 回も入れ替えなければ、もう並んでいる
    }
}
Console.WriteLine($"比べた {compares} 回、入れ替えた {swaps} 回");
