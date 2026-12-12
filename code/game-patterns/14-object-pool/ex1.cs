// 棚 BubblePool の Take で、空いている玉を左から探し、貸している印を付けて返します。
// 空きがなければ null を返します。
string blows = "xxxx.x";
BubblePool pool = new BubblePool(2);
List<Bubble> flying = new List<Bubble>();

for (int frame = 1; frame <= blows.Length; frame++)
{
    foreach (Bubble bubble in flying)
    {
        bubble.Fly();
        if (bubble.Age == Bubble.Life) pool.Return(bubble);
    }
    flying.RemoveAll(bubble => bubble.Age == Bubble.Life);
    string note = "";
    if (blows[frame - 1] == 'x')
    {
        Bubble? taken = pool.Take();
        if (taken == null) note = "  空きなし";
        else
        {
            taken.Start();
            flying.Add(taken);
        }
    }
    Console.WriteLine($"{frame}: {Draw(flying)}{note}");
}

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
