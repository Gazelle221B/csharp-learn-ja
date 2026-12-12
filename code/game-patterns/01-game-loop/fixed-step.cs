// ゲームの中の時間を「250 ミリ秒ずつ」の決まった刻みで進めます。
// 1 周にかかった時間を lag に貯め、刻み 1 つ分が貯まるごとに 1 回進めます。
Run("速い機械", 125);
Run("遅い機械", 500);

static void Run(string name, int frameMs)
{
    const int Step = 250; // 1 回進めると、ゲームの中で 250 ミリ秒たつ
    int time = 0;
    int lag = 0;          // まだゲームに反映していない時間
    int position = 0;
    int updates = 0;
    int draws = 0;
    while (time < 2000)
    {
        time += frameMs;
        lag += frameMs;
        while (lag >= Step)
        {
            position++;   // 状態を進める: 1 回で 1 マス
            updates++;
            lag -= Step;
        }
        draws++;          // 描くのは 1 周に 1 回
    }
    Console.WriteLine($"{name}: 描いた {draws} 回、進めた {updates} 回、{position} マス");
}
