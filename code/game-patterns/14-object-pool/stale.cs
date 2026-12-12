// 毎フレーム 1 つ吹き、1 つ目と 7 つ目だけ にじ色 にします。棚の玉は 4 つです。
// 借りた玉の値を戻すとき、色を戻し忘れると……
string[] wanted = { "にじ", "ふつう", "ふつう", "ふつう", "ふつう", "ふつう", "にじ", "ふつう" };
Console.WriteLine("位置と年だけを戻す");
Play(resetColor: false);
Console.WriteLine("色も戻す");
Play(resetColor: true);

void Play(bool resetColor)
{
    BubblePool pool = new BubblePool(4);
    List<Bubble> flying = new List<Bubble>();
    List<string> colors = new List<string>();
    for (int frame = 1; frame <= wanted.Length; frame++)
    {
        foreach (Bubble bubble in flying)
        {
            bubble.Fly();
            if (bubble.Age == Bubble.Life) pool.Return(bubble);
        }
        flying.RemoveAll(bubble => bubble.Age == Bubble.Life);

        Bubble taken = pool.Take()!; // この例では、いつも空きがある
        if (resetColor) taken.Start("ふつう");
        else taken.Start();
        if (wanted[frame - 1] == "にじ") taken.Color = "にじ";
        flying.Add(taken);
        string note = taken.Color == wanted[frame - 1] ? "" : $"  ← {wanted[frame - 1]} のはず";
        Console.WriteLine($"  {frame}: {taken.Color}{note}");
    }
}

class BubblePool
{
    readonly Bubble[] slots;

    public BubblePool(int size)
    {
        slots = new Bubble[size];
        for (int i = 0; i < size; i++) slots[i] = new Bubble();
    }

    public Bubble? Take()
    {
        foreach (Bubble bubble in slots)
        {
            if (!bubble.InUse)
            {
                bubble.InUse = true;
                return bubble;
            }
        }
        return null;
    }

    public void Return(Bubble bubble) => bubble.InUse = false;
}

class Bubble
{
    public const int Life = 4;

    public bool InUse { get; set; }
    public int X { get; private set; }
    public int Age { get; private set; }
    public string Color { get; set; } = "ふつう";

    // 位置と年だけを戻す(色は前に使ったときのまま)
    public void Start()
    {
        X = 0;
        Age = 0;
    }

    // 色まで、値を全部はじめに戻す
    public void Start(string color)
    {
        Start();
        Color = color;
    }

    public void Fly()
    {
        X++;
        Age++;
    }
}
