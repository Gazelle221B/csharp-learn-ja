// 照明の道具が増えて、基底クラスが大きくなってきました。照明の道具は照明係のクラス Lighting に分け、
// 基底クラスは、その係を Lights で渡すだけにします。
Stage stage = new Stage();
List<Trick> program = new List<Trick> { new Spotlight(), new Fireflies() };

Console.WriteLine($"はじめ → {stage.Draw()}");
foreach (Trick trick in program)
{
    trick.Run(stage);
    Console.WriteLine($"{trick.Name} → {stage.Draw()}");
}
Console.WriteLine($"照明の動き: {string.Join("→", stage.LightLog)}");

class Stage
{
    public int Position { get; set; } = 1;
    public char Facing { get; set; } = '>';
    public string Light { get; set; } = "白";
    public List<string> LightLog { get; } = new List<string>();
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

// 照明係。照明の道具は、ここにまとめます。
class Lighting
{
    readonly Stage stage;
    public Lighting(Stage stage) => this.stage = stage;

    public void Color(string color)
    {
        stage.Light = color;
        stage.LightLog.Add(color);
    }

    public void Off() => Color("消");

    // color で点けて消す、を times 回くり返す
    public void Blink(string color, int times)
    {
        for (int i = 0; i < times; i++)
        {
            Color(color);
            Off();
        }
    }
}

abstract class Trick
{
    Stage stage = null!;

    public abstract string Name { get; }

    // 照明の道具は、照明係ごと渡します。
    protected Lighting Lights { get; private set; } = null!;

    public void Run(Stage stage)
    {
        this.stage = stage;
        Lights = new Lighting(stage);
        Perform();
        stage.Applause++;
    }

    protected abstract void Perform();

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
}

class Spotlight : Trick
{
    public override string Name => "赤い光";
    protected override void Perform() => Lights.Color("赤");
}

class Fireflies : Trick
{
    public override string Name => "ホタル";

    protected override void Perform()
    {
        Lights.Blink("黄", 2);
        Step(1);
    }
}
