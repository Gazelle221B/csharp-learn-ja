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

// 右側を調べた場合だけ count が増えるので、省略されたかを確かめられる。
int count = 0;
bool left = false;
bool both = left && ++count > 0;
Console.WriteLine($"false && ... の結果: {both}、count: {count}");

left = true;
bool either = left || ++count > 0;
Console.WriteLine($"true || ... の結果: {either}、count: {count}");
