// do-while は、ブロックを先に 1 回実行してから条件を調べる。
int n = 10;

do
{
    Console.WriteLine($"n = {n}");
    n++;
} while (n < 5); // 最初から false でも、上のブロックは 1 回実行される

// 同じ条件の while では 1 度も実行されない。
int m = 10;
while (m < 5)
{
    Console.WriteLine($"m = {m}");
    m++;
}
Console.WriteLine("おわり");
