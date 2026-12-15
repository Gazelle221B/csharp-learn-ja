// 毎秒 20 枚。1 枚は 3 秒で消える
Show("上限 100", 100);
Show("上限 50", 50);

void Show(string title, int max)
{
    var ends = new Queue<int>();          // 消える時刻(ミリ秒)
    var counts = new List<int>();
    for (int now = 0; now < 5000; now += 50)
    {
        while (ends.Count > 0 && ends.Peek() <= now) ends.Dequeue();
        if (ends.Count < max) ends.Enqueue(now + 3000);
        if (now % 1000 == 950) counts.Add(ends.Count);
    }
    Console.WriteLine($"{title}: {string.Join(" → ", counts)} 枚");
}
