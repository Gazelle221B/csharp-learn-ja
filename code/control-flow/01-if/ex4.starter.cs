int total = 3000; // 品物の合計(円)
int count = 12;   // 買った個数
int point;
int discount;

// TODO: 2 つの分岐とも、条件の順番を直す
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

Console.WriteLine($"ポイント: {point}");
Console.WriteLine($"割引: {discount} %");
