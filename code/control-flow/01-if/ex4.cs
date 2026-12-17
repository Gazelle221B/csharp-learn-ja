int total = 3000; // 品物の合計(円)
int count = 12;   // 買った個数
int point;
int discount;

if (total >= 3000)
{
    point = 50;
}
else if (total >= 1000)
{
    point = 10;
}
else
{
    point = 0;
}

if (count >= 10)
{
    discount = 10;
}
else if (count >= 5)
{
    discount = 5;
}
else
{
    discount = 0;
}

Console.WriteLine($"ポイント: {point}");
Console.WriteLine($"割引: {discount} %");
