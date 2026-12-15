// 人数 n を変えて、4 つの仕事の手数を数えます。
// 時間ではなく「何回したか」を数えるので、どの機械でも同じ数になります。
if (!int.TryParse(Console.ReadLine(), out int n) || n < 1)
{
    Console.WriteLine("1 以上の整数を入れてください");
    return;
}

int[] seats = new int[n];

// 一定: 名簿の 1 番目を読むだけ。人数が増えても 1 回
int constant = 0;
int first = seats[0];
constant++;

// 比例: 全員に 1 枚ずつ配る
int linear = 0;
for (int i = 0; i < n; i++)
{
    seats[i] = 1;
    linear++;
}

// 二重: 新しく来た人が、先にいた全員と 1 回ずつ握手する
int pairs = 0;
for (int i = 0; i < n; i++)
{
    for (int j = 0; j < i; j++)
    {
        pairs++;
    }
}

// 対数: 勝ち抜き戦。1 回戦ごとに残りが半分(端数は切り上げ)になる
int rounds = 0;
int left = n;
while (left > 1)
{
    left = (left + 1) / 2;
    rounds++;
}

Console.WriteLine($"n = {n}");
Console.WriteLine($"一定(1 番目を読む): {constant} 回");
Console.WriteLine($"比例(1 枚ずつ配る): {linear} 回");
Console.WriteLine($"二重(全員と握手): {pairs} 回");
Console.WriteLine($"対数(勝ち抜き戦): {rounds} 回戦");
