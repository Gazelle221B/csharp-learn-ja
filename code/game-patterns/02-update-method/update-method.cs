// 物それぞれに「1 フレーム分進む」メソッド Update を持たせます。
// ループは、物の種類を知らずに、並んだ順に Update を呼ぶだけです。
List<IThing> things = new List<IThing> { new Rocket(), new Balloon() };

for (int frame = 1; frame <= 4; frame++)
{
    foreach (IThing thing in things)
    {
        thing.Update();
    }
    Console.Write($"{frame} フレーム目:");
    foreach (IThing thing in things)
    {
        Console.Write($" {thing.Name} 高さ {thing.Height}");
    }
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

    // 1 フレームに 1 マス上がる
    public void Update() => Height++;
}

class Balloon : IThing
{
    int frames;
    public string Name => "風船";
    public int Height { get; private set; }

    // 2 フレームに 1 マス上がる。何フレーム目かは、風船が自分で覚えておく
    public void Update()
    {
        frames++;
        if (frames % 2 == 0) Height++;
    }
}
