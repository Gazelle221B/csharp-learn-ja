// 案内所を使わず、振動係を引数で渡す形です。
// 川 River を作るときに振動係を受け取り、岩・急流・ゴールを作るときに渡します。
// 何に頼っているかが、コンストラクターの引数に見えます。
Console.WriteLine("コントローラーのある機械:");
new River(new PadRumble()).Run();

Console.WriteLine("コントローラーのない機械:");
new River(new ScreenShake()).Run();

interface IRumble
{
    void Shake(int strength);
}

class PadRumble : IRumble
{
    public void Shake(int strength) => Console.WriteLine($" → ブルブル(強さ {strength})");
}

class ScreenShake : IRumble
{
    public void Shake(int strength) => Console.WriteLine($" → 画面がゆれた(強さ {strength})");
}

class River
{
    readonly Rock rock;
    readonly Rapids rapids;
    readonly Goal goal;

    public River(IRumble rumble)
    {
        rock = new Rock(rumble);
        rapids = new Rapids(rumble);
        goal = new Goal(rumble);
    }

    public void Run()
    {
        rock.Hit();
        rapids.Enter();
        goal.Reach();
    }
}

class Rock
{
    readonly IRumble rumble;

    public Rock(IRumble rumble) => this.rumble = rumble;

    public void Hit()
    {
        Console.Write("  岩にぶつかった");
        rumble.Shake(3);
    }
}

class Rapids
{
    readonly IRumble rumble;

    public Rapids(IRumble rumble) => this.rumble = rumble;

    public void Enter()
    {
        Console.Write("  急流に入った");
        rumble.Shake(1);
    }
}

class Goal
{
    readonly IRumble rumble;

    public Goal(IRumble rumble) => this.rumble = rumble;

    public void Reach()
    {
        Console.Write("  ゴールした");
        rumble.Shake(5);
    }
}
