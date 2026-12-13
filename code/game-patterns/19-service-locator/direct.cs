// カヌーで川を下るゲームです。岩にぶつかる・急流に入る・ゴールするたびに、コントローラーを震わせます。
// 岩・急流・ゴールの 3 つのクラスが、震わせる係 PadRumble を直接使っています。
River river = new River();

Console.WriteLine("コントローラーあり:");
river.Run();

Console.WriteLine("コントローラーなし(体験版のパソコン):");
PadRumble.Instance.Connected = false;
try
{
    river.Run();
}
catch (InvalidOperationException e)
{
    Console.WriteLine($" → ゲームが止まった: {e.Message}");
}

class River
{
    readonly Rock rock = new Rock();
    readonly Rapids rapids = new Rapids();
    readonly Goal goal = new Goal();

    public void Run()
    {
        rock.Hit();
        rapids.Enter();
        goal.Reach();
    }
}

class PadRumble
{
    PadRumble() { }

    public static PadRumble Instance { get; } = new PadRumble();

    public bool Connected { get; set; } = true;

    public void Shake(int strength)
    {
        if (!Connected) throw new InvalidOperationException("コントローラーがつながっていません");
        Console.WriteLine($" → ブルブル(強さ {strength})");
    }
}

class Rock
{
    public void Hit()
    {
        Console.Write("  岩にぶつかった");
        PadRumble.Instance.Shake(3);
    }
}

class Rapids
{
    public void Enter()
    {
        Console.Write("  急流に入った");
        PadRumble.Instance.Shake(1);
    }
}

class Goal
{
    public void Reach()
    {
        Console.Write("  ゴールした");
        PadRumble.Instance.Shake(5);
    }
}
