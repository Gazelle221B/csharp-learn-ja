int total = 3000; // 品物の合計(円)
int count = 12;   // 買った個数
int point;
int discount;

// TODO 1: 2 つの分岐とも、条件の順番を直す
//   ポイント: 3000 円以上は 50、1000 円以上は 10、ほかは 0
//   割引: 10 個以上は 10 %、5 個以上は 5 %、ほかは 0 %
if (total >= 1000)
{
    point = 10;
}
else if (total >= 3000)
{
    point = 50;
}
else
{
    point = 0;
}

if (count >= 5)
{
    discount = 5;
}
else if (count >= 10)
{
    discount = 10;
}
else
{
    discount = 0;
}

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 2 枚目のレシート: 同じ変数に次の値を入れて、もう一度調べる
//   point と discount には、前のレシートの答えが入ったまま
total = 3500;
count = 4;

// TODO 2: TODO 1 で直した 2 つの分岐を、ここにそのまま写す

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 3 枚目のレシート: ここでも、前のレシートの答えが入ったまま
total = 1000;
count = 10;

// TODO 3: 直した 2 つの分岐を、ここにも写す

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 4 枚目のレシート: ここでも、前のレシートの答えが入ったまま
total = 1500;
count = 5;

// TODO 4: 直した 2 つの分岐を、ここにも写す

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");

// 5 枚目のレシート: ここでも、前のレシートの答えが入ったまま
total = 999;
count = 7;

// TODO 5: 直した 2 つの分岐を、ここにも写す

Console.WriteLine($"{total} 円: ポイント {point}");
Console.WriteLine($"{count} 個: 割引 {discount} %");
