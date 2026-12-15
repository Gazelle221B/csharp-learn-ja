// 物理は 20 ms ごとに 20 cm 進む。画面はその間にも描く
foreach (int time in new[] { 25, 30, 35, 40, 45 })
{
    int current = time / 20 * 20;
    int previous = current - 20;
    int rest = time % 20;         // 最後の物理更新から過ぎた時間
    // TODO: previous から current へ、rest / 20 の割合だけ進める
    int shown = current;
    Console.WriteLine($"{time} ms: 物理 {current} cm、表示 {shown} cm");
}
