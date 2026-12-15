int[] times = [0, 20, 80, 100, 140];
int period = 20;
int lost = 0;
for (int i = 1; i < times.Length; i++)
{
    int gap = times[i] - times[i - 1];
    // TODO: 間隔と予定の周期から、抜けた回数を加える。
}
Console.WriteLine($"欠測 {lost} 回");
