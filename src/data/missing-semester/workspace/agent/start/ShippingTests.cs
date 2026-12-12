using Shop;

namespace Shop.Tests;

public class ShippingTests
{
    // 割引きの後の合計が 3000 円未満なら、送料 500 円を足します。
    [Theory]
    [InlineData(2999, 3499)]
    [InlineData(3000, 3000)]
    [InlineData(5000, 4500)]
    public void ShippingIsAddedBelowThreeThousand(int sum, int expected)
    {
        Assert.Equal(expected, Price.WithShipping([sum]));
    }
}
