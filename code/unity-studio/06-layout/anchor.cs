// 幅 100 のボタン。幅 640 の画面で右端から 20 離して置いた
foreach (int screen in new[] { 640, 400, 900 })
{
    int fromCenter = screen / 2 + 250;   // 中央のピンから +250
    int fromRight = screen - 70;         // 右端のピンから -70
    Console.WriteLine($"画面の幅 {screen}");
    Console.WriteLine($"  中央のピン: 右のすき間 {Gap(fromCenter)}");
    Console.WriteLine($"  右端のピン: 右のすき間 {Gap(fromRight)}");

    int Gap(int middle) => screen - (middle + 50);
}
