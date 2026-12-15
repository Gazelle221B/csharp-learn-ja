// 説明の声が 1〜5 秒と 3〜8 秒に流れる。声の間は BGM を 12 下げる
var events = new (int Second, int Change)[]
{
    (1, +1), (3, +1), (5, -1), (8, -1),
};

int speaking = 0;
foreach (var (second, change) in events)
{
    speaking += change;
    int hasty = change > 0 ? -12 : 0;     // 終わるたびに戻す
    int counted = speaking > 0 ? -12 : 0; // 誰も話さなければ戻す
    Console.WriteLine($"{second} 秒 話している声 {speaking}");
    Console.WriteLine($"  すぐ戻す {hasty} dB、数える {counted} dB");
}
