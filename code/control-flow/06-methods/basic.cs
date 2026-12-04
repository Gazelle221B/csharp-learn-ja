// 呼び出し(使う側)を先に書き、定義(メソッド本体)を下にまとめる。
int total = Add(3, 4);
Console.WriteLine($"3 + 4 = {total}");
Console.WriteLine($"10 + 20 = {Add(10, 20)}");   // 戻り値は式の中でそのまま使える

Greet("花子");
Greet("太郎");

Console.WriteLine($"7 は偶数か: {IsEven(7)}");
Console.WriteLine($"最大: {Max(12, 30)}");

// 戻り値のある型(int)で定義する。return で値を返し、その場で呼び出し元へ戻る。
int Add(int a, int b)
{
    return a + b;
}

// 戻り値がないときは void。値を返さない。
void Greet(string name)
{
    Console.WriteLine($"こんにちは、{name}さん。");
}

bool IsEven(int n)
{
    return n % 2 == 0;
}

int Max(int a, int b)
{
    if (a > b)
    {
        return a;
    }
    return b; // if が成り立つと上の return で戻るので、ここは else の扱いになる
}
