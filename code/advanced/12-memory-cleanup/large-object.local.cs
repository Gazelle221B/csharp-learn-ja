// 境目は、要素の分に配列を管理する分を足した、オブジェクト全体の大きさで決まる
byte[] small = new byte[84_975];
byte[] large = new byte[84_976];

Console.WriteLine($"84,975 個: 世代 {GC.GetGeneration(small)}");
Console.WriteLine($"84,976 個: 世代 {GC.GetGeneration(large)}");
