// 並んだ左側 2 5 の中へ、次の 4 を入れます。
int[] a = { 2, 5, 4 };
int key = a[2];
int j = 1;
while (j >= 0 && a[j] > key)
{
    a[j + 1] = a[j]; // 大きい値を 1 つ右へずらす
    j--;
}
a[j + 1] = key;
Console.WriteLine(string.Join(" ", a));
