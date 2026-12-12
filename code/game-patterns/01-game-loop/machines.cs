// 1 周で 1 マス進めるループを、速さの違う 2 台の機械で 2 秒(2000 ミリ秒)動かします。
// 本物の時計は使わず、「1 周にかかる時間」を数で決めて、時間の流れをまねします。
Run("速い機械", 125);
Run("遅い機械", 500);

static void Run(string name, int frameMs)
{
    int time = 0;
    int position = 0;
    int loops = 0;
    while (time < 2000)
    {
        position++;      // 状態を進める: 1 周で 1 マス
        loops++;
        time += frameMs; // この 1 周にかかった時間
    }
    Console.WriteLine($"{name}(1 周 {frameMs} ミリ秒): {loops} 周、{position} マス進んだ");
}
