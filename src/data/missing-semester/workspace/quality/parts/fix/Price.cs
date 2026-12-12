namespace Shop;

// 買い物の合計を計算します。
public static class Price
{
    // 合計が 5000 円以上なら、1 割引きにします。
    public static int Total(int[] prices)
    {
        int sum = 0;
        foreach (int price in prices)
        {
            if (price < 0)
            {
                throw new ArgumentException("値段に負の数があります。");
            }
            sum += price;
        }
        if (sum >= 5000)
        {
            return sum - sum / 10;
        }
        return sum;
    }
}
