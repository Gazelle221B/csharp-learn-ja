WaterTank tank = new WaterTank();
tank.Pour(4);
tank.Show();

tank.Pour(7);       // 合わせて 11 L になる
tank.Pour(-3);
tank.Pour(0);
tank.Show();

tank.Pour(6);       // ちょうど 10 L
tank.Show();

class WaterTank
{
    private int water;      // 外からは直接変えられない

    public void Pour(int liters)
    {
        // TODO: 0 以下の量と、合わせて 10 L を超える量は断る
        water += liters;
    }

    public void Show()
    {
        Console.WriteLine($"水: {water} L");
    }
}
