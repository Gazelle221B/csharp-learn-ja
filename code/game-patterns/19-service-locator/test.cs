// テストでは、振動係を「頼まれた強さを書き留めるだけの係」RecordingRumble に差し替えます。
// 決まり: 岩は 3、急流は 1、ゴールは 5 の強さで震わせる。
RecordingRumble recorder = new RecordingRumble();
Services.Provide(recorder);

new River().Run();

string actual = string.Join(", ", recorder.Strengths);
Console.WriteLine($"書き留めた強さ: {actual}");
Console.WriteLine($"テスト「岩 3・急流 1・ゴール 5」: {(actual == "3, 1, 5" ? "合格" : "不合格")}");

interface IRumble
{
    void Shake(int strength);
}

class RecordingRumble : IRumble
{
    public List<int> Strengths { get; } = new List<int>();

    public void Shake(int strength)
    {
        Strengths.Add(strength);
        Console.WriteLine(" → (書き留めた)");
    }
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
