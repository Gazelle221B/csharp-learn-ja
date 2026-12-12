// 棚の玉は 3 つです。毎フレーム吹くと、4 フレーム目に空きがなくなります。
// 空きがないときの決め方を 3 通り試します。
foreach (string rule in new[] { "作らない", "一番古い玉を使う", "棚を増やす" })
{
    Bubble.Made = 0;
    BubblePool pool = new BubblePool(3);
    List<Bubble> flying = new List<Bubble>();
    int full = 0;
    Console.WriteLine(rule);
    for (int frame = 1; frame <= 6; frame++)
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
            full++;
            if (rule == "一番古い玉を使う")
            {
                taken = flying[0]; // 一覧の先頭が、一番前に吹いた玉
                flying.RemoveAt(0); // まだ飛んでいるが、早めに割って使い直す
            }
            else if (rule == "棚を増やす")
            {
                taken = pool.Grow();
            }
        }
        if (taken != null)
        {
            taken.Start();
            flying.Add(taken);
        }
        Console.WriteLine($"  {frame}: {Draw(flying)}");
    }
    Console.WriteLine($"  作った {Bubble.Made} 個、空きがなかった {full} 回");
}

string Draw(List<Bubble> bubbles)
{
    char[] line = ".....".ToCharArray();
    foreach (Bubble bubble in bubbles) line[bubble.X] = 'o';
    return new string(line);
}

class BubblePool
{
    readonly List<Bubble> slots = new List<Bubble>();

    public BubblePool(int size)
    {
        for (int i = 0; i < size; i++) slots.Add(new Bubble());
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

    // 玉を 1 つ作って棚に足し、そのまま貸します。
    public Bubble Grow()
    {
        Bubble added = new Bubble { InUse = true };
        slots.Add(added);
        return added;
    }

    public void Return(Bubble bubble) => bubble.InUse = false;
}

class Bubble
{
    public const int Life = 4;
    public static int Made;

    public Bubble() => Made++;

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
