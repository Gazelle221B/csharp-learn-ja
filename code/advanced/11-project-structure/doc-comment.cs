Console.WriteLine(PriceBook.Total(150, 3));

/// <summary>パンの値段を計算します。</summary>
static class PriceBook
{
    /// <summary>税込みの合計を返します。</summary>
    /// <param name="price">1 個の値段(税抜き、円)</param>
    /// <param name="count">個数</param>
    /// <returns>税込みの合計(円)。1 円未満は切り捨て</returns>
    public static int Total(int price, int count) => price * count * 108 / 100;
}
