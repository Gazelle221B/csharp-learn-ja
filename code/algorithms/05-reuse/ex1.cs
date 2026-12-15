// Fib に記録を付けて、同じ計算を 1 回で済ませます。
long[] memo = new long[31];
for (int i = 0; i < memo.Length; i++)
{
    memo[i] = -1; // -1 は「まだ計算していない」の印
}
int calls = 0;

Console.WriteLine($"Fib(30) = {Fib(30)}");
Console.WriteLine($"呼んだ {calls} 回");

long Fib(int n)
{
    calls++;
    if (n < 2)
    {
        return n;
    }
    // 先に記録を見る。ここを後ろに書くと、計算してから見ることになる
    if (memo[n] >= 0)
    {
        return memo[n];
    }
    long answer = Fib(n - 1) + Fib(n - 2);
    memo[n] = answer;
    return answer;
}
