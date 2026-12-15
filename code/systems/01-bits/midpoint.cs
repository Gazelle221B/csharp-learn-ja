// ちょうど真ん中のとき、Math.Round は偶数の側へ丸める
Console.WriteLine(Math.Round(2.5));
Console.WriteLine(Math.Round(3.5));

// 四捨五入にしたいときは、丸め方を渡す
Console.WriteLine(Math.Round(2.5, MidpointRounding.AwayFromZero));
