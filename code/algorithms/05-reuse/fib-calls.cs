// メソッドの回で書いた Fib を、呼ばれた回数を数えながら動かします。
int calls = 0;
int threeCalls = 0;
int[] sizes = { 5, 10, 20, 25 };

foreach (int n in sizes)
{
    calls = 0;
    threeCalls = 0;
    int value = Fib(n);
    Console.WriteLine(
        $"Fib({n}) = {value}、呼んだ {calls} 回、うち Fib(3) が {threeCalls} 回");
}

int Fib(int n)
{
    calls++;
    if (n == 3)
    {
        threeCalls++; // 同じ Fib(3) を、何度も最初から計算している
    }
    return n < 2 ? n : Fib(n - 1) + Fib(n - 2);
}
