// 新しく生まれた物は born に入れておき、全員の Update が終わってから足します。
// 消える物は IsDone で知らせ、これも全員が終わってから取り除きます。
List<IThing> things = new List<IThing> { new Rocket() };

for (int frame = 1; frame <= 5; frame++)
{
    List<IThing> born = new List<IThing>();
    foreach (IThing thing in things)
    {
        thing.Update(born);
    }
    things.AddRange(born);
    things.RemoveAll(thing => thing.IsDone);

    Console.Write($"{frame} フレーム目:");
    foreach (IThing thing in things)
    {
        Console.Write($" {thing.Name}");
    }
    if (things.Count == 0) Console.Write(" (何もない)");
    Console.WriteLine();
}

interface IThing
{
    string Name { get; }
    bool IsDone { get; }
    void Update(List<IThing> born);
}

class Rocket : IThing
{
    int height;
    public string Name => $"ロケット({height})";
    public bool IsDone { get; private set; }

    public void Update(List<IThing> born)
    {
        height++;
        if (height == 3)
        {
            // 3 つの火花に分かれて、ロケットは消える
            for (int i = 1; i <= 3; i++) born.Add(new Spark(i));
            IsDone = true;
        }
    }
}

class Spark : IThing
{
    readonly int number;
    int life = 2; // 2 フレームで燃え尽きる

    public Spark(int number) => this.number = number;
    public string Name => $"火花{number}({life})";
    public bool IsDone => life == 0;

    public void Update(List<IThing> born) => life--;
}
