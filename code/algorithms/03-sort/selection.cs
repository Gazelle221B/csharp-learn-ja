// 選ぶ並べ替え: 残りから一番小さい値を選び、先頭の空いた席と入れ替えます。
int[] a = { 5, 2, 4, 6, 1, 3 };
int compares = 0;
int swaps = 0;

Console.WriteLine($"はじめ: {string.Join(" ", a)}");
for (int i = 0; i < a.Length - 1; i++)
{
    // i 番から後ろを全部見ないと、一番小さい値は決まらない
    int min = i;
    for (int j = i + 1; j < a.Length; j++)
    {
        compares++;
        if (a[j] < a[min])
        {
            min = j;
        }
    }
    if (min != i)
    {
        (a[i], a[min]) = (a[min], a[i]);
        swaps++;
    }
    Console.WriteLine($"{i + 1} 周目: {a[i]} を {i} 番へ → {string.Join(" ", a)}");
}
Console.WriteLine($"比べた {compares} 回、入れ替えた {swaps} 回");
