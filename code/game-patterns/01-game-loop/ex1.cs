// 刻みを 200 ミリ秒にして、1 周 100 ミリ秒と 400 ミリ秒の機械で 2000 ミリ秒動かします。
Run("速い機械", 100);
Run("遅い機械", 400);

static void Run(string name, int frameMs)
{
    const int Step = 200;
    int time = 0;
    int lag = 0;
    int updates = 0;
    int draws = 0;
    while (time < 2000)
    {
        time += frameMs;
        lag += frameMs;
        while (lag >= Step)
        {
            updates++;
            lag -= Step;
        }
        draws++;
    }
    Console.WriteLine($"{name}: 描いた {draws} 回、進めた {updates} 回");
}
