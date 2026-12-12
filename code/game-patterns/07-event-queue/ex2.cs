// 積むときに、同じお知らせがもう待っていれば、新しく積まずに数を 1 増やします(1 フレームに 1 個ずつ出す)。
string[] frames = { "cct", "c", "" };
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

// 待っている間に数を書き換えられるように、クラス(参照型)にします。
class Notice
{
    public Notice(string text) => Text = text;
    public string Text { get; }
    public int Count { get; set; } = 1;
}

class NoticeQueue
{
    const int MaxPerFrame = 1;
    readonly Queue<Notice> waiting = new Queue<Notice>();

    public void Send(string text)
    {
        foreach (Notice notice in waiting)
        {
            if (notice.Text == text)
            {
                notice.Count++;
                return;
            }
        }
        waiting.Enqueue(new Notice(text));
    }

    public void Update()
    {
        int shown = 0;
        while (waiting.Count > 0 && shown < MaxPerFrame)
        {
            Notice notice = waiting.Dequeue();
            string times = notice.Count > 1 ? $" ×{notice.Count}" : "";
            Console.WriteLine($"  画面: {notice.Text}{times}");
            shown++;
        }
        Console.WriteLine($"  → このフレームに {shown} 個、待っている {waiting.Count} 個");
    }
}
