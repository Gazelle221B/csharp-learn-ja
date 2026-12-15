// Fib の答えを、小さい番号から順に表へ埋めます。
int n = 6;
long[] table = new long[n + 1];
table[1] = 1; // 0 番は 0 のまま
for (int i = 2; i <= n; i++)
{
    table[i] = table[i - 1] + table[i - 2];
}
Console.WriteLine(string.Join(" ", table));
Console.WriteLine($"Fib({n}) = {table[n]}");
