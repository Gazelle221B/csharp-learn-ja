// 高さ 3 でロケットが火花に分かれる、を Update の中で直接リストに足すと…
List<IThing> things = new List<IThing>();
things.Add(new Rocket(things));

try
{
    for (int frame = 1; frame <= 4; frame++)
    {
        foreach (IThing thing in things)
        {
            thing.Update();
        }
        Console.WriteLine($"{frame} フレーム目: {things.Count} 個");
    }
}
catch (InvalidOperationException)
{
    // foreach で回している最中のリストに Add すると、この例外が起きる
    Console.WriteLine("InvalidOperationException: 回している最中に、リストの中身が変わりました");
}

interface IThing
{
    void Update();
}

class Rocket : IThing
{
    readonly List<IThing> world;
    int height;

    public Rocket(List<IThing> world) => this.world = world;

    public void Update()
    {
        height++;
        if (height == 3)
        {
            world.Add(new Spark());
            world.Add(new Spark());
        }
    }
}

class Spark : IThing
{
    public void Update() { }
}
