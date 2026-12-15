// 部屋の温度を、番号を付けて送っている。4 番は届かなかった
(int Seq, int Degrees)[] arrived =
    [(1, 20), (2, 21), (5, 24), (3, 22), (6, 25)];
int newest = 0;
int shown = 0;
int skipped = 0;
// TODO: 今までで一番新しい番号のときだけ shown を更新し、
//       古い番号なら skipped を数える
Console.WriteLine($"表示 {shown} 度({newest} 番) / 使わなかった {skipped} 件");
