// 受付は 300 ms まで別の人に対応している
int freeAt = 300;
int keep = 100;                   // 押したことを覚えておく長さ

foreach (int pressedAt in new[] { 120, 240, 320 })
{
    int wait = Math.Max(0, freeAt - pressedAt);
    string result = wait <= keep ? $"{wait} ms 待って鳴る" : "期限切れ";
    Console.WriteLine($"{pressedAt} ms に押す: {result}");
}
