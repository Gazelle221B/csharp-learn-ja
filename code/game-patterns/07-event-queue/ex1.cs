// 画面の係を、1 フレームに 3 個まで出すようにします。
string[] frames = { "t", "ccccl", "", "" };
NoticeQueue notices = new NoticeQueue();

for (int frame = 1; frame <= frames.Length; frame++)
{
    Console.WriteLine($"{frame} フレーム目");
    foreach (char code in frames[frame - 1])
    {
        notices.Send(Notice(code));
    }
    notices.Update();
}

string Notice(char code) => code switch
{
    't' => "宝箱を開けた",
    'c' => "コインを拾った",
    _ => "レベルが上がった",
};

class NoticeQueue
{
    const int MaxPerFrame = 3;
    readonly Queue<string> waiting = new Queue<string>();

    public void Send(string text) => waiting.Enqueue(text);

    public void Update()
    {
        int shown = 0;
        while (waiting.Count > 0 && shown < MaxPerFrame)
        {
            Console.WriteLine($"  画面: {waiting.Dequeue()}");
            shown++;
        }
        Console.WriteLine($"  → このフレームに {shown} 個、待っている {waiting.Count} 個");
    }
}
