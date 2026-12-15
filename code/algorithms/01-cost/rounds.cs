// 勝ち抜き戦で、残りが 1 人になるまでの回戦を数えます。
int left = 8;
int rounds = 0;
while (left > 1)
{
    left = (left + 1) / 2; // 奇数なら 1 人は不戦勝で残る
    rounds++;
    Console.WriteLine($"{rounds} 回戦のあと、残り {left} 人");
}
