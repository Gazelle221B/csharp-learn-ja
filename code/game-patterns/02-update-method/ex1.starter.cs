// 鳥(Bird)を足します。鳥は 1 フレームに 2 マス上がります。
// ループは書き換えずに、Bird クラスの Update だけを書いてください。
List<IThing> things = new List<IThing> { new Rocket(), new Bird() };

for (int frame = 1; frame <= 3; frame++)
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
    public void Update() => Height++;
}

class Bird : IThing
{
    public string Name => "鳥";
    public int Height { get; private set; }

    public void Update()
    {
        // TODO: 1 フレームに 2 マス上がる
    }
}
