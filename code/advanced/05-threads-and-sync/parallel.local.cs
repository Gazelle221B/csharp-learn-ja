int[] prices = [120, 180, 240];
int[] totals = new int[prices.Length];
Parallel.For(0, prices.Length, i =>
{
    totals[i] = prices[i] * 3;
});
Console.WriteLine(string.Join(",", totals));
