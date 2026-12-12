// 同じ機械を、玉を 3 つだけ持つ棚(プール)で動かします。
// 吹くときは棚から空いている玉を借り、割れたら捨てずに棚へ返します。
string blows = "xx.xxx.xx.xx";
BubblePool pool = new BubblePool(3);
List<Bubble> flying = new List<Bubble>(); // 機械が借りている玉

for (int frame = 1; frame <= blows.Length; frame++)
{
    foreach (Bubble bubble in flying)
    {
        bubble.Fly();
        if (bubble.Age == Bubble.Life) pool.Return(bubble); // 割れたら棚へ返す
    }
    flying.RemoveAll(bubble => bubble.Age == Bubble.Life);
    if (blows[frame - 1] == 'x')
    {
        Bubble? bubble = pool.Take();
        if (bubble != null)
        {
            bubble.Start(); // 借りた玉の値を、はじめに戻す
            flying.Add(bubble);
        }
    }
    Console.WriteLine($"{frame,2}: {Draw(flying)}  作った {Bubble.Made}");
}
Console.WriteLine($"作った玉: {Bubble.Made} 個(棚を作ったときの数だけ)");

string Draw(List<Bubble> bubbles)
{
    char[] line = ".....".ToCharArray();
    foreach (Bubble bubble in bubbles) line[bubble.X] = 'o';
    return new string(line);
}

class BubblePool
{
    readonly Bubble[] slots;

    // 棚を作るときに、玉を全部作っておきます。
    public BubblePool(int size)
    {
        slots = new Bubble[size];
        for (int i = 0; i < size; i++) slots[i] = new Bubble();
    }

    // 空いている玉を左から探して貸します。空きがなければ null です。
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
    public static int Made;

    public Bubble() => Made++;

    public bool InUse { get; set; } // 貸している間は true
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
