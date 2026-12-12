// 棚の玉は 2 つです。空きがないときは、一番前に吹いた玉を早めに割って使い直します。
BubblePool pool = new BubblePool(2);
List<Bubble> flying = new List<Bubble>();
int reused = 0;

for (int frame = 1; frame <= 5; frame++)
{
    foreach (Bubble bubble in flying)
    {
        bubble.Fly();
        if (bubble.Age == Bubble.Life) pool.Return(bubble);
    }
    flying.RemoveAll(bubble => bubble.Age == Bubble.Life);

    Bubble? taken = pool.Take();
    if (taken == null)
    {
        taken = flying[0]; // 一番前に吹いた玉
        flying.RemoveAt(0);
        reused++;
    }
    if (taken != null)
    {
        taken.Start();
        flying.Add(taken);
    }
    Console.WriteLine($"{frame}: {Draw(flying)}");
}
Console.WriteLine($"使い直した: {reused} 回");

string Draw(List<Bubble> bubbles)
{
    char[] line = "....".ToCharArray();
    foreach (Bubble bubble in bubbles) line[bubble.X] = 'o';
    return new string(line);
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
    public const int Life = 3;

    public bool InUse { get; set; }
    public int X { get; private set; }
    public int Age { get; private set; }

    public void Start()
    {
        X = 0;
        Age = 0;
    }

    public void Fly()
    {
        X++;
        Age++;
    }
}
