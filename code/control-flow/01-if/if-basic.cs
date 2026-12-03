// 気温に応じて服装を提案する。上から順に条件を調べ、最初に成り立った枝だけを実行する。
int temperature = 18;

if (temperature >= 30)
{
    Console.WriteLine("半袖で出かけましょう。");
}
else if (temperature >= 20)
{
    Console.WriteLine("薄手の長袖がちょうどよいです。");
}
else if (temperature >= 10)
{
    Console.WriteLine("上着を持っていきましょう。");
}
else
{
    Console.WriteLine("コートが必要です。");
}

Console.WriteLine($"気温 {temperature} 度の判定が終わりました。");
