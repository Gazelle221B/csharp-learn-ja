// 4 コマ目に 1 回だけ押す。コマの長さを変えて数える
foreach (int frameMs in new[] { 10, 20, 50 })
    Console.WriteLine($"1 コマ {frameMs} ms: {Count(frameMs)} 回鳴る");

int Count(int frameMs)
{
    int saved = 0, rings = 0;
    bool pressed = false;
    for (int frame = 1; frame <= 8; frame++)
    {
        saved += frameMs;
        while (saved >= 20)       // FixedUpdate にあたる所
        {
            saved -= 20;
            if (pressed) rings++;
        }
        pressed = frame == 4;     // 入力を受け取り、次のコマまで残る
    }
    return rings;
}
