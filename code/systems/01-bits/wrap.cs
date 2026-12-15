int[] dayCounts = [1, 24, 25, 30];
foreach (int days in dayCounts)
{
    // 掛け算が int のまま進むと、途中で 32 ビットに収まらなくなる
    int wrong = days * 24 * 60 * 60 * 1000;
    // 1 つ目を long にすると、残りの掛け算も long で進む
    long right = days * 24L * 60 * 60 * 1000;
    Console.WriteLine($"{days,2} 日: int {wrong,11} / long {right,10}");
}
