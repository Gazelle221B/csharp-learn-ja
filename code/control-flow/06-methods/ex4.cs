int cup = 200;
int pen = 150;
int book = 980;

cup = Discount(cup);
pen = Discount(pen);
book = Discount(book);

Console.WriteLine($"カップ: {cup} 円");
Console.WriteLine($"ペン: {pen} 円");
Console.WriteLine($"本: {book} 円");

int Discount(int price)
{
    if (price >= 200)
    {
        return price - 100;
    }
    return price;
}
