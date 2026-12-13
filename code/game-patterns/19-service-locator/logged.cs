// 記録係 LoggedRumble は、ほかの振動係を中に持って包みます。
// 頼まれたら、記録を 1 行残してから、中の振動係にそのまま頼みます。
River river = new River();
Services.Provide(new PadRumble());

Console.WriteLine("ふつうに遊ぶ:");
river.Run();

Console.WriteLine("記録を足す:");
Services.Provide(new LoggedRumble(Services.Rumble)); // 今の振動係を包んで、登録し直す
river.Run();
Console.WriteLine($"記録: {string.Join("・", LoggedRumble.Log)}");

interface IRumble
{
    void Shake(int strength);
}

class PadRumble : IRumble
{
    public void Shake(int strength) => Console.WriteLine($" → ブルブル(強さ {strength})");
}

class LoggedRumble : IRumble
{
    readonly IRumble inner;

    public LoggedRumble(IRumble inner) => this.inner = inner;

    public static List<string> Log { get; } = new List<string>();

    public void Shake(int strength)
    {
        Log.Add($"Shake({strength})");
        inner.Shake(strength);
    }
}

static class Services
{
    public static IRumble Rumble { get; private set; } = new PadRumble();

    public static void Provide(IRumble service) => Rumble = service;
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

class Rock
{
    public void Hit()
    {
        Console.Write("  岩にぶつかった");
        Services.Rumble.Shake(3);
    }
}

class Rapids
{
    public void Enter()
    {
        Console.Write("  急流に入った");
        Services.Rumble.Shake(1);
    }
}

class Goal
{
    public void Reach()
    {
        Console.Write("  ゴールした");
        Services.Rumble.Shake(5);
    }
}
