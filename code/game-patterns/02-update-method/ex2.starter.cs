// ロケットは高さ 2 で 2 つの火花に分かれて消え、火花は 1 フレームで燃え尽きます。
// ループの TODO を埋めて、生まれた物を足し、終わった物を取り除いてください。
List<IThing> things = new List<IThing> { new Rocket() };

for (int frame = 1; frame <= 4; frame++)
{
    List<IThing> born = new List<IThing>();
    foreach (IThing thing in things)
    {
        thing.Update(born);
    }
    // TODO: born の中身を things に足す
    // TODO: IsDone が true の物を things から取り除く

    Console.WriteLine($"{frame} フレーム目: {things.Count} 個");
}

interface IThing
{
    bool IsDone { get; }
    void Update(List<IThing> born);
}

class Rocket : IThing
{
    int height;
    public bool IsDone { get; private set; }

    public void Update(List<IThing> born)
    {
        height++;
        if (height == 2)
        {
            born.Add(new Spark());
            born.Add(new Spark());
            IsDone = true;
        }
    }
}

class Spark : IThing
{
    int life = 1;
    public bool IsDone => life == 0;
    public void Update(List<IThing> born) => life--;
}
