// 3 フレーム目と 6 フレーム目に風が吹き、一番前の玉が途中で割れます。
// 風で割れた玉を一覧から外したのに、棚へ返すのを忘れました。
string blows = "xx.xxx.xx.xx";
BubblePool pool = new BubblePool(3);
List<Bubble> flying = new List<Bubble>();
int full = 0;

for (int frame = 1; frame <= blows.Length; frame++)
{
    foreach (Bubble bubble in flying)
    {
        bubble.Fly();
        if (bubble.Age == Bubble.Life) pool.Return(bubble);
    }
    flying.RemoveAll(bubble => bubble.Age == Bubble.Life);
    if ((frame == 3 || frame == 6) && flying.Count > 0)
    {
        flying.RemoveAt(0); // 風で割れた。pool.Return(…) を書き忘れている
    }
    if (blows[frame - 1] == 'x')
    {
        Bubble? bubble = pool.Take();
        if (bubble == null) full++;
        else
        {
            bubble.Start();
            flying.Add(bubble);
        }
    }
    Console.WriteLine($"{frame,2}: {Draw(flying)}  棚の空き {pool.Free}");
}
Console.WriteLine($"空きがなくて吹けなかった: {full} 回");

string Draw(List<Bubble> bubbles)
{
    char[] line = ".....".ToCharArray();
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

    // 貸していない玉の数
    public int Free => slots.Count(bubble => !bubble.InUse);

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
