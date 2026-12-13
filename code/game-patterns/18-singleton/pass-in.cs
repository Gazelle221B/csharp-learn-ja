// くじ Lottery は、さいころを自分で探さず、作るときに引数で受け取ります。
// ゲームでは決まった順に目が出るさいころを、テストでは同じ目しか出ないさいころを渡します。
Lottery game = new Lottery(new SequenceDice());
for (int i = 1; i <= 3; i++) Console.WriteLine($"ゲーム {i} 回目: {game.Draw()}");

Check("目が 6 なら当たり", new Lottery(new FixedDice(6)).Draw(), "目 6 → 当たり");
Check("目が 2 ならはずれ", new Lottery(new FixedDice(2)).Draw(), "目 2 → はずれ");

static void Check(string name, string actual, string expected) =>
    Console.WriteLine($"テスト「{name}」: {actual} → {(actual == expected ? "合格" : "不合格")}");

interface IDice
{
    int Roll();
}

class SequenceDice : IDice
{
    readonly int[] faces = { 2, 5, 1, 6, 3, 6, 4 };
    int rolls;

    public int Roll() => faces[rolls++ % faces.Length];
}

class FixedDice : IDice
{
    readonly int face;

    public FixedDice(int face) => this.face = face;

    public int Roll() => face;
}

class Lottery
{
    readonly IDice dice;

    public Lottery(IDice dice) => this.dice = dice; // どのさいころを使うかは、作る人が決める

    public string Draw()
    {
        int face = dice.Roll();
        return $"目 {face} → {(face == 6 ? "当たり" : "はずれ")}";
    }
}
