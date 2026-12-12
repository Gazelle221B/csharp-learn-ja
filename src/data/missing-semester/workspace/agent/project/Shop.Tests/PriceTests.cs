using Shop;

namespace Shop.Tests;

public class PriceTests
{
    [Fact]
    public void SmallTotalHasNoDiscount()
    {
        Assert.Equal(3000, Price.Total([1000, 2000]));
    }

    [Fact]
    public void FiveThousandGetsDiscount()
    {
        Assert.Equal(4500, Price.Total([2000, 3000]));
    }
}
