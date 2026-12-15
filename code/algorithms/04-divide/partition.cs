// 一番右の 4 を基準に、基準より小さい値を左へ集めます。
int[] a = { 6, 3, 8, 1, 4 };
int pivot = a[4];
int store = 0; // 次に小さい値を置く席
for (int j = 0; j < 4; j++)
{
    if (a[j] < pivot)
    {
        (a[store], a[j]) = (a[j], a[store]);
        store++;
    }
}
(a[store], a[4]) = (a[4], a[store]);
Console.WriteLine($"{string.Join(" ", a)}、基準は {store} 番");
