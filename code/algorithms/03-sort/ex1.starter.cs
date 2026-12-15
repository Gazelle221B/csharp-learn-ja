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
        // TODO: この周で入れ替えたかを覚える bool の変数を用意する
        for (int j = 0; j < a.Length - 1 - pass; j++)
        {
            compares++;
            if (a[j] > a[j + 1])
            {
                (a[j], a[j + 1]) = (a[j + 1], a[j]);
                // TODO: 入れ替えたことを記録する
            }
        }
        // TODO: この周で 1 回も入れ替えなかったら、break で止める
    }
    return (passes, compares);
}
