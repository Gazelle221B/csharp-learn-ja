// 案内所 Services に、振動係を登録し忘れた例です。
// コンパイルは通ります。動かして、はじめて頼んだときに分かります。
River river = new River();

Console.WriteLine("振動係を登録しないで始める:");
try
{
    river.Run();
}
catch (InvalidOperationException e)
{
    Console.WriteLine($" → ゲームが止まった: {e.Message}");
}

interface IRumble
{
    void Shake(int strength);
}

class PadRumble : IRumble
{
    public void Shake(int strength) => Console.WriteLine($" → ブルブル(強さ {strength})");
}

static class Services
{
    static IRumble? rumble;

    public static IRumble Rumble
    {
        get
        {
            if (rumble == null) throw new InvalidOperationException("振動係が登録されていません");
            return rumble;
        }
    }

    public static void Provide(IRumble service) => rumble = service;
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
