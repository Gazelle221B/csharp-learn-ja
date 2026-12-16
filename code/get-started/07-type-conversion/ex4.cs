double weight = 62.8;
int cut = (int)weight;                   // 小数部を切り捨てた整数
int rounded = (int)Math.Round(weight);   // いちばん近い整数
Console.WriteLine($"切り捨て: {cut}");
Console.WriteLine($"近い整数: {rounded}");
Console.WriteLine($"元の値: {weight}");
