// 「震わせる」という仕事の約束を、インターフェース IRumble にします。
// 岩・急流・ゴールは、案内所 Services に「今の振動係」を聞いて頼みます。
// 誰が振動係になるかは、ゲームを始めるときに 1 か所で登録します。
River river = new River();

Console.WriteLine("コントローラーのある機械:");
Services.Provide(new PadRumble());
river.Run();

Console.WriteLine("コントローラーのない機械:");
Services.Provide(new ScreenShake()); // 変えたのは、この 1 行だけ
river.Run();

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

// 案内所です。振動係を登録しておき、聞かれたら今の振動係を返します。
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
