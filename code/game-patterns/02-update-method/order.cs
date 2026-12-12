// 煙は「ロケットのすぐ下(高さ - 1)」に付いていく決まりです。
// 同じ物を、並べる順番だけ変えて 3 フレーム動かします。
Rocket first = new Rocket();
Show("ロケット → 煙", new List<IThing> { first, new Smoke(first) });

Rocket second = new Rocket();
Show("煙 → ロケット", new List<IThing> { new Smoke(second), second });

static void Show(string label, List<IThing> things)
{
    for (int frame = 1; frame <= 3; frame++)
    {
        foreach (IThing thing in things) thing.Update();
    }
    Console.Write($"{label}:");
    foreach (IThing thing in things) Console.Write($" {thing.Name} 高さ {thing.Height}");
    Console.WriteLine();
}

interface IThing
{
    string Name { get; }
    int Height { get; }
    void Update();
}

class Rocket : IThing
{
    public string Name => "ロケット";
    public int Height { get; private set; }
    public void Update() => Height++;
}

class Smoke : IThing
{
    readonly Rocket rocket;
    public Smoke(Rocket rocket) => this.rocket = rocket;
    public string Name => "煙";
    public int Height { get; private set; }

    // 今のロケットの高さを読む。ロケットがこのフレームでもう動いたかどうかで、結果が変わる
    public void Update() => Height = rocket.Height - 1;
}
