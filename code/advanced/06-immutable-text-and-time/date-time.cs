// 東京の21時と、ハワイの2時。実際には同じ瞬間を指す時計の読み
var tokyo = new DateTime(2027, 3, 20, 21, 0, 0);
var hawaii = new DateTime(2027, 3, 20, 2, 0, 0);

Console.WriteLine($"等しい? {tokyo == hawaii}");
Console.WriteLine($"差: {(tokyo - hawaii).TotalHours} 時間");
