int[] prices = [120, 180, 240];
Task<int> calculation = Task.Run(() => prices.Sum());
int total = await calculation;
Console.WriteLine($"合計 {total} 円");
