using System.Diagnostics;

// 60000 より小さい素数を、2 つのやり方で数え、かかった時間を比べます。
// 時間は動かすたびに変わります。数えた結果と、どちらが速いかは変わりません。
const int Limit = 60000;
var watch = Stopwatch.StartNew();
int slow = 0;
for (int n = 2; n < Limit; n++)
{
    if (IsPrimeSlow(n)) slow++;
}
long slowMs = watch.ElapsedMilliseconds;

watch.Restart();
int fast = 0;
for (int n = 2; n < Limit; n++)
{
    if (IsPrimeFast(n)) fast++;
}
long fastMs = watch.ElapsedMilliseconds;

Console.WriteLine($"割る数を n まで試す: {slow} 個 {slowMs} ms");
Console.WriteLine($"割る数を √n まで試す: {fast} 個 {fastMs} ms");
Console.WriteLine($"√n までのほうが速い: {fastMs < slowMs}");

// 2 から n - 1 までの全部で割ってみる
bool IsPrimeSlow(int n)
{
    for (int d = 2; d < n; d++)
    {
        if (n % d == 0) return false;
    }
    return true;
}

// d × d が n を超えたら、それより大きい割る数は試さなくてよい
bool IsPrimeFast(int n)
{
    for (int d = 2; d * d <= n; d++)
    {
        if (n % d == 0) return false;
    }
    return true;
}
