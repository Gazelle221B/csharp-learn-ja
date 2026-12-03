// for (初期化; 条件; 更新) の 3 つをまとめて書ける。
for (int i = 1; i <= 5; i++)
{
    Console.WriteLine($"i = {i}");
}

// 2 ずつ増やす。更新式は i++ でなくてもよい。
for (int i = 0; i <= 10; i += 5)
{
    Console.WriteLine($"i = {i}");
}

// 逆順(カウントダウン)。
for (int i = 3; i >= 1; i--)
{
    Console.Write($"{i} ");
}
Console.WriteLine("発射!");

// 合計を求める定番の形。
int sum = 0;
for (int i = 1; i <= 10; i++)
{
    sum += i;
}
Console.WriteLine($"1 から 10 までの合計は {sum}");
