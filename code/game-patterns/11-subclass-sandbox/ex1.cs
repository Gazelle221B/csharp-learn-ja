// 新しい芸「往復」を、基底クラスの道具だけで書きます。
Stage stage = new Stage();
List<Trick> program = new List<Trick> { new WalkThree(), new RoundTrip() };

Console.WriteLine($"はじめ → {stage.Draw()}");
foreach (Trick trick in program)
{
    trick.Run(stage);
    Console.WriteLine($"{trick.Name} → {stage.Draw()}");
}

class Stage
{
    public int Position { get; set; } = 1;
    public char Facing { get; set; } = '>'; // > は右向き、< は左向き
    public string Light { get; set; } = "白";
    public int Applause { get; set; }

    public string Draw()
    {
        string line = "";
        for (int x = 0; x < 7; x++)
        {
            line += x == Position ? Facing.ToString() : ".";
        }
        return $"{line}  照明 {Light}  拍手 {Applause}";
    }
}

// 芸の基底クラスです。芸を書く人は、Perform の中で、ここに用意した道具(protected のメソッド)だけを使います。
// 舞台は基底クラスだけが持ち、芸のクラスからは見えません。
abstract class Trick
{
    Stage stage = null!; // Run で入れてから、Perform を呼びます

    public abstract string Name { get; }

    public void Run(Stage stage)
    {
        this.stage = stage;
        Perform();
        stage.Applause++; // 決まり: 芸を 1 つ終えるたびに、拍手が 1 増える(ここ 1 か所だけ)
    }

    // 芸を書く人が中身を書く、ただ 1 つのメソッドです。
    protected abstract void Perform();

    // ---- 道具 ----
    // 向いている方へ count マス進む。舞台の端では止まる。
    protected void Step(int count)
    {
        for (int i = 0; i < count; i++)
        {
            int next = stage.Position + (stage.Facing == '>' ? 1 : -1);
            if (next < 0 || next > 6) return;
            stage.Position = next;
        }
    }

    protected void Turn() => stage.Facing = stage.Facing == '>' ? '<' : '>';

    protected void Light(string color) => stage.Light = color;
}

class WalkThree : Trick
{
    public override string Name => "3 歩進む";
    protected override void Perform() => Step(3);
}

// 2 マス進み、向きを変えて 2 マス戻り、もう一度向きを変える芸
class RoundTrip : Trick
{
    public override string Name => "往復";

    protected override void Perform()
    {
        Step(2);
        Turn();
        Step(2);
        Turn();
    }
}
