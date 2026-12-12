// 1 周ごとにかかる時間がばらばらな場合です。刻みは 200 ミリ秒です。
// 各周で何回進めたかと、最後の位置を表示します。
int[] frames = { 50, 300, 50, 150, 450 };
const int Step = 200;
int lag = 0;
int position = 0;

for (int i = 0; i < frames.Length; i++)
{
    int updates = 0;
    lag += frames[i];
    while (lag >= Step)
    {
        position++;
        updates++;
        lag -= Step;
    }
    Console.WriteLine($"{i + 1} 周目: 進めた {updates} 回");
}
Console.WriteLine($"位置 {position}、残り {lag} ミリ秒");
