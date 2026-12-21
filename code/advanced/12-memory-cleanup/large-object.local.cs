// 配列の大きさは、要素の分に、配列を管理する分が少し足される
byte[] small = new byte[84_000];
byte[] large = new byte[85_000];

Console.WriteLine($"84,000 個: 世代 {GC.GetGeneration(small)}");
Console.WriteLine($"85,000 個: 世代 {GC.GetGeneration(large)}");
