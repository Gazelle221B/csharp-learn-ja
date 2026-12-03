// 再帰: メソッドが自分自身を呼ぶ。「これ以上分けられない場合」を必ず用意する。
Console.WriteLine($"5! = {Factorial(5)}");
Console.WriteLine($"10! = {Factorial(10)}");
Console.WriteLine($"フィボナッチ 10 番目 = {Fib(10)}");
Countdown(3);

// n! = n × (n-1)!  ただし 0! = 1
long Factorial(int n)
{
    if (n <= 1)
    {
        return 1;               // 基底(終了)条件
    }
    return n * Factorial(n - 1); // 少し小さい問題で自分を呼ぶ
}

int Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);

void Countdown(int n)
{
    if (n == 0)
    {
        Console.WriteLine("発射!");
        return;
    }
    Console.WriteLine(n);
    Countdown(n - 1);
}
