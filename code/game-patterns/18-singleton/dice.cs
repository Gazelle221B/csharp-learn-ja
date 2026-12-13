// さいころ Dice は 1 つだけで、どこからでも Dice.Instance で届きます。
// 目は決まった順(2, 5, 1, 6, 3, 6, 4)に出ます。売店のくじは、6 が出たら当たりです。
// 見回りも、道を決めるのに同じさいころを振ります。
Lottery lottery = new Lottery();
Patrol patrol = new Patrol();

lottery.Draw("くじ 1 回目");
lottery.Draw("くじ 2 回目");
patrol.ChooseRoad();
lottery.Draw("くじ 3 回目");
lottery.Draw("くじ 4 回目");
Console.WriteLine($"さいころを振った回数: {Dice.Instance.Rolls}");

class Dice
{
    readonly int[] faces = { 2, 5, 1, 6, 3, 6, 4 };

    Dice() { }

    public static Dice Instance { get; } = new Dice();

    public int Rolls { get; private set; }

    public int Roll() => faces[Rolls++ % faces.Length];
}

class Lottery
{
    public void Draw(string name)
    {
        int face = Dice.Instance.Roll();
        Console.WriteLine($"{name}: 目 {face} → {(face == 6 ? "当たり" : "はずれ")}");
    }
}

class Patrol
{
    public void ChooseRoad()
    {
        int face = Dice.Instance.Roll();
        Console.WriteLine($"見回り: 目 {face} → {(face % 2 == 0 ? "川の道" : "森の道")}");
    }
}
