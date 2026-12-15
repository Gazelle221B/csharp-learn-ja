// 隣どうしの入れ替えで、1 回も入れ替えなかった周で止めるようにします。
Report([1, 2, 3, 4, 5, 6]);
Report([2, 1, 3, 4, 5, 6]);
Report([6, 5, 4, 3, 2, 1]);

void Report(int[] a)
{
    string before = string.Join(" ", a);
    (int passes, int compares) = Bubble(a);
    Console.WriteLine($"{before}: {passes} 周、比べた {compares} 回");
}

(int passes, int compares) Bubble(int[] a)
{
    int passes = 0;
    int compares = 0;
    for (int pass = 0; pass < a.Length - 1; pass++)
    {
        passes++;
        bool swapped = false;
        for (int j = 0; j < a.Length - 1 - pass; j++)
        {
            compares++;
            if (a[j] > a[j + 1])
            {
                (a[j], a[j + 1]) = (a[j + 1], a[j]);
                swapped = true;
            }
        }
        // 隣どうしが全部正しい順なら、列全体も並んでいる
        if (!swapped)
        {
            break;
        }
    }
    return (passes, compares);
}
