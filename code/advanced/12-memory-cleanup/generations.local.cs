var order = new int[3];
Console.WriteLine($"作った直後: 世代 {GC.GetGeneration(order)}");

// GC.Collect は、世代の動きを見るためだけに呼んでいます。
// ふだんのプログラムでは呼びません。いつ動かすかは GC に任せます。
GC.Collect();
Console.WriteLine($"1 回目の後: 世代 {GC.GetGeneration(order)}");
GC.Collect();
Console.WriteLine($"2 回目の後: 世代 {GC.GetGeneration(order)}");
GC.Collect();
Console.WriteLine($"3 回目の後: 世代 {GC.GetGeneration(order)}");

// ここまで order を使っていると GC に伝え、途中で片付けられないようにする
GC.KeepAlive(order);
