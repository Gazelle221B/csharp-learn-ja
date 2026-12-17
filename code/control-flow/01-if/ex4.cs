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

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 2 枚目のレシート: 同じ変数に次の値を入れて、同じ分岐で調べる
total = 3500;
count = 4;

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

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 3 枚目のレシート
total = 1000;
count = 10;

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

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 4 枚目のレシート
total = 1500;
count = 5;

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

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 5 枚目のレシート
total = 999;
count = 7;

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

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");
