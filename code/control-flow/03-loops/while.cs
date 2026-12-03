// 条件が true の間、ブロックを繰り返す。条件は「毎回、実行の前に」調べる。
int count = 1;

while (count <= 3)
{
    Console.WriteLine($"{count} 回目");
    count++; // これを忘れると count が変わらず、無限ループになる
}

// 最初から条件が false なら、一度も実行されない。
int zero = 0;
while (zero > 0)
{
    Console.WriteLine("ここは実行されません");
}

// 回数が決まっていない繰り返しの例: 100 を超えるまで 2 倍にする。
int value = 1;
int steps = 0;
while (value <= 100)
{
    value *= 2;
    steps++;
}
Console.WriteLine($"{steps} 回で {value} になりました");
