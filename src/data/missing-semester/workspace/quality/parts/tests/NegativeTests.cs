using Shop;

namespace Shop.Tests;

public class NegativeTests
{
    // 負の値段は、計算せずに例外で知らせることを確かめます。
    [Fact]
    public void NegativePriceIsRejected()
    {
        Assert.Throws<ArgumentException>(() => Price.Total([1000, -1]));
    }
}
