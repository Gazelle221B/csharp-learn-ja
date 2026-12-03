// && と || は左から評価し、結果が決まった時点で右側を評価しない(短絡評価)。
int age = 20;
bool hasTicket = true;

if (age >= 18 && hasTicket)
{
    Console.WriteLine("入場できます。");
}

if (age < 6 || age >= 65)
{
    Console.WriteLine("割引料金です。");
}
else
{
    Console.WriteLine("通常料金です。");
}

if (!hasTicket)
{
    Console.WriteLine("チケットを購入してください。");
}

// 右側の関数が呼ばれるかどうかを表示して、短絡評価を確かめる。
bool Check(string name, bool result)
{
    Console.WriteLine($"  {name} を評価しました");
    return result;
}

Console.WriteLine("false && ... の場合:");
if (Check("左", false) && Check("右", true))
{
    Console.WriteLine("  ここには来ません");
}

Console.WriteLine("true || ... の場合:");
if (Check("左", true) || Check("右", true))
{
    Console.WriteLine("  どちらかが true でした");
}
