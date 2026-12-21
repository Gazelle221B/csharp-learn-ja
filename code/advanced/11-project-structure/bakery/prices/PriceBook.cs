namespace Bakery.Prices;

/// <summary>パンの値段を計算します。</summary>
public static class PriceBook
{
    /// <summary>税込みの合計を返します。</summary>
    /// <param name="price">1 個の値段(税抜き、円)</param>
    /// <param name="count">個数</param>
    /// <returns>税込みの合計(円)。1 円未満は切り捨て</returns>
    public static int Total(int price, int count) => WithTax(price * count);

    // このプロジェクトと、友達に選んだプロジェクトだけが使う計算
    internal static int WithTax(int price) => price * 108 / 100;
}
