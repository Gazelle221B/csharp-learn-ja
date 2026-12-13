// 案内所 Services に、はじめから「何もしない振動係」NoRumble を入れておきます。
// 登録がなくてもゲームは止まりません。何もしない係は、頼まれた回数だけを数えておきます。
River river = new River();

Console.WriteLine("振動係を登録しないで始める:");
river.Run();
Console.WriteLine($"何もしない振動係が受けた頼み: {NoRumble.Calls} 回");

Console.WriteLine("コントローラーをつないで登録する:");
Services.Provide(new PadRumble());
river.Run();

interface IRumble
{
    void Shake(int strength);
}

class PadRumble : IRumble
{
    public void Shake(int strength) => Console.WriteLine($" → ブルブル(強さ {strength})");
}

// 何もしない代役です。同じ約束 IRumble を守るので、頼む側は違いに気付きません。
class NoRumble : IRumble
{
    public static int Calls { get; private set; }

    public void Shake(int strength)
    {
        Calls++;
        Console.WriteLine(" → (何もしない)"); // 何もしないことが見えるように、印だけ出します
    }
}

static class Services
{
    public static IRumble Rumble { get; private set; } = new NoRumble();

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
