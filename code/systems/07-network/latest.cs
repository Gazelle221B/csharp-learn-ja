// 動く相手の位置。番号は送った順。4 番は途中で消えた
(int Seq, int X)[] arrived =
    [(1, 10), (3, 30), (2, 20), (5, 50), (6, 60)];

int newest = 0;
int screenX = 0;
foreach ((int seq, int x) in arrived)
{
    if (seq < newest)
    {
        Console.WriteLine($"{seq} 番 x={x}: 古いので使わない");
        continue;
    }
    newest = seq;
    screenX = x;
    Console.WriteLine($"{seq} 番 x={x}: 画面を x={screenX} にする");
}
