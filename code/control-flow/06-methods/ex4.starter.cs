int cup = 200;
int pen = 150;
int book = 980;

// TODO 1: 返ってきた値段を、それぞれの変数に入れ直す
Discount(cup);
Discount(pen);
Discount(book);

Console.WriteLine($"カップ: {cup} 円");
Console.WriteLine($"ペン: {pen} 円");
Console.WriteLine($"本: {book} 円");

// TODO 2: 計算した値段を、呼び出し元へ返すように直す
//   200 円以上は 100 円引き、それ以外は元の値段のまま
void Discount(int price)
{
    if (price >= 200)
    {
        price -= 100;
    }
}
