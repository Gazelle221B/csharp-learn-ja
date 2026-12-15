// 部屋の温度を、番号を付けて送っている。4 番は届かなかった
(int Seq, int Degrees)[] arrived =
    [(1, 20), (2, 21), (5, 24), (3, 22), (6, 25)];
int newest = 0;
int shown = 0;
int skipped = 0;
foreach ((int seq, int degrees) in arrived)
{
    if (seq <= newest)
    {
        skipped++;
        continue;
    }
    newest = seq;
    shown = degrees;
}
Console.WriteLine($"表示 {shown} 度({newest} 番) / 使わなかった {skipped} 件");
