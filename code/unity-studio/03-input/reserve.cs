// 押したことを預かり、使ったら消す
foreach (int frameMs in new[] { 10, 20, 50 })
    Console.WriteLine($"1 コマ {frameMs} ms: {Count(frameMs)} 回鳴る");

int Count(int frameMs)
{
    int saved = 0, rings = 0;
    bool request = false;
    for (int frame = 1; frame <= 8; frame++)
    {
        saved += frameMs;
        while (saved >= 20)       // FixedUpdate にあたる所
        {
            saved -= 20;
            if (request)
            {
                rings++;
                request = false;
            }
        }
        if (frame == 4) request = true;   // Update にあたる所
    }
    return rings;
}
