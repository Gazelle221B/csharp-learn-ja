WaterTank tank = new WaterTank();
tank.Pour(4);
tank.Show();

tank.Pour(7);       // 合わせて 11 L になる
tank.Pour(-3);
tank.Pour(0);
tank.Pour(int.MaxValue);    // int でいちばん大きな数
tank.Show();

tank.Pour(6);       // ちょうど 10 L
tank.Show();

class WaterTank
{
    private int water;      // 外からは直接変えられない

    public void Pour(int liters)
    {
        if (liters <= 0 || liters > 10 - water)
        {
            Console.WriteLine("入れられません");
            return;
        }
        water += liters;
    }

    public void Show()
    {
        Console.WriteLine($"水: {water} L");
    }
}
