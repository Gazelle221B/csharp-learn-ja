// 部品は、一覧に並んだ順に呼ばれます。値(位置)は持ち主の Thing を通して受け渡すので、
// 描く部品を先に置くと、歩く前の位置を描いてしまいます。
Play("Wander → Walk → Look の順", new Wander(), new Walk(), new Look('S'));
Play("Look → Wander → Walk の順", new Look('S'), new Wander(), new Walk());

void Play(string title, params IPart[] parts)
{
    Console.WriteLine(title);
    Thing sheep = new Thing("ヒツジ", 3, parts);
    for (int frame = 1; frame <= 3; frame++)
    {
        Ranch ranch = new Ranch(frame);
        sheep.Update(ranch);
        Console.WriteLine($"  {frame}: {ranch.Draw()}  位置 {sheep.Position}");
    }
}

// 1 フレーム分の牧場です。この例では、柵 # を最初から描いておきます。
class Ranch
{
    public Ranch(int frame) => Frame = frame;
    public int Frame { get; }
    public char[] Field { get; } = new char[] { '#', '.', '.', '.', '.', '.', '.', '#' };
    public string Draw() => string.Join("", Field);
}

class Thing
{
    readonly List<IPart> parts;

    public Thing(string name, int position, params IPart[] parts)
    {
        Name = name;
        Position = position;
        this.parts = new List<IPart>(parts);
    }

    public string Name { get; }
    public int Position { get; set; }
    public int Step { get; set; }
    public bool Blocked { get; set; }

    public void Update(Ranch ranch)
    {
        foreach (IPart part in parts)
        {
            part.Update(this, ranch);
        }
    }
}

interface IPart
{
    void Update(Thing owner, Ranch ranch);
}

class Wander : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        if (owner.Step == 0) owner.Step = 1;
        if (owner.Blocked) owner.Step = -owner.Step;
    }
}

class Walk : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        int next = owner.Position + owner.Step;
        owner.Blocked = owner.Step != 0 && (next < 1 || next > 6);
        if (!owner.Blocked) owner.Position = next;
    }
}

class Look : IPart
{
    readonly char mark;
    public Look(char mark) => this.mark = mark;
    public void Update(Thing owner, Ranch ranch) => ranch.Field[owner.Position] = mark;
}
