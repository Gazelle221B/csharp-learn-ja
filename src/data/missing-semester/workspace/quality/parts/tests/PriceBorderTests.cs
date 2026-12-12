using Shop;

namespace Shop.Tests;

public class PriceBorderTests
{
    // 割引きが始まる境目の前後を、1 つのテストでまとめて確かめます。
    [Theory]
    [InlineData(4999, 4999)]
    [InlineData(5000, 4500)]
    [InlineData(5001, 4501)]
    public void DiscountStartsAtFiveThousand(int sum, int expected)
    {
        Assert.Equal(expected, Price.Total([sum]));
    }
}
